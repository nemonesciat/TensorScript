# When independently proposed edits can coexist

[Grant and Wang](https://arxiv.org/abs/2610.17117) construct a paraphrase graph for a frozen transformer and study compatible representations in H⁰. Their local comparisons address which content survives a change of wording. Here the local data are proposed edits with restrictions on how far each can be adjusted. H¹ asks whether the disagreements can be removed at all. [Skifstad, Yang and Chou](https://arxiv.org/abs/2604.19018) use layer Jacobians for feedback steering. The static least-adjustment calculation below omits that propagation step. Both are relevant precedents. We make no priority claim.

The experiment starts with a shared displacement. A further question is whether independently proposed displacements can be made to agree. Here is an exact linear criterion for a future intervention. It makes a prediction about feasibility before decoding.

Let vertices index task modules and edges index overlapping observations. At vertex i a candidate edit is aᵢ + Nᵢuᵢ. The columns of Nᵢ give the changes the module is allowed to make to its proposal. For example, the columns might span the kernel of a protected linear readout. They must also preserve the module's own required effect. Each endpoint of an edge has a map Rᵢₑ into a common comparison space.

Define δ on the direct sum of allowed coefficient spaces by

    (δu)ₑ = Rⱼₑ Nⱼuⱼ − Rᵢₑ Nᵢuᵢ
    bₑ    = Rᵢₑ aᵢ − Rⱼₑ aⱼ

The changes agree precisely when δu = b. On the graph the obstruction is the class of b in the cokernel of δ, the degree-one cohomology with these allowed changes and comparison spaces. Although b comes from differences of unconstrained proposals, those proposals need not belong to the allowed change spaces. If they all do, cancellation is always possible and the test alone gives no useful correction.

In Euclidean coordinates a certificate of failure is a vector y with δᵀy = 0 and yᵀb nonzero. Indeed the latter must vanish for every feasible b. Conversely an infeasible b has a nonzero component perpendicular to the image of δ, which supplies y. The shortest residual norm is the length of that component.

When feasible and W positive definite on the coefficient space, the least adjustment cost is

    min uᵀWu = bᵀ(δ W⁻¹ δᵀ)⁺ b.

Set v = W^(1/2)u. The shortest solution of δ W^(−1/2)v = b is the pseudoinverse applied to b, since adding a kernel vector only increases squared norm. This proves the expression. The cost concerns adjustments relative to the proposals.

## A protection obstruction

Two modules each say they must change one shared coordinate. One requires +1 and the other +2. Both permit arbitrary movement orthogonal to that coordinate. Each requirement is feasible alone. On the shared coordinate the allowed restriction maps vanish, so δ = 0 while b = −1. No amount of movement in the allowed spaces can remove the disagreement. Relaxing the second module's constraint to allow a unit correction restores feasibility.

## The limit of the argument

Equality on overlaps gives a single vector for ordinary coordinate patches on their union. With arbitrary readouts, test separately whether the compatible family comes from one ambient state. A change in the kernel of a Jacobian can still affect nonlinear outputs at second order. For example, at zero the derivative of x² vanishes, yet every nonzero step changes the output.

For a fresh model test, derive proposals from disjoint calibration families, protect independently chosen readouts, then record the compatibility residual before decoding. Compare equal-norm feasible and deliberately conflicting interventions with identical inference budgets and independent retention probes. Do not use held-out answers to choose the readouts or the edit. TensorScript currently solves the scalar graph case with identity comparisons and zero pins. No vector-valued model experiment is claimed here.

Background on cellular cochains and adjoints is in [Hansen and Ghrist](https://arxiv.org/abs/1808.01513).
