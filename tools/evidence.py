#!/usr/bin/env python3
"""Plan source visits and reconcile item-level evidence outside the repository. No network."""
import argparse
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
UNRESOLVED = {'blocked': 'BLOCKED', 'unknown': 'PENDING', 'missing': 'REVIEW',
              'changed': 'REVIEW', 'ambiguous': 'REVIEW', 'partial': 'REVIEW'}


def require(value, message):
    if not value:
        raise ValueError(message)


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), 'JSON 字段重复')
    return obj


def read(path):
    return json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique)


def outside(path):
    path = path.resolve()
    require(not path.is_relative_to(ROOT), '输入及交接目录须在仓库外')
    return path


def save(path, obj):
    with open(path, 'x', encoding='utf-8', opener=lambda f, flags: os.open(f, flags, 0o600)) as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write('\n')


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, ensure_ascii=False,
                                     separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def git(*args):
    return subprocess.check_output(['git', '--no-optional-locks', *args], cwd=ROOT).decode().rstrip('\n')


def context(base, rows, today, full, since):
    base = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}')
    git('merge-base', '--is-ancestor', base, 'HEAD')
    # Bind drafts too. No staging, temporary commits or checkout writes.
    changes = {}
    for name in git('ls-files', '-z', '--modified', '--deleted', '--others',
                    '--exclude-standard', '--').split('\0'):
        if name:
            path = ROOT / name
            require(not path.is_symlink(), '工作区有未提交的符号链接，请先隔离')
            changes[name] = (hashlib.sha256(path.read_bytes()).hexdigest(), path.stat().st_mode) \
                if path.is_file() else None
    status = read(ROOT / 'UPDATE-STATUS.json')
    require(re.fullmatch(r'\d+\.\d+\.\d+', status['version']), '版本格式异常')
    return dict(schema=1, base=base, head=git('rev-parse', 'HEAD'), tree=git('rev-parse', 'HEAD^{tree}'),
                draft=digest([git('diff', '--cached', '--raw', '--no-abbrev', '-z'), changes]),
                version=status['version'], input=digest(rows), date=today, full=full, since=since)


def reading():
    ledger = read(ROOT / 'reviews/reading.json')
    rows = []
    for uid, person in ledger['people'].items():
        require(uid == person['id'], '人物编号不一致')
        for source, item in person['checks'].items():
            row = dict(id=uid, source=source, identity=person['name'], **item)
            if row['status'] == 'verified':
                row['confirmed'] = ledger['checked']
            rows.append(row)
    return rows


def visit(url):
    """Group fetches only. Never normalize the identity-bearing URL in the task."""
    require(isinstance(url, str) and not re.search(r'[\s\\<>\x00-\x1f]', url), '无效地址')
    u = urlsplit(url)
    require(u.scheme == 'https' and u.hostname and u.username is None and u.port in (None, 443),
            '仅接收不含用户凭据的公开 HTTPS 地址')
    return 'https://' + u.hostname + (u.path or '/') + ('?' + u.query if u.query else '')


def day(value, today):
    parsed = date.fromisoformat(value).isoformat()
    require(value == parsed and parsed <= today, '日期须为不晚于本轮的 YYYY-MM-DD')
    return value


def text(value):
    return isinstance(value, str) and value.strip()


def record_hash(row):
    return digest({k: row.get(k) for k in ('id', 'identity', 'source', 'url', 'finalUrl', 'status',
                                           'original', 'confirmed', 'evidence', 'snapshot')})


def resolve(row, result, scope):
    today = scope['date']
    status = row.get('status', 'unknown')
    require(status in UNRESOLVED or status == 'verified', '未知历史状态')
    original, accessed, confirmed = (row.get(k) for k in ('original', 'accessed', 'confirmed'))
    for value in (original, accessed, confirmed):
        if value is not None:
            day(value, today)
    if original and confirmed:
        require(original <= confirmed, '首次核实晚于最近确认')
    if confirmed and accessed:
        require(confirmed <= accessed, '最近确认晚于最近访问')
    if status == 'verified':
        require(row.get('url') and confirmed and text(row.get('evidence')), '历史已核记录缺少证据')
    state = dict(original=original, accessed=accessed, confirmed=confirmed,
                 state=UNRESOLVED.get(status, 'PENDING'), reason='history' if status == 'verified' else status)
    if result is None:
        return state
    require(row.get('url') and result.get('url') == row['url'] and result.get('identity') == row['identity'],
            '对象身份或完整网址与任务不符')
    require(result.get('accessed') == today and text(result.get('evidence')), '本轮访问日期或依据缺失')
    state['accessed'] = today
    action = result['status']
    if action in UNRESOLVED:
        return dict(state, state=UNRESOLVED[action], reason=action)
    require(action in ('verified', 'unchanged'), '未知核查结论')
    snapshot = result.get('snapshot', '')
    if action == 'unchanged' or 'snapshot' in result:
        require(re.fullmatch('[a-f0-9]{64}', snapshot), '完整来源的 SHA-256 格式异常')
    visit(result['finalUrl'])
    if action == 'verified':
        if result['finalUrl'] != row['url']:
            require(text(result.get('redirect')), '最终网址变化须单独说明定位与身份')
        require(result.get('confirmed') == today and result.get('manual') is True,
                '须逐项确认最终页面、锚点与身份')
        return dict(state, state='PASS', reason='manual', confirmed=today,
                    original=original if confirmed or original else today)
    # Only an unchanged, previously reviewed pairing may avoid a fresh identity review.
    if (scope['full'] or not scope['since'] or status != 'verified' or
            confirmed < scope['since'] or row.get('proof') != record_hash(row) or
            result['finalUrl'] != row.get('finalUrl') or snapshot != row.get('snapshot')):
        return dict(state, state='REVIEW', reason='recheck')
    return dict(state, state='HISTORY', reason='unchanged')


def reconcile(scope, rows, files):
    require(isinstance(rows, list) and rows, '任务清单为空')
    run = digest(scope)
    answers = {}
    for batch in files:
        require(isinstance(batch, list) and batch, '结果文件须为非空数组')
        for r in batch:
            require(r['run'] == run and r['key'] not in answers, '结果跨批次或任务重复')
            answers[r['key']] = r
    tasks, states = {}, {}
    visits = defaultdict(list)
    verified = []
    for row in rows:
        identity = [row[k] for k in ('id', 'source', 'identity')] + [row.get('url')]
        require(all(text(x) for x in identity[:3]), '对象编号、来源或身份为空')
        key = digest(identity)
        require(key not in tasks, '任务重复，按对象与来源分工')
        page = visit(row['url']) if row.get('url') else None
        result = answers.pop(key, None)
        state = resolve(row, result, scope)
        states[key] = dict(state, result=digest(result) if result else None)
        tasks[key] = row
        if state['state'] == 'PASS':
            v = {k: row[k] for k in ('id', 'source', 'identity', 'url')}
            v.update({k: result[k] for k in ('status', 'finalUrl', 'evidence')})
            if 'redirect' in result:
                v['redirect'] = result['redirect']
            if 'snapshot' in result:
                v['snapshot'] = result['snapshot']
            v.update({k: state[k] for k in ('original', 'accessed', 'confirmed')})
            verified.append(dict(v, proof=record_hash(v)) if 'snapshot' in v else v)
        elif page and state['state'] != 'HISTORY':
            visits[page].append(key)
    require(not answers, '存在未分配的核查结果')
    counts = Counter(s['state'] for s in states.values())
    checkpoint = dict(scope=scope, run=run, counts=dict(counts), items=states)
    plan = dict(run=run, tasks=tasks, visits=visits, verified=verified)
    return checkpoint, plan


def validate(previous, current, resume):
    require(current['scope'] == previous['scope'] and current['run'] == previous['run'],
            '日期、基准、工作区、版本、范围或输入已变，请重新规划')
    require(current['items'].keys() == previous['items'].keys(), '交接清单不完整')
    require(previous['counts'] == Counter(x['state'] for x in previous['items'].values()),
            '交接计数不符')
    if resume:
        for key, old in previous['items'].items():
            if old['result'] or old['state'] in ('PASS', 'HISTORY'):
                require(old == current['items'][key], '原有核查结果缺失或已变更')
    else:
        require(previous == current, '无法复现交接记录，请复核所有结果文件')


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('command', choices=('audit', 'handoff'))
    p.add_argument('base')
    p.add_argument('out', type=Path, help='站外空目录，handoff 时为已生成的报告目录')
    p.add_argument('--input', type=Path, help='私有任务 JSON，默认读 reviews/reading.json')
    p.add_argument('--result', type=Path, action='append', default=[], help='私有逐项结果，可重复')
    p.add_argument('--resume', type=Path, help='从本轮旧目录的 checkpoint.json 续做')
    policy = p.add_mutually_exclusive_group()
    policy.add_argument('--full', action='store_true', help='每项必须重新确认')
    policy.add_argument('--reuse-since', help='仅允许该日及以后的原确认记录比对不变证明')
    p.add_argument('--strict', action='store_true', help='缺任一本轮人工确认则返回 2')
    args = p.parse_args(argv)
    today = datetime.now(timezone(timedelta(hours=8))).date().isoformat()
    since = day(args.reuse_since, today) if args.reuse_since is not None else None
    out = outside(args.out)
    rows = read(outside(args.input)) if args.input else reading()
    scope = dict(context(args.base, rows, today, args.full, since))
    prior = None
    if args.command == 'handoff' or args.resume:
        require(args.command == 'audit' or not args.resume, 'handoff 仅复核原包')
        prior = read(outside((args.resume or out) / 'checkpoint.json'))
        nonce = prior['scope']['nonce']
        require(re.fullmatch('[0-9a-f]{32}', nonce), '交接批号无效')
    else:
        require(not args.result, '请用 --resume 指定结果所对应的任务目录')
        nonce = secrets.token_hex(16)
    scope['nonce'] = nonce
    cp, plan = reconcile(scope, rows, [read(outside(path)) for path in args.result])
    if prior is not None:
        validate(prior, cp, bool(args.resume))
    if args.command == 'audit':
        out.mkdir(mode=0o700, parents=True, exist_ok=True)
        require(not any(out.iterdir()), '请使用新空目录')
        save(out / 'plan.json', plan)
        save(out / 'checkpoint.json', cp)
    print('核查进度', len(rows), cp['counts'], '待访问或复查来源', len(plan['visits']),
          '无网址', sum(not r.get('url') for r in rows), '未联网，未修改公开记录')
    if args.strict and cp['counts'].get('PASS') != len(rows):
        return 2
    return 0


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except (KeyError, TypeError, ValueError, OSError, subprocess.CalledProcessError) as exc:
        raise SystemExit('核查计划无效：' + str(exc))
