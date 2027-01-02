"""Build or verify a versioned offline ZIP. No network, release or Git writes."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for buf in iter(lambda: f.read(1 << 20), b''):
            h.update(buf)
    return h.hexdigest()


def require(test, message):
    if not test:
        raise SystemExit(message)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, help='仓库外的新建输出目录')
    parser.add_argument('--verify', action='store_true', help='重新构建 HTML 并核对已下载的包')
    args = parser.parse_args()
    out = args.directory.resolve()
    require(not out.is_relative_to(ROOT), '输出目录须在仓库外')
    out.mkdir(parents=True, exist_ok=True)
    status = json.loads((ROOT/'UPDATE-STATUS.json').read_text(encoding='utf8'))
    v = status['version']
    require(re.fullmatch(r'\d+\.\d+\.\d+', v), '异常版本号')
    release = json.loads((ROOT/'release.js').read_text(encoding='utf8').split('=', 1)[1].strip().rstrip(';'))
    require(all(status[k] == release[k] for k in ('version','checkedThrough')), '版本或截止日不一致')
    name = f'iMAS-Atlas-V{v}'
    archive = out/(name+'-offline.zip')
    sha = out/(archive.name+'.sha256')
    html = name+'.html'
    source = 'https://github.com/imas-atlas/imas-atlas.github.io/tree/v'+v
    files = [html,'README.txt','LICENSES.txt']
    require(not any(out.iterdir()) if not args.verify else
            set(out.iterdir()) == {archive,sha} and not any(p.is_symlink() for p in out.iterdir()),
            '构建请使用空目录，复验请仅放入对应版本的 ZIP 与校验文件')
    ref = out/'reference'
    ref.mkdir()
    subprocess.run([sys.executable, str(ROOT/'tools/build.py'), str(ref/html)], check=True)
    (ref/files[1]).write_bytes(f"""iM@S Atlas V{v} · 偶像大师全企划中文图鉴
资料核查至 {release['checkedThrough']}

请先完整解压，用桌面浏览器打开 {html}。无需安装或启动服务器。
人物、歌曲版本、演出歌单与日历可离线查看。外部网站和「站点与社群」需要联网。
部分移动端文件预览器无法运行网页脚本。文件较大，建议先保存到本地。
换设备或升级前请在「我的收藏」中导出备份，到新版再导入。请保留旧文件直至确认迁移成功。

在线阅读  https://imas-atlas.github.io/
版本与素材出处  {source}
非官方爱好者项目。角色、图像、标识及原作内容的权利归各权利人所有。
© THE IDOLM@STER™ & © Bandai Namco Entertainment Inc.
随附字体与转换词典的许可见 LICENSES.txt。本包不授予第三方素材的再利用许可。
""".replace('\n','\r\n').encode('utf-8-sig'))
    parts = [source+'/docs/SOURCES.md', source+'/data/art-sources.json', source+'/reviews/works-art.json']
    for file in ('docs/FONT-LICENSES.txt','tools/OpenCC-LICENSE.md'):
        parts.extend([file, (ROOT/file).read_text(encoding='utf8')])
    (ref/files[2]).write_bytes(('\n\n'.join(parts)+'\n').encode('utf8'))
    if not args.verify:
        with ZipFile(archive,'x') as z:
            for file in files:
                info = ZipInfo(file, date_time=(2000,1,1,0,0,0))
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                z.writestr(info, (ref/file).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=6)
        sha.write_bytes(f'{digest(archive)}  {archive.name}\n'.encode())
    require(sha.read_bytes() == f'{digest(archive)}  {archive.name}\n'.encode(), 'ZIP 的 SHA-256 不匹配')
    with ZipFile(archive) as z:
        require(z.namelist() == files, '压缩包文件名或数量异常')
        for file in files:
            require(z.getinfo(file).file_size == (ref/file).stat().st_size, '大小不匹配 '+file)
            copy = Path(z.extract(file,out/'extracted'))
            require(digest(copy) == digest(ref/file), '内容不匹配 '+file)
    print(sha.read_text().strip(), archive.stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
