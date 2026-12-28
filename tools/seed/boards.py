"""Independent Python enumeration, frozen before inference."""
import itertools as it, random
from functools import lru_cache
P=list(it.permutations(range(4)))
def extend(rows=()):
    if len(rows)==4:
        yield sum(rows,())
        return
    for p in P:
        if all(all(x!=y for x,y in zip(p,q)) for q in rows):yield from extend(rows+(p,))
L=list(extend())
assert len(L)==576
ALL=(1<<576)-1
MASK=[[sum(1<<j for j,a in enumerate(L) if a[i]==v) for v in range(4)] for i in range(16)]
def survivors(t,ids):
    r=ALL
    for i in ids:r&=MASK[i][t[i]]
    return r
@lru_cache(None)
def seed(t):
    for k in range(17):
        for ids in it.combinations(range(16),k):
            if survivors(t,ids).bit_count()==1:return ids
def boards():
    rng=random.Random(371083)
    for xor in [False,True]*2:
        a,b,c=[rng.choice(P) for _ in range(3)]
        yield tuple(c[x^y if xor else (x+y)%4] for x in a for y in b)
def tasks():
    for b,t in enumerate(boards()):
        s=seed(t)
        for i in range(16):
            if i not in s:yield b,t,s,i
def prompts(t,s,i):
    r,c=divmod(i,4)
    full=[j for j in range(16) if j!=i]
    def grid(ids):
        return '\n'.join(' '.join(str(t[j]) if j in ids else '?' for j in range(4*k,4*k+4)) for k in range(4))
    text='Each row and column contains 0 1 2 3 exactly once. Rows and columns numbered 1 to 4.\n'
    ask=f'\nRow {r+1} column {c+1} digit:'
    return [text+grid(s)+ask,text+grid(full)+ask,text+grid(s)+f'\nChecked other digits in row {r+1}: '+ ' '.join(str(t[j]) for j in full if j//4==r)+ask]
