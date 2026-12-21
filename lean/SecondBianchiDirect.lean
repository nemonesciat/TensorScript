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

theorem ts_secondBianchi (C : Calculus I R) (v_i : I) (v_j : I) (v_k : I) (v_x : R) (v_y : R) (v_z : R) (h : Commutes C) :
    (((ts_row C v_i v_j v_k v_x v_y v_z) + (ts_row C v_j v_k v_i v_y v_z v_x)) + (ts_row C v_k v_i v_j v_z v_x v_y)) = (0 : R) := by
  unfold Commutes at h
  try simp only [ts_row, ts_cov, ts_br, ts_F, C.add, C.sub, C.mul, C.zero, h]
  all_goals grind

#print axioms ts_secondBianchi

end TensorScript.Equations
