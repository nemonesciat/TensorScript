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

def ts_mixed (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_y : R) (v_z : R) : R := ((C.d v_i (C.d v_j v_z)) - (C.d v_i (C.d v_k v_y)))

def ts_linear (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) : R := (((ts_br (C.d v_i v_y) v_z) + (ts_br v_y (C.d v_i v_z))) + (ts_br v_x ((C.d v_j v_z) - (C.d v_k v_y))))

theorem ts_jacobi (v_x : R) (v_y : R) (v_z : R) :
    (((ts_br v_x (ts_br v_y v_z)) + (ts_br v_y (ts_br v_z v_x))) + (ts_br v_z (ts_br v_x v_y))) = (0 : R) := by
  try simp only [ts_br]
  all_goals grind

theorem ts_split (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) :
    (ts_row C v_i v_j v_k v_x v_y v_z) = (((ts_mixed C v_i v_j v_k v_y v_z) + (ts_linear C v_i v_j v_k v_x v_y v_z)) + (ts_br v_x (ts_br v_y v_z))) := by
  try simp only [ts_row, ts_cov, ts_br, ts_F, ts_mixed, ts_linear, C.add, C.sub, C.mul, C.zero]
  all_goals grind

theorem ts_linearCycle (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) :
    (((ts_linear C v_i v_j v_k v_x v_y v_z) + (ts_linear C v_j v_k v_i v_y v_z v_x)) + (ts_linear C v_k v_i v_j v_z v_x v_y)) = (0 : R) := by
  try simp only [ts_linear, ts_br, C.add, C.sub, C.mul, C.zero]
  all_goals grind

theorem ts_mixedCycle (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) (h : Commutes C) :
    (((ts_mixed C v_i v_j v_k v_y v_z) + (ts_mixed C v_j v_k v_i v_z v_x)) + (ts_mixed C v_k v_i v_j v_x v_y)) = (0 : R) := by
  unfold Commutes at h
  try simp only [ts_mixed, C.add, C.sub, C.mul, C.zero, h]
  all_goals grind

theorem ts_defect (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) :
    (((ts_row C v_i v_j v_k v_x v_y v_z) + (ts_row C v_j v_k v_i v_y v_z v_x)) + (ts_row C v_k v_i v_j v_z v_x v_y)) = (((ts_mixed C v_i v_j v_k v_y v_z) + (ts_mixed C v_j v_k v_i v_z v_x)) + (ts_mixed C v_k v_i v_j v_x v_y)) := by
  have step0 := (ts_split C v_i v_j v_k v_x v_y v_z)
  have step1 := (ts_split C v_j v_k v_i v_y v_z v_x)
  have step2 := (ts_split C v_k v_i v_j v_z v_x v_y)
  have step3 := (ts_linearCycle C v_i v_j v_k v_x v_y v_z)
  have step4 := (ts_jacobi v_x v_y v_z)
  all_goals grind

#print axioms ts_defect

theorem ts_secondBianchi (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) (h : Commutes C) :
    (((ts_row C v_i v_j v_k v_x v_y v_z) + (ts_row C v_j v_k v_i v_y v_z v_x)) + (ts_row C v_k v_i v_j v_z v_x v_y)) = (0 : R) := by
  have step0 := (ts_defect C v_i v_j v_k v_x v_y v_z)
  have step1 := (ts_mixedCycle C v_i v_j v_k v_x v_y v_z h)
  all_goals grind

#print axioms ts_secondBianchi

theorem ts_isolate (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_z : R) :
    (((ts_mixed C v_i v_j v_k (0 : R) v_z) + (ts_mixed C v_j v_k v_i v_z (0 : R))) + (ts_mixed C v_k v_i v_j (0 : R) (0 : R))) = ((C.d v_i (C.d v_j v_z)) - (C.d v_j (C.d v_i v_z))) := by
  try simp only [ts_mixed, C.add, C.sub, C.mul, C.zero]
  all_goals grind

theorem ts_probe (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_z : R) :
    (((ts_row C v_i v_j v_k (0 : R) (0 : R) v_z) + (ts_row C v_j v_k v_i (0 : R) v_z (0 : R))) + (ts_row C v_k v_i v_j v_z (0 : R) (0 : R))) = ((C.d v_i (C.d v_j v_z)) - (C.d v_j (C.d v_i v_z))) := by
  have step0 := (ts_defect C v_i v_j v_k (0 : R) (0 : R) v_z)
  have step1 := (ts_isolate C v_i v_j v_k v_z)
  all_goals grind

#print axioms ts_probe

end TensorScript.Equations
