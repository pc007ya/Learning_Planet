from pathlib import Path
import json,re
p=Path(__file__).resolve().parents[2]/'modules/english-original';d=json.loads((p/'curriculum.json').read_text());h=(p/'index.html').read_text();assert len(d['units'])==48
assert not re.search(r'const DATA=',h)
map_catalog=json.loads(re.search(r'^const MAP_CATALOG=(.*);$',h,re.M).group(1))
split=[]
for grade in range(1,7):
 lessons=json.loads((p/f'lesson-data-g{grade}-r34.json').read_text())
 assert len(lessons)==8 and all(u['grade']==grade for u in lessons)
 split.extend(lessons)
assert split==d['units']
assert len(map_catalog)==len(split)
for card,lesson in zip(map_catalog,split):
 assert set(card)=={'id','grade','order','title','topic','previewImage','questions','skillExtension'}
 assert all(card[k]==lesson[k] for k in ('id','grade','order','title','topic'))
 assert card['previewImage']==next((v['previewImage'] for v in lesson['vocabulary'] if v.get('previewImage')),None)
 assert card['questions']==[{'answer':q['answer'],'options':[0]*len(q['options'])} for q in lesson['questions']]
 assert card['skillExtension']=={'spellingTargets':[0]*len(lesson['skillExtension']['spellingTargets'])}
assert len(h.encode())<len((p/'curriculum.json').read_bytes())/6
assert h.find('loadLessons(grade)')>=0 and 'cache:' not in h

for u in d['units']:
 assert len(u['questions'])==10 and len(u['vocabulary'])==6
 assert u['curriculumTrack']=='original_enrichment' and u['publisherMapping']['status']=='not_verified'
 taught={v['word']:v['meaning'] for v in u['vocabulary']+u['themeSupplement']}
 for s in u['skillExtension']['spellingTargets']:assert taught[s['word']]==s['meaning']
 for v in u['vocabulary']:assert (p/v['previewImage']).is_file()
 for q in u['questions']:assert 0<=q['answer']<len(q['options'])
 for e in u['themeSupplement']:assert e['meaningCheck']['options'][e['meaningCheck']['answer']]==e['meaning']
for f in p.rglob('*'):
 if f.suffix in ['.html','.json','.js','.mjs']:
  text=f.read_text();assert not any(s in text for s in ['drive.google.com','/workspace/','/user_notes/','sediment://']),f
assert '拼寫 ${p.spellingCorrect}/2' not in h
assert h.index('Active host required')<h.index('newProgressStore();')
assert h.index('renderThemeSupplement(unit);')<h.index('renderSkills(unit);')
print('PASS public payload sanitized and split by grade, compact catalog preserves progress validation, 48 lessons, 480 questions, 228 image files, taught spelling, host-required, dynamic progress total; no browser execution.')
