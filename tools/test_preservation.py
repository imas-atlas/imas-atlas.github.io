"""Regression tests for the data-preservation gate. All edits are made in memory."""
import copy
import sys
import unittest

sys.dont_write_bytecode = True
import check_preservation as guard


def fixture():
    # Synthetic data follows the published V2.5.1 layouts. No Git writes or network calls.
    js = {
        "catalog": {"idols": [{"i": 1, "cn": "甲", "notes": [["标题", "正文", "出处"]]}],
                    "groups": [{"uid": 2, "name": "同伴", "members": [1, 2], "songs": ["曲甲"],
                                "musicLinks": {"versions": [0], "stages": [["show", "1"]]}}],
                    "tracks": [["曲甲", "录音", [1, 2], "网址"]], "anchors": {}},
        "archive": {"shows": [{"id": "show", "cast": [1, 2], "roles": {"舞蹈": [1]},
                               "tracks": [["1", "曲甲", [1]], ["1", "曲乙", [-1, 2], "嘉宾"]]}],
                    "guests": {"-1": ["合并署名", "声优"]}},
        "guide-data": {"nodes": [], "terms": [], "events": [{"id": "h1", "people": [1, 2]}]},
        "people-data": {"staff": [], "org": [{"id": "o", "roster": [["某作", [1, 2]]]}],
                        "other": [], "real": [], "images": {}},
        "stories": [{"title": "共同经历", "ids": [1, 2], "body": "正文", "url": "来源"}],
        "links/data": {"sites": [{"id": "s", "links": [{"id": "pin", "url": "网址"}]}]},
        "gallery-data": {"1": [{"key": "原画"}, {"key": "第二张"}]},
        "calendar-data": {"birthdays": [{"id": 1, "md": "01-02"}]},
        "origins": [[0, "曲甲", "A", "1", [1, 2], "网址", "说明"]],
        "creators-data": [[["作者", [], ["别名"]]], [["署名", [0]]], ["出处"], {}],
        "credits": {"曲甲": [["", [0], [0, 1, -1, -1, -1], [[0, 0, 1, -1, -1, -1]], []]]},
        "marks": {"signs": {}}, "ui-index": {"signs": {}}
    }
    files = {name + ".js": "window.DATA=" + guard.encode(data) + ";" for name, data in js.items()}
    files.update({
        "site-pins.js": 'const known=new Set(["pin"]);',
        "tools/profile-genders.tsv": "atlas_id\tgender\n1\t女\n",
        "genders.js": 'window.G=Object.freeze({"1":"女"});',
        "tools/shows/catalog.json": '{"venues":{"会场":"A|B"}}',
        "art-sources.json": '{"原画":"网址"}',
        "signs1.js": 'Object.assign(S,{"1":[{"src":"图","url":"来源"}]});',
        "titles01.js": 'titles??=[];\ntitles[1]={"sources":["来源"]};',
        "titles02.js": 'titles??=[];\ntitles[2]=[["曲甲",[["kana","读音",0]]]];',
        "discs1.js": 'D={albums:[["专辑","日期","A","网址"]],tracks:[]};\n'
                     'D.tracks.push(...[["曲甲","",0,"1","as","cd",[1,2],[],"甲乙"]]);'
    })
    return files


def load(files):
    return guard.snapshot(files.__getitem__, files.keys())


class PreservationTest(unittest.TestCase):
    def test_two_moments_one_show(self):
        files=fixture()
        def sample(rows):
            files['works.js']='window.ATLAS_WORKS='+guard.encode(dict(items=[],episodes=[],moments=rows))+';'
            return load(files)
        first={'show':'show','text':'旧回顾'}
        second={'show':'show','id':'show-second','text':'另一首'}
        prior=sample([first])
        both=sample([first,second])
        self.assertEqual(list(guard.differences(prior,both)),[])
        self.assertEqual(set(both['workMoments']),{'show','show-second'})
        self.assertTrue(list(guard.differences(both,sample([second]))))
        self.assertTrue(list(guard.differences(both,sample([first]))))

    def setUp(self):
        self.files = fixture()
        self.old = load(self.files)
        self.new = copy.deepcopy(self.old)

    def changes(self):
        return list(guard.differences(self.old, self.new))

    def test_additions_and_reordering(self):
        self.files["titles01.js"] = self.files["titles01.js"].replace('["来源"]', '["新增","来源"]')
        self.files["titles02.js"] = self.files["titles02.js"].replace('"读音",0', '"读音",1')
        self.files["tools/shows/catalog.json"] = '{"venues":{"会场":"B|C|A"}}'
        self.new = load(self.files)
        group = self.new["catalog"]["groups"]["2"]
        group["members"] = [2, 3, 1]
        group["songs"].append("新曲")
        self.new["catalog"]["idols"]["3"] = {"cn": "丙"}
        self.new["stories"]["共同经历"]["0"]["ids"].append(3)
        self.new["credits"]["曲甲"]["(default)"]["credits"]["arrange"] = 2
        self.assertEqual(self.changes(), [])

    def test_same_count_replacements_and_role_changes(self):
        group = self.new["catalog"]["groups"]["2"]
        group["members"] = [1, 3]
        group["songs"] = ["同名异曲"]
        group["musicLinks"]["versions"] = [1]
        self.new["catalog"]["idols"]["1"]["cn"] = "乙"
        show = self.new["live"]["shows"]["show"]
        show["tracks"]["1#2"]["singers"] = [-1]
        show["roles"]["舞蹈"].append(2)
        self.new["credits"]["曲甲"]["(default)"]["credits"].update(lyrics=1, music=0)
        self.new["disc"]["tracks"]["0"]["credit"] = "丙丁"
        self.assertCountEqual([item["path"] for item in self.changes()], [
            "/catalog/groups/2/members", "/catalog/groups/2/songs", "/catalog/groups/2/musicLinks/versions",
            "/catalog/idols/1/cn", "/live/shows/show/tracks/1#2/singers", "/credits/曲甲/(default)/credits/lyrics",
            "/credits/曲甲/(default)/credits/music", "/disc/tracks/0/credit"
        ])

    def test_evidence_links_images_and_relationships(self):
        self.files["titles01.js"] = self.files["titles01.js"].replace("来源", "错链")
        self.files["site-pins.js"] = self.files["site-pins.js"].replace("pin", "lost")
        self.files["signs1.js"] = self.files["signs1.js"].replace("图", "改图")
        self.new = load(self.files)
        del self.new["links"]["pin"]
        self.new["stories"]["共同经历"]["0"]["ids"].pop()
        self.new["authors"]["0"]["2"].clear()
        self.new["gallery"]["1"]["0"]["key"] = "第二张"
        self.new["origins"]["0"]["url"] = ""
        self.assertCountEqual([item["path"] for item in self.changes()], [
            "/titles/曲甲/kana/读音", "/pins", "/marks/signs/1/0/src", "/links/pin",
            "/stories/共同经历/0/ids", "/authors/0/2", "/gallery/1/0/key", "/origins/0/url"
        ])

    def test_exact_evidence_only(self):
        self.new["pins"] = ["new"]
        changes = self.changes()
        approval = {"id": changes[0]["id"], "reason": "已核对公告", "source": "https://example.org/source"}
        self.assertEqual(guard.review(changes, [approval]), [])
        self.assertEqual(len(guard.review(changes, [])), 1)
        for invalid in ([approval, approval], [{"id": "*"}], [dict(approval, reason="")],
                        [dict(approval, source="非网址")]):
            with self.assertRaises(ValueError):
                guard.review(self.changes(), invalid)
        self.new["pins"] = ["other"]
        with self.assertRaises(ValueError):
            guard.review(self.changes(), [approval])
        self.assertEqual(len(guard.review(self.changes(), [])), 1)

    def test_duplicate_ids_and_invalid_payloads(self):
        with self.assertRaises(ValueError):
            guard.index([{"id": "1"}, {"id": "1"}])
        with self.assertRaises(ValueError):
            guard.parse('{"a":1,"a":2}')
        with self.assertRaises(ValueError):
            guard.parse('alert("untrusted")')
        with self.assertRaises(ValueError):
            guard.parse('[NaN]')


if __name__ == "__main__":
    unittest.main()
