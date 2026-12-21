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


def ts_step (v_a : R) (v_b : R) (v_w : R) : R := ((v_a * v_w) + v_b)

def ts_act (v_a : R) (v_b : R) (v_x : R) : R := ((v_a * v_x) + (v_b * v_x))

theorem ts_swap (v_a : R) (v_b : R) (v_c : R) (v_d : R) (v_w : R) :
    ((ts_step v_c v_d (ts_step v_a v_b v_w)) - (ts_step v_a v_b (ts_step v_c v_d v_w))) = (((((((v_c * v_a) - (v_a * v_c)) * v_w) + (v_c * v_b)) - v_b) + v_d) - (v_a * v_d)) := by
  try simp only [ts_step]
  all_goals grind

#print axioms ts_swap

def ts_next (v_r : R) (v_t : R) (v_g : R) (v_m : R) (v_x : R) : R := (((ts_act v_r v_t v_x) + v_g) + v_m)

def ts_base (v_r : R) (v_g : R) (v_z : R) : R := ((v_r * v_z) + v_g)

def ts_insert (v_r : R) (v_t : R) (v_z : R) (v_u : R) : R := ((v_r * v_u) + (v_t * v_z))

theorem ts_oneStep (v_r : R) (v_t : R) (v_g : R) (v_m : R) (v_x : R) (v_z : R) (v_u : R) :
    ((ts_next v_r v_t v_g v_m v_x) - ((ts_base v_r v_g v_z) + (ts_insert v_r v_t v_z v_u))) = (((ts_act v_r v_t ((v_x - v_z) - v_u)) + (v_t * v_u)) + v_m) := by
  try simp only [ts_next, ts_act, ts_base, ts_insert]
  all_goals grind

theorem ts_twoStep (v_r : R) (v_t : R) (v_g : R) (v_m : R) (v_x : R) (v_z : R) (v_u : R) (v_v : R) :
    ((ts_next v_r v_t v_g v_m v_x) - (((ts_base v_r v_g v_z) + (ts_insert v_r v_t v_z v_u)) + (ts_insert v_r v_t v_u v_v))) = (((ts_act v_r v_t (((v_x - v_z) - v_u) - v_v)) + (v_t * v_v)) + v_m) := by
  try simp only [ts_next, ts_act, ts_base, ts_insert]
  all_goals grind

theorem ts_tailChange (v_r : R) (v_t : R) (v_g : R) (v_m : R) (v_x : R) (v_z : R) (v_u : R) (v_v : R) :
    (((ts_next v_r v_t v_g v_m v_x) - (((ts_base v_r v_g v_z) + (ts_insert v_r v_t v_z v_u)) + (ts_insert v_r v_t v_u v_v))) - ((ts_next v_r v_t v_g v_m v_x) - ((ts_base v_r v_g v_z) + (ts_insert v_r v_t v_z v_u)))) = ((((ts_act v_r v_t (((v_x - v_z) - v_u) - v_v)) + (v_t * v_v)) + v_m) - (((ts_act v_r v_t ((v_x - v_z) - v_u)) + (v_t * v_u)) + v_m)) := by
  have step0 := (ts_twoStep v_r v_t v_g v_m v_x v_z v_u v_v)
  have step1 := (ts_oneStep v_r v_t v_g v_m v_x v_z v_u).symm
  all_goals grind

#print axioms ts_tailChange

def ts_carried (v_a : R) (v_e : R) (v_p : R) (v_h : R) : R := (((v_a * v_e) + v_p) - v_h)

theorem ts_corrected (v_a : R) (v_e : R) (v_p : R) (v_h : R) :
    ((ts_carried v_a v_e v_p v_h) + v_h) = (((v_a * (v_e + v_p)) + v_p) - (v_a * v_p)) := by
  try simp only [ts_carried]
  all_goals grind

#print axioms ts_corrected

theorem ts_frameDrift (v_a : R) (v_b : R) (v_u : R) (v_x : R) (v_y : R) (v_m : R) (v_n : R) :
    (((v_b * v_y) + v_n) - (v_u * ((v_a * v_x) + v_m))) = ((((v_b * (v_y - (v_u * v_x))) + (((v_b * v_u) - (v_u * v_a)) * v_x)) + v_n) - (v_u * v_m)) := by
  all_goals grind

#print axioms ts_frameDrift

end TensorScript.Equations
