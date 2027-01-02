"""Reject mixed identities and altered asset metadata without touching the checkout."""
from copy import deepcopy
import json
import sys
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
import check_works as w


class WorksReview(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.works=w.data('works')
        cls.queue=json.loads(w.read('reviews/works-hold.json'))
        cls.live=w.catalog(cls.works['items'],cls.queue)

    def test_identity(self):
        rows=self.works['items']
        for changed in (rows[:-1], rows+rows[:1], rows+self.queue[:1], [dict(rows[0],parentId='V999')]+rows[1:]):
            with self.assertRaises(ValueError):
                w.catalog(changed,self.queue)

    def test_season(self):
        rows=deepcopy(self.works['episodes'])
        next(e for e in rows if e['work']=='V018')['no']=1
        with self.assertRaisesRegex(ValueError,'episode order'):
            w.episodes(self.live,rows)

    def test_credit(self):
        rows=deepcopy(self.works)
        e=next(e for e in rows['episodes'] if e['work']=='V061' and e['no']==2)
        e['songs'][-1]['credit']='W'
        with self.assertRaisesRegex(ValueError,'ED credit'):
            w.editorial(self.live,rows)

    def test_store(self):
        for k in ['appleId','packageId','region']:
            live=deepcopy(self.live)
            live['G025']['stores'][k]='wrong'
            with self.assertRaises(ValueError):
                w.stores(live)

    def test_assets(self):
        register='reviews/works-art.json'
        original=w.read
        for key,value in [('source','https://example.org/title.jpg'),('source','https://cdn.kdkw.jp.evil.example/a.jpg'),
                          ('page','https://www.lantis.jp/'),('sha256','0'*64)]:
            items=json.loads(original(register))
            record=next(r for r in items.values() if w.host(r['source'],http=True)=='cdn.kdkw.jp')
            record[key]=value
            with patch.object(w,'read',lambda f:json.dumps(items) if f==register else original(f)):
                with self.assertRaises(ValueError):
                    w.art(self.live)
        broken=deepcopy(self.live)
        broken['G037']['icons']['googlePlay']='G025-play'
        with self.assertRaises(ValueError):
            w.art(broken)


if __name__=='__main__':
    unittest.main()
