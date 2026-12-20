export const proofExamples = {
  chain: `given a : InvertibleA | A is invertible
given b : InvertibleB | B is invertible
rule compose : InvertibleA, InvertibleB => InvertibleBA | Composition preserves invertibility
rule kernel : InvertibleBA => TrivialKernel | An invertible map is injective
goal result : TrivialKernel | The kernel of BA is zero
link a -> compose.1
link b -> compose.2
link compose -> kernel.1
link kernel -> result.1
`,
  logic: `given both : P & Q | Start from a conjunction
first p : P, Q
second q : P, Q
pair swap : Q, P
goal flipped : Q & P
link both -> p.1
link both -> q.1
link q -> swap.1
link p -> swap.2
link swap -> flipped.1
`,
  surgery: `given left : LeftSphere | Left component is a three-sphere (hypothesis)
given right : RightSphere | Right component is a three-sphere (hypothesis)
rule glue : LeftSphere, RightSphere => ParentSphere | Conditional gluing rule
goal parent : ParentSphere
link left -> glue.1
link glue -> parent.1
`,
  blank: 'goal target : P\n',
}
