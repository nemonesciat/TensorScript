import Std
namespace TensorScript.Equations
-- Each generated goal receives the same library of safe simplification rules.
set_option linter.unusedSimpArgs false
open Lean.Grind

structure Calculus (I R : Type) [Ring R] where
  d : I → R → R
  add : ∀ i x y, d i (x + y) = d i x + d i y
  sub : ∀ i x y, d i (x - y) = d i x - d i y
  mul : ∀ i x y, d i (x * y) = d i x * y + x * d i y
  zero : ∀ i, d i 0 = 0

variable {I R : Type} [Ring R]
def Commutes (C : Calculus I R) : Prop :=
  ∀ i j x, C.d i (C.d j x) = C.d j (C.d i x)


def ts_br (v_x : R) (v_y : R) : R := ((v_x * v_y) - (v_y * v_x))

def ts_F (C : Calculus I R) (v_j : I) (v_k : I) (v_y : R) (v_z : R) : R := (((C.d v_j v_z) - (C.d v_k v_y)) + (ts_br v_y v_z))

def ts_cov (C : Calculus I R) (v_i : I) (v_x : R) (v_t : R) : R := ((C.d v_i v_t) + (ts_br v_x v_t))

def ts_row (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) : R := (ts_cov C v_i v_x (ts_F C v_j v_k v_y v_z))

def ts_B (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) : R := (((ts_row C v_i v_j v_k v_x v_y v_z) + (ts_row C v_j v_k v_i v_y v_z v_x)) + (ts_row C v_k v_i v_j v_z v_x v_y))

def ts_K (C : Calculus I R) (v_i : I) (v_j : I) (v_t : R) : R := ((C.d v_i (C.d v_j v_t)) - (C.d v_j (C.d v_i v_t)))

def ts_delta (C : Calculus I R) (v_A : I → R) (v_i : I) (v_j : I) (v_k : I) (v_u : R) (v_v : R) (v_w : R) : R := ((ts_B C v_i v_j v_k ((v_A v_i) + v_u) ((v_A v_j) + v_v) ((v_A v_k) + v_w)) - (ts_B C v_i v_j v_k (v_A v_i) (v_A v_j) (v_A v_k)))

theorem ts_defect (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) :
    (ts_B C v_i v_j v_k v_x v_y v_z) = (((ts_K C v_j v_k v_x) + (ts_K C v_k v_i v_y)) + (ts_K C v_i v_j v_z)) := by
  try simp only [ts_B, ts_row, ts_cov, ts_br, ts_F, ts_K, C.add, C.sub, C.mul, C.zero]
  all_goals grind

theorem ts_openDelta (C : Calculus I R) (v_A : I → R) (v_i : I) (v_j : I) (v_k : I) (v_u : R) (v_v : R) (v_w : R) :
    (ts_delta C v_A v_i v_j v_k v_u v_v v_w) = ((ts_B C v_i v_j v_k ((v_A v_i) + v_u) ((v_A v_j) + v_v) ((v_A v_k) + v_w)) - (ts_B C v_i v_j v_k (v_A v_i) (v_A v_j) (v_A v_k))) := by
  rfl

theorem ts_additive (C : Calculus I R) (v_i : I) (v_j : I) (v_x : R) (v_t : R) :
    ((ts_K C v_i v_j (v_x + v_t)) - (ts_K C v_i v_j v_x)) = (ts_K C v_i v_j v_t) := by
  try simp only [ts_K, C.add, C.sub, C.mul, C.zero]
  all_goals grind

theorem ts_perturb (C : Calculus I R) (v_A : I → R) (v_i : I) (v_j : I) (v_k : I) (v_u : R) (v_v : R) (v_w : R) :
    (ts_delta C v_A v_i v_j v_k v_u v_v v_w) = (((ts_K C v_j v_k v_u) + (ts_K C v_k v_i v_v)) + (ts_K C v_i v_j v_w)) := by
  have step0 := (ts_openDelta C v_A v_i v_j v_k v_u v_v v_w)
  have step1 := (ts_defect C v_i v_j v_k ((v_A v_i) + v_u) ((v_A v_j) + v_v) ((v_A v_k) + v_w))
  have step2 := (ts_defect C v_i v_j v_k (v_A v_i) (v_A v_j) (v_A v_k)).symm
  have step3 := (ts_additive C v_j v_k (v_A v_i) v_u)
  have step4 := (ts_additive C v_k v_i (v_A v_j) v_v)
  have step5 := (ts_additive C v_i v_j (v_A v_k) v_w)
  all_goals grind

#print axioms ts_perturb

theorem ts_zeroLaw (C : Calculus I R) (v_i : I) (v_j : I) :
    (ts_K C v_i v_j (0 : R)) = (0 : R) := by
  try simp only [ts_K, C.add, C.sub, C.mul, C.zero]
  all_goals grind

theorem ts_isolate (C : Calculus I R) (v_A : I → R) (v_i : I) (v_j : I) (v_k : I) (v_t : R) :
    ((ts_delta C v_A v_i v_j v_k v_t v_t v_t) - (ts_delta C v_A v_i v_j v_k v_t v_t (0 : R))) = (ts_K C v_i v_j v_t) := by
  have step0 := (ts_perturb C v_A v_i v_j v_k v_t v_t v_t)
  have step1 := (ts_perturb C v_A v_i v_j v_k v_t v_t (0 : R)).symm
  have step2 := (ts_zeroLaw C v_i v_j).symm
  all_goals grind

#print axioms ts_isolate

theorem ts_pairs (C : Calculus I R) (v_A : I → R) (v_i : I) (v_j : I) (v_k : I) (v_t : R) :
    (((ts_delta C v_A v_i v_j v_k v_t (0 : R) v_t) + (ts_delta C v_A v_i v_j v_k (0 : R) v_t v_t)) - (ts_delta C v_A v_i v_j v_k v_t v_t (0 : R))) = ((ts_K C v_i v_j v_t) + (ts_K C v_i v_j v_t)) := by
  have step0 := (ts_perturb C v_A v_i v_j v_k v_t (0 : R) v_t)
  have step1 := (ts_perturb C v_A v_i v_j v_k (0 : R) v_t v_t)
  have step2 := (ts_perturb C v_A v_i v_j v_k v_t v_t (0 : R)).symm
  have step3 := (ts_zeroLaw C v_k v_i)
  have step4 := (ts_zeroLaw C v_j v_k)
  have step5 := (ts_zeroLaw C v_i v_j).symm
  all_goals grind

#print axioms ts_pairs

def ts_square (v_x : R) : R := (v_x * v_x)

theorem ts_observe (v_G : I → I → R) (v_i : I) (v_j : I) :
    (ts_square ((v_G v_i v_j) - (v_G v_j v_i))) = (ts_square ((v_G v_j v_i) - (v_G v_i v_j))) := by
  try simp only [ts_square]
  all_goals grind

#print axioms ts_observe

theorem ts_squared (C : Calculus I R) (v_A : I → R) (v_i : I) (v_j : I) (v_k : I) (v_t : R) :
    (ts_square ((ts_delta C v_A v_i v_j v_k v_t v_t v_t) - (ts_delta C v_A v_i v_j v_k v_t v_t (0 : R)))) = (ts_square (ts_K C v_i v_j v_t)) := by
  have step0 := congrArg (ts_square) ((ts_isolate C v_A v_i v_j v_k v_t))
  all_goals grind

#print axioms ts_squared

end TensorScript.Equations
