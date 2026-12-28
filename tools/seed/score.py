"""Score the frozen numerical traces. No weights, GPU or model connection required."""
import json
from pathlib import Path
from boards import tasks,boards
rows=json.loads(Path(__file__).with_name('observations.json').read_text())
assert len(rows)==len(list(tasks()))
for r,(b,t,s,i) in zip(rows,tasks()):
    assert (b,i,t[i])==(r['board'],r['cell'],r['value'])
    assert len(r['scores'])==3 and all(len(a)==4 and abs(sum(a)-1)<1e-4 for a in r['scores'])
print('Input tokens per arm',sum(r['tokens'] for r in rows))
for j,name in enumerate(['seed','full-minus-one','checked row']):
    parts=[]
    for b,t in enumerate(boards()):
        a=[r for r in rows if r['board']==b]
        correct=sum(r['value']==r['scores'][j].index(max(r['scores'][j])) for r in a)
        parts.append(correct)
    print(name,parts,sum(parts),len(rows))
