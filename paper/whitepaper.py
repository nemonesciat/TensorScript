# Build with Python 3 and reportlab 4.4.10 from a TensorScript checkout.
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import stringWidth

base = Path(__file__).resolve().parent
repo = 'https://github.com/nemonesciat/TensorScript'
tree = repo + '/blob/d7a73612a876dfd7b55203191cd49cb47379ab93/'
app = 'https://nemonesciat.github.io/Tensor-Space/'
c = Canvas(str(base / 'TensorScript.pdf'), pagesize=(612, 792), invariant=1)
c.setAuthor('nemonesciat')
c.setTitle('TensorScript | From indexed expressions to inspectable evidence')
ink, muted, teal, rust, pale = '#102942','#425970','#006B61','#9E412D','#EAF5F1'
white = '#FFFFFF'
sans, bold, serif, mono = 'Helvetica','Helvetica-Bold','Times-Roman','Courier'

def text(x,y,s,size=11,font=sans,color=ink,center=False):
    width=stringWidth(s,font,size)
    assert width+x-(width/2 if center else 0) < 604, s
    c.setFont(font,size)
    c.setFillColor(HexColor(color))
    (c.drawCentredString if center else c.drawString)(x,792-y,s)

def rect(x,y,w,h,color,r=0):
    c.setFillColor(HexColor(color))
    c.roundRect(x,792-y-h,w,h,r,stroke=0,fill=1)

def line(x,y,X,Y,color=teal,w=1):
    c.setLineWidth(w)
    c.setStrokeColor(HexColor(color))
    c.line(x,792-y,X,792-Y)

def link(x,y,label,url):
    text(x,y,label,10,bold,teal)
    width=stringWidth(label,bold,10)
    line(x,y+3,x+width,y+3,teal,.5)
    c.linkURL(url,(x,792-y-4,x+width,792-y+11),relative=0)

def para(y,s,width=500,x=56,size=12.6,leading=17,color=ink):
    for t in simpleSplit(s,serif,size,width):
        text(x,y,t,size,serif,color)
        y+=leading
    return y

def section(y,title):
    text(56,y,title,15,bold)

def page(n,topic,heading):
    key='page'+str(n)
    c.bookmarkPage(key)
    c.addOutlineEntry(heading,key)
    rect(56,34,11,11,teal,2)
    text(75,44,'TENSORSCRIPT   /   WHITE PAPER',9,bold,teal)
    text(408,44,topic,9,bold,muted)
    line(56,57,556,57,'#C0D5D5')
    text(56,106,heading,28,'Times-Bold')
    line(56,741,556,741,'#C0D5D5')
    text(56,759,'nemonesciat     /     TensorScript 0.7     +     Tensor Space 0.38',9,sans,muted)
    text(516,759,'%02d   /   12'%n,9,bold,teal)

def code(y,path):
    rows=(base.parent/'examples'/path).read_text(encoding='utf-8').strip().splitlines()
    rect(56,y,500,len(rows)*15+22,ink,6)
    for i,s in enumerate(rows):
        text(68,y+20+i*15,'%02d'%(i+1),9,mono,'#87B4BE')
        text(93,y+20+i*15,s,10,mono,'#8DE1C9' if s.startswith(('assert','import','#')) else white)
    return y+len(rows)*15+22

def note(y,label,s,height=84):
    rect(56,y,500,height,pale,5)
    text(70,y+20,label,9,bold,teal)
    end=para(y+40,s,468,70,11.8,15)
    assert end<=y+height+7,(label,end)
    return y+height

def box(x,y,w,a,b):
    rect(x,y,w,57,pale,5)
    text(x+w/2,y+22,a,11,bold,teal,True)
    text(x+w/2,y+41,b,10,sans,ink,True)

def arrow(x,X,y):
    line(x,y,X,y)
    line(X-5,y-4,X,y)
    line(X-5,y+4,X,y)

page(1,'01    /    POSITION','TensorScript')
text(56,144,'From indexed expressions to inspectable evidence',21,serif,teal)
text(56,174,'NEMONESCIAT     /     SOFTWARE RESEARCH NOTE     /     EDITION 2',9,bold,muted)
section(226,'Abstract')
para(252,'When two calculations give the same number, a reader still needs to know which indices were paired, where the inputs came from and how far the equality extends. TensorScript records those choices in a small language for exact integer tensors. Tensor Space lets a reader inspect the resulting graph, select a component and follow the products that produced it.')
para(353,'Pages 8 to 12 extend the reproducible baseline with a proposed language design. A curvature contraction connects three views of one calculation. A second example shows how changing a finite quantifier changes the claim. A separate checker tests the logical dependencies of order arguments and produces countermodels when a premise is missing.')
box(56,461,137,'Write','spaces and slots')
box(237,461,137,'Inspect','components and sums')
box(418,461,138,'Check','Lean obligations')
arrow(193,237,489)
arrow(374,418,489)
para(549,'Figure 1. The typed graph connects all three views. A check is meaningful only for the statement that the export actually expresses.',size=11.5,leading=15,color=muted)
note(603,'CENTRAL CLAIM','Readers can audit a concrete contraction and the scope of its evidence together. The principal limitation is semantic. A correct integer computation still depends on the choice of model, coordinates and assumptions.',94)
link(56,720,'Open Tensor Space',app)
link(222,720,'Read the language specification',tree+'LANGUAGE.md')
c.showPage()

page(2,'02    /    SEMANTICS','What an index means')
para(139,'A space declaration names a free integer module with a chosen basis. Two declarations of dimension three introduce distinct types. Each slot records a module and a variance. In the notation below, V* is the dual of V. A map from V to W has ordered slots W, V*.')
rect(56,215,500,120,pale,6)
text(75,244,'A[^i,_j]',17,mono)
text(256,244,'x[^j]',17,mono)
text(428,244,'y[^i]',17,mono)
arrow(333,401,238)
line(141,251,141,278,teal,2)
line(141,278,292,278,teal,2)
line(292,278,292,251,teal,2)
text(216,298,'j   /   sum over V',11,bold,teal,True)
text(462,298,'i   /   keep W',11,bold,rust,True)
text(75,321,'A : V -> W             x : V             y : W',11,mono,muted)
para(359,'Figure 2. The lower j of A meets the upper j of x. Only the i coordinate remains. Renaming both occurrences of j leaves the result unchanged.',color=muted,size=11.5,leading=15)
section(416,'A rule a reader can execute')
para(442,'Assign a coordinate to each free label. Enumerate the repeated labels over their respective bases. For each assignment, multiply the addressed entries of all operands. Add these products. With no repeated labels, the same rule gives a tensor product. Reordering the free labels permutes its slots.')
para(536,'The checker rejects a label used three times, a pair with the same variance, or a pair of unequal spaces. It also rejects a missing free label. A contraction within one operand is legal, so the same mechanism handles traces.')
note(621,'WHY THE BASIS MATTERS','A vector and a covector can have the same coordinate list. Their transformation laws differ. Converting coordinates with asRow depends on a basis. Lowering an index with metric.flat requires a supplied metric table.',94)
c.showPage()

page(3,'03    /    EXPERIMENT','A four-slot curvature tensor')
para(139,'Take an orthonormal basis in dimension two. Define the constant-curvature model by the difference below. The order of the two products fixes the sign convention. The calculation takes place at a point and requires no numerical differentiation.')
code(201,'ricci.tsr')
section(392,'Read the contraction one entry at a time')
para(417,'For j = l = 1, the sum has two terms. The first vanishes by cancellation. In the second, only the first product contributes. The first two tiles show the full j,l slices for fixed i = k.')
for x,label,cells in [(56,'i = k = 1',[0,0,0,1]),(238,'i = k = 2',[1,0,0,0]),(420,'Ric',[1,0,0,1])]:
    text(x+68,480,label,11,bold,teal,True)
    for k,val in enumerate(cells):
        a=x+12+(k%2)*57
        b=492+(k//2)*39
        rect(a,b,54,36,teal if val else pale,3)
        text(a+27,b+24,str(val),16,bold,white if val else muted,True)
text(208,537,'+',21,bold)
text(390,537,'=',21,bold)
para(596,'Figure 3. Rows index j and columns index l. The highlighted entries contribute to the diagonal of the Ricci tensor.',color=muted,size=11.5,leading=15)
para(646,'For dimension d, tracing the first product gives d copies of g and the second gives one. Thus Ric = (d - 1)g. The script checks the case d = 2. The counting argument explains the dimension dependence.')
link(56,719,'Source program',tree+'examples/ricci.tsr')
link(232,719,'Generated Lean obligations',tree+'lean/ricci.lean')
c.showPage()

page(4,'04    /    REUSE','The same slots in different domains')
para(139,'A useful test of the language is whether the same contraction rule survives a change of mathematical context. Each construction below is a bundled program. Select a heading to inspect its source.')
items=[
 ('01   /   Linear algebra and geometry','geometry.pullMetric','For a map from a plane to three-space, contract two copies of its Jacobian with the Euclidean metric. The resulting matrix has rows (2, 1) and (1, 2). A reader can change either column of the supplied Jacobian to test its geometric role.'),
 ('02   /   Representation theory','representation.exterior','The alternating product of x and y transforms by applying the same matrix to both slots. A second route transforms x and y first. Their equality is a concrete test of equivariance for the chosen shear.'),
 ('03   /   Category theory','category.tensorSquare','For composable maps f and g, construct the tensor square of gf. Then compose the tensor squares of g and f by summing over two intermediate slots. The sample checks preservation of this composition between two named spaces.'),
 ('04   /   Arithmetic','arithmetic.localPart','At a supported prime p, divide a nonzero integer repeatedly until the remaining factor is a unit at p. The example rebuilds 60 from 4, 3 and 5. Changing 60 to 84 leaves a missing factor of 7. This experiment assumes a specified set of primes.'),
 ('05   /   Lattices and proof dependencies','arithmetic.replication','Check an integral retraction BA = I by composition. The order argument on page 6 explains why a separate hypothesis about monotonicity is needed to draw a conclusion about the value of a local functional.')]
for i,(title,file,body) in enumerate(items):
    y=217+103*i
    line(56,y-16,556,y-16,'#D1DFDF')
    link(56,y,title,tree+'examples/'+file+'.tsr')
    end=para(y+24,body,size=12.2,leading=16)
    assert end<=y+90,(title,end)
c.showPage()

page(5,'05    /    LOGIC','How much did the check establish?')
para(139,'Consider a two-slot array T with rows (1, 2) and (3, 4). Swapping the slots produces its transpose S. The following program asks whether there is at least one coordinate at which the entries agree.')
code(202,'logic.swap.tsr')
section(348,'Change one word')
para(374,'With exists, coordinate (1, 1) supplies the witness 1 = 1. Replace exists by forall. At coordinate (1, 2), the two sides evaluate to 2 and 3. The entries have stayed fixed while the logical content of the assertion has changed.')
rect(56,447,500,76,ink,6)
text(72,475,'exists',12,mono,'#93E4CA')
text(172,475,'(1, 1)',12,mono,white)
text(285,475,'1 = 1',12,mono,white)
text(396,475,'witness',12,sans,'#93E4CA')
text(72,503,'forall',12,mono,'#FFC288')
text(172,503,'(1, 2)',12,mono,white)
text(285,503,'2 differs from 3',11,mono,white)
text(396,503,'counterexample',12,sans,'#FFC288')
para(553,'Finite quantifiers run over the Cartesian product of the declared index ranges. For equality of two tensors in fixed bases, checking every component is sufficient. Quantifying over all possible input tensors would require a different theorem.')
note(631,'LEAN EXPORT','A successful existential check exports the equality at the identified witness. A universal check exports one obligation per tuple. Lean checks those integer expressions. The reader still has to audit how the compiler chose the expressions.',94)
c.showPage()

page(6,'06    /    PROOF MAPS','Which assumption does the work?')
para(139,'Suppose integral maps A and B act on one leg of a tensor T and BA = I. Let P be a local functional that cannot increase under either map. Write initial for P(T), encoded for P(AT) and restored for P(BAT).')
code(199,'replication.bounds')
section(386,'Two directions establish equality')
para(412,'The forward premise gives encoded at most initial. Applying the backward premise and substituting restored = initial gives initial at most encoded. Antisymmetry closes the argument. The domain statements are explicit inputs to this implication.')
para(493,'Remove backward. Set initial and restored to 1 and encoded to 0. Every remaining premise holds and the goal fails. This countermodel is a statement about logical sufficiency. No claim is made that a particular tensor realizes these values.')
section(581,'Why the search is complete for these bounds')
para(607,'Direct each inequality from the smaller symbol to the larger. Equality adds both directions. A path yields a proof by transitivity. If a target is unreachable, give every reachable symbol value 1 and all others value 0. Closure guarantees every edge is monotone, while the requested inequality fails. This works for conjunctions of weak inequalities between variables.')
link(56,719,'Proof map documentation',tree+'docs/BOUNDS.md')
link(276,719,'Checker and Lean emitter',tree+'src/proofs/bounds.ts')
c.showPage()

page(7,'07    /    REPRODUCTION','What can be reproduced today')
para(139,'The reference implementation uses integer arithmetic. The editor and command line share a parser, type checker and evaluator. Tensor Space pins its copy of the language by commit and file hashes. Its editable numerical sheets carry values only.')
section(219,'Run from a TensorScript checkout')
commands=['npm ci --ignore-scripts','npm run verify','node src/cli.mjs debug examples/ricci.tsr Ric','node src/cli.mjs lean examples/ricci.tsr > Ricci.lean','lean Ricci.lean']
rect(56,237,500,105,ink,6)
for i,s in enumerate(commands):
    text(72,258+17*i,s,10,mono,white)
para(367,'Use Node 24 and Lean 4.24.0. Set LEAN_BIN to the Lean executable before verification to include the optional compiler checks. In Tensor Space, choose Workbench, Labs, TensorScript and Ricci. Select an entry, then follow its operand back to R.')
section(449,'Limits and research agenda')
para(475,'Dimensions range from 1 to 8. The dense runtime caps a result at 16,384 entries and limits the work of each contraction. A high-order tensor with short axes can fit where one with fewer, longer axes cannot. Lean export has a separate expression budget.')
para(555,'The compiler, basis conventions and translation to Lean remain trust boundaries. General coefficient rings, symbolic differentiation, chart gluing and verified translation are open engineering problems. A next experiment should compare the same tensor law in two bases and make every transport map explicit.')
line(56,649,556,649,'#C0D5D5')
text(56,671,'IMPLEMENTATION REFERENCES    /    RELEASE 0.7',9,bold,teal)
link(56,695,'01   Index planner',tree+'src/language/wire.ts')
link(212,695,'02   Cross-domain examples',tree+'docs/DOMAINS.md')
link(409,695,'03   Component tests',tree+'tests/wire.test.mjs')
link(56,718,'04   Lean export',tree+'src/lean-components.ts')
link(212,718,'05   Tensor Space source','https://github.com/nemonesciat/Tensor-Space/tree/125ad95f6375bf37389b5a2d3a9e1a3c640912b4')
link(409,718,'06   TensorScript',repo)
c.showPage()
page(8,'08    /    DESIGN','A definition has an interior')
para(142,'Consider a reader who wants to understand why a triangle of arrows closes. At the top level the Jacobi expression vanishes. Opening one term reveals a commutator. Opening that call reveals two ordered products and a subtraction. The reader should be able to stop at any level and see the types, inputs and evidence there.')
box(56,225,137,'Jacobi','cyclic sum')
box(237,225,137,'Bracket','AB minus BA')
box(418,225,138,'Product','paired indices')
arrow(193,237,253)
arrow(374,418,253)
para(309,'Figure 4. Proposed navigation through one branch. A repeated call shares its definition but has its own arguments and local bindings.',size=11.5,leading=15,color=muted)
section(375,'One graph, several ways to read it')
para(401,'Start with types, values and equality. Build modules, spaces and duals over explicit coefficient domains. Tensor products and contraction supply a language for multilinear maps. Metrics, algebras, bundles and connections add data and laws. A structure should name its fields and state which laws a caller owes.')
para(499,'The proposed graph links script, Einstein indices, Penrose wires and executable operations. Sheets and spatial scenes are projections of it. A LaTeX figure should retain its conventions. A Lean statement should retain its hypotheses. Sampling a field loses information, so a sheet alone cannot reconstruct the original field.')
note(607,'DEBUGGING CONTRACT','At each call show the caller, definition line, bound values and dependencies. Step into a local computation, watch a component, then edit an input. Prior results must lose their current status wherever the edited input matters.',99)
c.showPage()

page(9,'09    /    DESIGN','Three tests for the same language')
section(152,'01    Ordered products')
para(179,'Define a bracket by [A,B] = AB - BA. Nest it in the cyclic sum of [A,[B,C]]. In the first summand ABC occurs positively. In the last summand it occurs negatively. Every ordered word cancels in this way by associativity and distributivity. The viewer can test a point before replaying the general argument.')
section(288,'02    Geometry with explicit inputs')
para(315,'Start with supplied Ricci components, metric g and scalar curvature S. Compute twice the Einstein tensor as 2 Ric - S g over integers. This avoids silently rounding a half. A later field calculation must derive the inputs and declare its curvature convention.')
rect(56,395,500,73,ink,5)
text(72,422,'metric + inverse  ->  Levi-Civita connection  ->  Riemann',11,mono,white)
text(72,447,'Riemann  ->  Ricci  ->  scalar curvature  ->  Einstein',11,mono,'#8DE1C9')
para(497,'At a point, inspect the basis and light cone. Change coordinates and check the extra derivative term in the connection law. Compare parallel transport and the Weyl and Ricci contributions to relative acceleration along nearby geodesics.')
section(588,'03    Integral lattices')
para(615,'Compose two full-rank integer matrices. Compare the area of the image cell with the index of the image lattice. Factor the index prime by prime and ask which quantities add along the path. The next page works out the predictions before any simulation.')
c.showPage()

page(10,'10    /    DESIGN','What does a path cost?')
para(142,'Let A = diag(2,3) and B = diag(5,2) act on the integer plane. The image of the unit square under BA is a rectangle of width 10 and height 6. Its area equals the index of the image lattice. The residue classes have representatives (i,j) with 0 <= i < 10 and 0 <= j < 6.')
for i,(a,b,d,v) in enumerate([(2,3,6,'1   1   0'),(5,2,10,'1   0   1'),(10,6,60,'2   1   1')]):
    x=65+167*i
    rect(x,222,148,158,pale,5)
    for k in range(a+1): line(x+14+12*k,310,x+14+12*k,310-12*b,teal,.7)
    for k in range(b+1): line(x+14,310-k*12,x+14+12*a,310-k*12,teal,.7)
    text(x+14,335,['A','B','BA'][i]+'    /    index '+str(d),11,bold)
    text(x+14,359,v,11,mono,rust)
para(404,'Unit cells at a common scale. Each row of three numbers gives the valuations at 2, 3 and 5. The last row is the sum of the first two.',size=11.5,leading=15,color=muted)
section(469,'Which law is justified?')
para(496,'For a nonsingular square integer matrix M, put c_p(M) = v_p(|det M|). Multiplicativity of the determinant and unique prime factorization imply c_p(BA) = c_p(B) + c_p(A). A singular map falls outside this finite cost model.')
para(579,'Compare the projection P = diag(1,0). Its rank defect is one and P squared is P, so the defect of the composite is still one. Additivity would predict two.')
note(635,'OBSERVABLES','A category alone supplies no canonical cost. Distortion, volume, information loss, arithmetic memory, execution work and proof size each need a domain, a definition and a composition law. Some depend on the chosen path or implementation.',90)
c.showPage()

page(11,'11    /    DESIGN','From arrows to obligations')
para(143,'A box represents a morphism. Joining boxes requires matching objects. Parallel boxes require a monoidal product. A functor must preserve identities and composition. For functors F and G, a proposed natural transformation gives one arrow at each object and an equality to check for every arrow f from X to Y.')
for x in [108,394]:
    for y in [247,367]: box(x,y,108,('F' if y==247 else 'G')+('(X)' if x==108 else '(Y)'),'object')
for y,label in [(275,'F(f)'),(395,'G(f)')]:
    arrow(216,394,y)
    text(304,y-9,label,12,bold,teal,True)
for x,label in [(162,'eta X'),(448,'eta Y')]:
    line(x,304,x,367)
    line(x-4,361,x,367)
    line(x+4,361,x,367)
    text(x+9,339,label,11,bold,teal)
para(453,'Follow both paths. The obligation is G(f) after eta X equals eta Y after F(f). A concrete model may decide an instance. Without a model or proof, the viewer should keep this square open.')
section(543,'Evidence belongs to a statement')
para(570,'A definition gives meaning. A computation supplies a value. Repeated experiments provide support over recorded inputs. A symbolic derivation records rules and side conditions. A kernel check certifies the precise formal statement in its environment.')
note(642,'PUBLICATION CONTRACT','Attach the source revision, dependencies, assumptions and evidence to each panel. A proof about a finite example remains a finite claim even after a kernel accepts it.',78)
c.showPage()

page(12,'12    /    PLAN','Milestones and acceptance tests')
para(142,'The experiments on pages 1 to 7 describe the 0.7 baseline. The following targets are ordered by dependency. Each release also needs a negative example, a guide, regression tests and a corresponding Tensor Space experiment.',size=12,leading=15)
rows=[r.split('|')[1:4] for r in (base.parent/'ROADMAP.md').read_text(encoding='utf-8').splitlines() if r.startswith('| ')][2:12]
assert len(rows)==10
for i,(version,title,trial) in enumerate(rows):
    y=201+i*49
    if i%2==0: rect(56,y,500,48,pale,3)
    text(65,y+15,version.strip(),10,bold,teal)
    text(113,y+15,title.strip(),10,bold)
    assert para(y+29,trial.strip(),430,113,10.4,12)<=y+53
link(56,717,'Track the implementation and review criteria',repo+'/blob/main/ROADMAP.md')
c.showPage()
c.save()
