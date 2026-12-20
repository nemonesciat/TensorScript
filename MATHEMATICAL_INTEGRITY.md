# Mathematical integrity

Every feature must state its domain, basis and index conventions, assumptions, evaluation method, error model or bounds, and at least one independently checkable example.

| Claim | Evidence required |
| --- | --- |
| Conjecture | Explicit hypotheses and conclusion |
| Numerical evidence | Inputs, precision, tolerance and observed residual |
| Exact instance | Concrete input and reproducible exact computation |
| Exhaustive finite check | Declared domain, coverage argument and reproducible enumeration |
| Symbolic derivation | Rules, side conditions and checkable steps |
| Formally checked proposition | Exact statement, dependencies, checker version and successful verification |

Attach evidence to a specific claim and revision. An edited program needs a fresh check. An exported theorem remains an obligation until checked. A diagram can explain a proof, and a failed assertion can give a counterexample. Neither a visualization nor repeated success automatically proves a universal statement.

For example, the opening assertion checks one pair of matrices. The separately written Lean theorem quantifies over all maps and vectors in this domain. The compiler's agreement with the Lean semantics has not been formally proved.
