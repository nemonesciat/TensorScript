import Std

/- TensorScript convention: Γ a b c is the a-component of ∇_c e_b.
   X is a chart domain. Δ c acts on whole scalar fields.
   Choose indices to enumerate a finite basis once for ordinary contraction.
   The identity holds even for arbitrary finite lists. -/
namespace TensorScript.Bianchi
open Lean.Grind
variable {I X K : Type} [CommRing K]

abbrev Connection (I X K : Type) := I → I → I → X → K
abbrev PartialOp (I X K : Type) := I → (X → K) → X → K

def TorsionFree (Γ : Connection I X K) : Prop :=
  ∀ a b c x, Γ a b c x = Γ a c b x

def contract (indices : List I) (f : I → K) : K :=
  indices.foldr (fun m acc => f m + acc) 0

def block (Γ : Connection I X K) (Δ : PartialOp I X K)
    (indices : List I) (x : X) (a b c d : I) : K :=
  Δ c (Γ a b d) x + contract indices (fun m => Γ a m c x * Γ m b d x)

def curvature (Γ : Connection I X K) (Δ : PartialOp I X K)
    (indices : List I) (x : X) (a b c d : I) : K :=
  Δ c (Γ a b d) x - Δ d (Γ a b c) x +
    contract indices (fun m => Γ a m c x * Γ m b d x) -
    contract indices (fun m => Γ a m d x * Γ m b c x)

variable (Γ : Connection I X K) (Δ : PartialOp I X K) (indices : List I)
  (x : X) (a b c d : I)

omit [CommRing K] in
theorem partialSym (h : TorsionFree Γ) :
    Δ c (Γ a b d) x = Δ c (Γ a d b) x := by
  rw [show Γ a b d = Γ a d b from funext (h a b d)]

theorem productSym (h : TorsionFree Γ) :
    contract indices (fun m => Γ a m c x * Γ m b d x) =
    contract indices (fun m => Γ a m c x * Γ m d b x) := by
  apply congrArg (contract indices)
  funext m
  rw [h m b d x]

theorem blockSym (h : TorsionFree Γ) :
    block Γ Δ indices x a b c d = block Γ Δ indices x a d c b := by
  unfold block
  rw [partialSym Γ Δ x a b c d h, productSym Γ indices x a b c d h]

theorem splitCurvature :
    curvature Γ Δ indices x a b c d =
    block Γ Δ indices x a b c d - block Γ Δ indices x a b d c := by
  unfold curvature block
  grind

theorem cyclicDifference (F : I → I → I → K)
    (sym : ∀ i j k, F i j k = F k j i) (i j k : I) :
    (F i j k - F i k j) + (F j k i - F j i k) + (F k i j - F k j i) = 0 := by
  rw [sym i j k, sym j k i, sym k i j]
  grind

theorem firstBianchi (h : TorsionFree Γ) :
    curvature Γ Δ indices x a b c d + curvature Γ Δ indices x a c d b +
    curvature Γ Δ indices x a d b c = 0 := by
  simp only [splitCurvature]
  exact cyclicDifference (block Γ Δ indices x a) (blockSym Γ Δ indices x a · · · h) b c d

-- A deliberately small source language. Every printed program has exactly
-- one tangent connection, one hypothesis and a cyclic goal with three rows.
structure Statement where
  upper : String
  i : String
  j : String
  k : String
  left : String
  middle : String
  right : String

def Statement.render (s : Statement) : String :=
  let row := fun (name u v w : String) =>
    name ++ " = curvature(A,^" ++ s.upper ++ ",_" ++ u ++ ",_" ++ v ++ ",_" ++ w ++ ")\n"
  "abstract V\nconnection A : V over V\nassume torsionFree(A)\n" ++
  row s.left s.i s.j s.k ++ row s.middle s.j s.k s.i ++ row s.right s.k s.i s.j ++
  "prove " ++ s.left ++ " + " ++ s.middle ++ " + " ++ s.right ++ " = zero"

variable (ρ : String → I)

def evaluate (s : Statement) : K :=
  let R := curvature Γ Δ indices x (ρ s.upper)
  R (ρ s.i) (ρ s.j) (ρ s.k) + R (ρ s.j) (ρ s.k) (ρ s.i) + R (ρ s.k) (ρ s.i) (ρ s.j)

theorem sound (s : Statement) (h : TorsionFree Γ) :
    evaluate Γ Δ indices x ρ s = 0 :=
  firstBianchi Γ Δ indices x _ _ _ _ h

-- Γ⁰₀₂ = x₁. On these linear fields forward differences give exact partials.
namespace Boundary
abbrev Axis := Fin 3
def field : Connection Axis (Axis → Int) Int :=
  fun a b c p => if a = 0 ∧ b = 0 ∧ c = 2 then p 1 else 0
def diff : PartialOp Axis (Axis → Int) Int :=
  fun c f p => f (fun i => p i + if i = c then 1 else 0) - f p
def origin : Axis → Int := fun _ => 0
theorem symmetricAtOrigin (u v w : Axis) : field u v w origin = field u w v origin := by
  simp [field, origin]
theorem cyclicAtOrigin :
    curvature field diff [0,1,2] origin 0 0 1 2 +
    curvature field diff [0,1,2] origin 0 1 2 0 +
    curvature field diff [0,1,2] origin 0 2 0 1 = 1 := by decide
end Boundary
end TensorScript.Bianchi
#print axioms TensorScript.Bianchi.firstBianchi
