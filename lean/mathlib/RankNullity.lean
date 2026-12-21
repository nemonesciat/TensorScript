import Mathlib.LinearAlgebra.FiniteDimensional.Lemmas
import Mathlib.LinearAlgebra.Matrix.ToLin
import Mathlib.LinearAlgebra.Dimension.Constructions

namespace TensorScript

open Module LinearMap

variable {K V W U : Type*} [DivisionRing K] [AddCommGroup V] [Module K V]
  [AddCommGroup W] [Module K W] [FiniteDimensional K V]

/-- Only the source must be finite-dimensional. -/
theorem rankNullity (A : V →ₗ[K] W) :
    finrank K (range A) + finrank K (ker A) = finrank K V := by
  have quotient := A.quotKerEquivRange.finrank_eq
  rw [← quotient]
  exact Submodule.finrank_quotient_add_finrank _

/-- R and Y are the pivot rows and image columns of a split certificate.
J and L witness surjectivity and injectivity, respectively. -/
theorem splitDimensions [AddCommGroup U] [Module K U]
    (A : V →ₗ[K] W) (R : V →ₗ[K] U) (J : U →ₗ[K] V)
    (Y : U →ₗ[K] W) (L : W →ₗ[K] U)
    (factor : A = Y.comp R) (sectionR : ∀ u, R (J u) = u)
    (retractY : ∀ u, L (Y u) = u) :
    finrank K (range A) = finrank K U ∧
    finrank K (ker A) = finrank K V - finrank K U := by
  have onto : Function.Surjective R := fun u => ⟨J u, sectionR u⟩
  have inj : Function.Injective Y := Function.LeftInverse.injective (g := L) retractY
  have dim : finrank K (range A) = finrank K U := by
    rw [factor, range_comp_of_range_eq_top Y (range_eq_top.mpr onto)]
    exact finrank_range_of_inj inj
  have total := rankNullity A
  rw [dim] at total
  exact ⟨dim, by omega⟩

/-- The three matrix checks used by the exact certificate exporter. -/
theorem matrixDimensions {m n r : ℕ}
    (A : Matrix (Fin m) (Fin n) ℚ) (R : Matrix (Fin r) (Fin n) ℚ)
    (J : Matrix (Fin n) (Fin r) ℚ) (Y : Matrix (Fin m) (Fin r) ℚ)
    (L : Matrix (Fin r) (Fin m) ℚ)
    (factor : A = Y * R) (sectionR : R * J = 1) (retractY : L * Y = 1) :
    finrank ℚ (range A.mulVecLin) = r ∧ finrank ℚ (ker A.mulVecLin) = n - r := by
  have h := splitDimensions A.mulVecLin R.mulVecLin J.mulVecLin Y.mulVecLin L.mulVecLin
    (by rw [factor, Matrix.mulVecLin_mul])
    (by intro x; rw [← LinearMap.comp_apply, ← Matrix.mulVecLin_mul, sectionR, Matrix.mulVecLin_one]; rfl)
    (by intro x; rw [← LinearMap.comp_apply, ← Matrix.mulVecLin_mul, retractY, Matrix.mulVecLin_one]; rfl)
  simpa only [Module.finrank_fin_fun] using h

end TensorScript
