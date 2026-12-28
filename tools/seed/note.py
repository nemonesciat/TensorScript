"""Render with ReportLab 4+."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pathlib import Path
c=Canvas(str(Path(__file__).with_name('Verification.pdf')),pagesize=(595,842),invariant=1)
c.setTitle('When unequal seeds have equal verification cost')
c.setAuthor('Ben Krueger, research direction and curation. OpenAI Codex, mathematics and implementation.')
navy='#112F40'; teal='#03665E'; copper='#A03E24'
def text(x,y,s,f='Helvetica',n=10,col=navy):
    c.setFillColor(HexColor(col));c.setFont(f,n);c.drawString(x,y,s)
def top(i,h):
    global y
    text(48,802,'TENSORSCRIPT     /     FINITE RECONSTRUCTION                                    RESEARCH NOTE     /     01','Helvetica-Bold',9,teal)
    c.setStrokeColor(HexColor(teal));c.line(48,789,547,789);c.line(48,44,547,44)
    text(48,24,'ARITHMETIC TENSOR GEOMETRY     /     REVIEW DRAFT','Helvetica-Bold',8,teal)
    text(519,24,f'0{i} / 02','Helvetica',8)
    text(48,748,h,'Times-Bold',24)
    y=723
def head(h):
    global y
    y-=14;text(48,y,h,'Helvetica-Bold',12,teal);y-=9
def body(s):
    global y
    p=Paragraph(s,ParagraphStyle('body',fontName='Times-Roman',textColor=HexColor(navy),fontSize=11.6,leading=14.8))
    y-=p.wrap(499,800)[1];p.drawOn(c,48,y);y-=7
def end():
    print('bottom',y);assert y>43;c.showPage()
top(1,'When unequal seeds have equal verification cost')
body('<b>Ben Krueger</b>  /  Research direction and curation. OpenAI Codex developed the argument, implementation and draft. Independent review pending.')
body('<b>Abstract.</b> Labeled Latin squares of order four require either four or five trusted entries for unique completion. Yet the minimum cost of checking a named square against all others is identical in both classes as soon as one erroneous reply is allowed. We give exact query counts for every error budget.')
head('1    A reference and its rivals')
body('Consider a known function f and a finite nonempty list of distinct alternatives to f. Querying a coordinate costs one unit. Repetitions are allowed. One fixed function answers throughout, with at most e arbitrary substitutions. The decision is whether this function equals f. The observer need not identify a rival.')
body('Let <i>M(r)</i> be the shortest multiset of coordinates on which each rival disagrees with f at least r times, counting multiplicity. Assume all rivals can be distinguished. For deterministic, exact worst-case decisions,')
y-=24;text(78,y,'Fixed cost = M(2e + 1)','Times-Bold',15,copper);text(290,y,'Adaptive cost = M(e + 1) + e','Times-Bold',15,copper);y-=18
body('<b>Proof.</b> On a fixed schedule the reference and each rival must have disjoint Hamming balls of radius e. This is equivalent to distance at least 2e + 1. For an adaptive upper bound, read an optimal (e + 1)-fold panel in order. Advance on a reference match. Count a mismatch as a strike and retry the same coordinate. Reject on strike e + 1. Accept after all matches. A rival needs at least e + 1 lies to pass. Even rejection uses at most M(e + 1) - 1 matches and e + 1 strikes.')
body('For the lower bound follow truthful reference answers for M(e + 1) - 1 queries. Some rival can mimic this prefix using at most e lies. For e more queries answer truthfully as that rival. The reference can mimic this suffix with at most e lies. Neither decision is safe at any prefix of this transcript, so one more query is necessary. This argument includes e = 0.')
head('2    An order-four calculation')
body('Take all 576 Latin squares with symbols 0 through 3, querying individual entries. Independently permuting rows, columns and symbols preserves every cost. The addition table of integers modulo four and the bitwise XOR table generate disjoint orbits of 432 and 144 tables, respectively. The accompanying finite check enumerates every orbit member and every valid table.')
body('<b>Theorem.</b> For addition, M(r) = 4r for every positive integer r. For XOR, M(1) = 5 and M(r) = 4r for r at least 2. Thus for either orbit and e at least 1 the exact fixed and adaptive costs are <b>8e + 4</b> and <b>5e + 4</b>.')
head('Exact worst-case numbers of reads')
for j,line in enumerate([('Bad replies','Fixed / addition','Fixed / XOR','Adaptive / addition','Adaptive / XOR'),('0','4','5','4','5'),('1','12','12','9','9'),('2','20','20','14','14')]):
    y-=21
    c.setFillColor(HexColor(teal if j==0 else '#EBF2F2'));c.rect(48,y,499,20,fill=1,stroke=0)
    for x,s in zip([56,138,247,336,458],line):text(x,y+6,s,'Helvetica-Bold',9,'#FFFFFF' if not j else navy)
end()
top(2,'Four independent ways to be wrong')
body('<b>Lower bound.</b> In either standard table the rows split into pairs {0,2}, {1,3}, as do the columns. The four resulting rectangles are disjoint two-symbol Latin subsquares. Exchanging the symbols inside any one rectangle preserves the Latin property and changes precisely those four entries. Each rectangle must receive at least r reads.')
head('3    Witnesses for the upper bounds')
y-=9
for j,(title,ids,op) in enumerate([('Addition / distance 1',[0,1,4,15],0),('XOR / distance 2',[0,1,6,7,8,9,14,15],1),('XOR / distance 3',[0,1,2,4,6,7,9,10,11,12,13,15],1)]):
    x=64+172*j
    text(x,y-8,title,'Helvetica-Bold',9,teal)
    for k in range(16):
        a,b=divmod(k,4);X=x+25*b;Y=y-39-25*a
        c.setFillColor(HexColor(teal if k in ids else '#EBF2F2'));c.rect(X,Y,24,24,fill=1,stroke=0)
        text(X+9,Y+8,str(a^b if op else (a+b)%4),'Helvetica-Bold',10,'#FFFFFF' if k in ids else navy)
y-=132
body('Dark cells are queried. For each panel, comparing against the other 575 tables gives at least the indicated distance. Repeat the left panel r times for addition. For XOR, every integer r above one is a sum of twos and threes. Concatenating the corresponding panels attains 4r.')
body('For XOR at distance one the entries at row-major indices 0, 1, 6, 8, 15 suffice, counting from zero. None of the 1,820 four-cell subsets distinguishes XOR. The checker constructs tables by extending each partial list of permutation rows with every permutation avoiding column collisions. For every proposed subset it intersects the sets of tables agreeing at each chosen entry. A singleton certifies uniqueness.')
head('4    What is being paid for?')
body('An answer certifies a labeled operation only relative to a specified class and independent observations. A different Latin square can pass every internal row and column check. If associativity is independently known, only 16 labeled group tables remain, each specified by two entries within that family. Assuming this property merely to save clues risks excluding the intended law.')
body('The calculation prices queries, with computation and the decoder free. It does not bound storage. Cell locations can leak information. In the accompanying lexicographic compiler even the positions alone partition the 576 targets into 22 classes.')
head('References and evidence')
body('S. Goldman and M. Kearns, On the Complexity of Teaching (1995). H. Hatami and Y. Qian, Teaching dimension, VC dimension, and critical sets in Latin squares (arXiv:1606.00032). G. McGuire, B. Tugemann and G. Civario, There is no 16-Clue Sudoku (arXiv:1201.0749).')
body('Run <b>python verify.py</b> in TensorScript/tools/seed. The finite steps are exhaustive computations. No formal proof or priority claim is made. The Qwen pilot is separate from this proof.')
end()
c.save()
