-- Independent of the TensorScript interpreter and its particular choice of basis.
-- Endomorphisms act on an arbitrary integer module, with no rank restriction.
-- Any additive endomorphism preserves differences, which is all we need here.
-- This checks the identity itself. It makes no claim about the compiler.
import Std

namespace TensorScript.Jacobi

open Lean.Grind

universe u
variable {M : Type u} [IntModule M]

/-- The commutator acts by composing the maps in both orders and subtracting. -/
def bracket (A B : M → M) : M → M :=
  fun x => A (B x) - B (A x)

/-- The cyclic sum is the zero map. The three hypotheses are used only
to distribute an outer map over the subtraction in an inner bracket. -/
theorem jacobi (A B C : M → M)
    (hA : ∀ x y, A (x - y) = A x - A y)
    (hB : ∀ x y, B (x - y) = B x - B y)
    (hC : ∀ x y, C (x - y) = C x - C y) :
    (fun x => bracket A (bracket B C) x +
              bracket B (bracket C A) x +
              bracket C (bracket A B) x) = (fun _ => (0 : M)) := by
  funext x
  -- Each of the six orders of A, B, C occurs once with each sign.
  simp only [bracket, hA, hB, hC]
  grind

end TensorScript.Jacobi
