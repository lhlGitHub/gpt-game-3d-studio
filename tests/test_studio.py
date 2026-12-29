"""Contract tests. All review scores and records here are synthetic, in temporary folders."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from PIL import Image,ImageDraw
from factory import load,save,digest,verify,fingerprint
from gate5 import form,grade,run_gate,certificate_report,adjudicate
from genres import sample,GENRES
from plan5 import plan,shots,starter,A,game_html
from review_pack import prepare
from tripo_handoff import audit

class Plans(unittest.TestCase):
    def test_story_and_film(self):
        for seed in range(12):
            b=starter('《远灯》'+str(seed),1+seed%9)
            paths=plan(b)['routes']
            movie=shots(paths,b['seconds'])
            self.assertEqual(movie[0]['first'],0)
            self.assertEqual(movie[-1]['end'],24*b['seconds'])
            self.assertTrue(all(x['end']==y['first'] for x,y in zip(movie,movie[1:])))
            self.assertLess(movie[-1]['triggers'][-1]['contact'],movie[-1]['end']-42)
            self.assertEqual(len([s for s in movie if s['final']]),len(paths))
            self.assertEqual(sum(len(s['keys']) for s in movie),sum(len(p['path']) for p in paths))
            self.assertNotIn('九封',str(b))
        with self.assertRaises(ValueError):shots(paths,3)

    def test_other_genres(self):
        for name in GENRES[1:]:
            b=sample(name,'《示例》',3,A)
            paths=plan(b)['routes']
            self.assertEqual(len(paths),3)
            for p,l in zip(paths,b['levels']):
                self.assertTrue(p['differentInputs'])
                self.assertTrue(p['failure'])
                self.assertEqual(len(p['path']),len(l['sequence']))
            b['levels'][0]['goal']=999
            with self.assertRaisesRegex(ValueError,'no won route'):plan(b)

    def test_storyboard_matches_input(self):
        for name in GENRES:
            b=load(A/'sky/sample.json') if name=='sky' else sample(name,None,3,A)
            paths=plan(b)['routes']
            movie=shots(paths,b.get('seconds',30),name)
            for i,route in enumerate(paths):
                group=[s for s in movie if s['stage']==i]
                keys=[s['keys'][f] for s in group for f in sorted(s['keys'])]
                self.assertEqual(keys,[item['key'] for item in route['path']])
                for s in group:
                    self.assertTrue(0<=s['follow']<=1)
                    self.assertGreater(min(s['zoom'],s['endZoom']),0)
                    self.assertTrue(all(0<=k<s['end']-s['first'] for k in s['keys']))
                    for e in s['triggers']:
                        self.assertIn(e['frame']-s['first'],s['keys'])
                        self.assertLess(e['frame'],e['contact'])
                        self.assertLess(e['contact'],group[-1]['end'])

    def test_repair(self):
        b=load(A/'sky/sample.json')
        b['levels'][0]['rows']=['S.*L','....','....']
        with self.assertRaises(ValueError):plan(b,False)
        self.assertEqual(len(plan(b)['repairs']),1)
        b['levels'][0]['rows']=['S*L','   ','   ']
        self.assertEqual(plan(b)['routes'][0]['par'],2)

    def test_custom_script_text_and_audio(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=Path(tmp)
            for name in GENRES:
                b=load(A/'sky/sample.json') if name=='sky' else sample(name,None,1,A)
                b['title']='</script><img src=x>'
                plan(b)
                html=game_html(b,d,[],d/'score.mp3')
                self.assertNotIn('</script><img',html)
                self.assertNotIn('data:audio/mpeg;base64',html)
                self.assertNotIn('/*PLAY*/',html)

    def test_tripo_chain(self):
        p={'generation':{'task':dict(status='success',task_type='text_to_model',model_ids=['a'])},
           'conversion':{'task':dict(status='success',task_type='export_model',task_id='b',export_id='c')},
           'download':{'export':dict(format='glb',source_model_id='a',task_id='b',export_id='c',download_url='private')}}
        with patch('tripo_handoff.validate',return_value=(None,dict(triangles=40,sha256='mock',extensions=[]))):
            self.assertNotIn('private',str(audit(Path('.'),'a.glb','beacon',50,p)))
            for key in ('source_model_id','task_id','export_id','format'):
                bad=copy.deepcopy(p)
                bad['download']['export'][key]='wrong'
                with self.assertRaises(ValueError):audit(Path('.'),'a.glb','beacon',50,bad)

class Gate(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.p=p=Path(tmp.name).resolve()/'fixture'
        p.mkdir()
        save(p/'brief.json',{})
        self.d=d=p/'builds'/(fingerprint(p,[],p/'score.mp3')+'-play-test')
        (d/'captures').mkdir(parents=True)
        for f in ('game.zip','index.html','tested.json','plan.json'):(d/f).write_text('test fixture')
        save(d/'design.json',dict(reviewVersion=2))
        save(d/'pilot.json',dict(status='verified',issues=[],steps=3,assertions=['fixture'],levels=[
            dict(stage=0,steps=3,draws=1,triangles=1,ms95=10)]))
        save(d/'visual.json',dict(issues=[],warnings=[]))
        for i,k in enumerate(('level','moved')):
            im=Image.new('RGB',(480,270),'#182949')
            ImageDraw.Draw(im).rectangle((50+i*100,60,220+i*100,170),fill='gold')
            im.save(d/'captures'/(k+'-0.png'))
        save(d/'manifest.json',{str(f.relative_to(d)):digest(f) for f in d.rglob('*') if f.is_file()})
        save(p/'pipeline.json',dict(revision=d.name))
        save(p/'candidate.json',dict(build=d.name))
        (p/'reviews').mkdir()
        self.a=self.card('synthetic-A')
        self.b=self.card('synthetic-B')
        self.path=p/'reviews'/(d.name+'.json')
    def card(self,label):
        r=form(self.d)
        r.update(reviewer=label,playerExperience=label,deliveryChecked=True)
        for k,c in r['ratings'].items():
            c.update(observation=label+k,polish='fixture',score=9.5,
                     evidence=['pilot.json','captures/level-0.png','captures/moved-0.png'])
        return r
    def test_threshold_and_rollback_certificate(self):
        save(self.path,self.a)
        with self.assertRaises(FileNotFoundError):run_gate(self.p)
        self.b['ratings']['style']['score']=9.49
        self.assertEqual(str(grade(self.b['ratings'])),'9.499')
        save(self.path.with_suffix('.independent.json'),self.b)
        with self.assertRaisesRegex(ValueError,'Polish required'):run_gate(self.p)
        self.assertFalse((self.p/'current.json').exists())
        self.b['ratings']['style']['score']=9.5
        save(self.path.with_suffix('.independent.json'),self.b)
        run_gate(self.p)
        certificate=load(self.path.with_suffix('.passed.json'))
        self.assertTrue(certificate_report(self.p,self.d,certificate)['passed'])
        del certificate['independent']
        with self.assertRaises(ValueError):certificate_report(self.p,self.d,certificate)
    def test_blind_packet(self):
        out=self.p.parent/'external'
        save(self.path,self.a)
        prepare(self.p,out)
        for f in ('START.md','quality.md','gate5.md'):
            self.assertTrue((out/'review'/f).stat().st_size)
        self.assertFalse((out/'review/reviews').exists())
        self.assertFalse((out/'review/review.json').read_text().find('synthetic-A')>=0)
        self.assertIsNone(load(out/'review/review.json')['ratings']['style']['score'])
    def test_reject_clone_blocker_tamper(self):
        for key,v in [('reviewer','synthetic-A'),('blockers',['soft lock']),('playerExperience','synthetic-A'),('manifest','stale')]:
            with self.assertRaises(ValueError):adjudicate(self.p,self.d,self.a,dict(self.b,**{key:v}))
        bad=copy.deepcopy(self.b)
        bad['ratings']['style']['evidence']=['index.html']
        with self.assertRaises(ValueError):adjudicate(self.p,self.d,self.a,bad)
        save(self.p/'brief.json',{'changed':True})
        with self.assertRaisesRegex(ValueError,'Changed inputs'):adjudicate(self.p,self.d,self.a,self.b)
        (self.d/'index.html').write_text('changed')
        with self.assertRaises(ValueError):verify(self.d)

if __name__=='__main__':unittest.main()
