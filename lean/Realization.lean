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


def ts_three (v_x : R) : R := ((v_x + v_x) + v_x)

def ts_four (v_x : R) : R := (((v_x + v_x) + v_x) + v_x)

def ts_readout (v_x : R) (v_y : R) : R := ((ts_four v_x) - (ts_three v_y))

def ts_companion (v_x : R) (v_y : R) : R := ((ts_three v_x) + (ts_four v_y))

theorem ts_vanish (v_z : R) :
    (ts_readout (ts_three v_z) (ts_four v_z)) = (v_z - v_z) := by
  try simp only [ts_readout, ts_four, ts_three]
  all_goals grind

#print axioms ts_vanish

theorem ts_duplicate (v_x : R) :
    (ts_readout v_x v_x) = v_x := by
  try simp only [ts_readout, ts_four, ts_three]
  all_goals grind

#print axioms ts_duplicate

theorem ts_orthogonal (v_x : R) (v_y : R) :
    (((ts_readout v_x v_y) * (ts_readout v_x v_y)) + ((ts_companion v_x v_y) * (ts_companion v_x v_y))) = ((ts_four (ts_four ((v_x * v_x) + (v_y * v_y)))) + (ts_three (ts_three ((v_x * v_x) + (v_y * v_y))))) := by
  try simp only [ts_readout, ts_four, ts_three, ts_companion]
  all_goals grind

#print axioms ts_orthogonal

theorem ts_leakage (v_z : R) (v_e : R) (v_h : R) :
    (ts_readout ((ts_three v_z) + v_e) ((ts_four v_z) + v_h)) = (ts_readout v_e v_h) := by
  try simp only [ts_readout, ts_four, ts_three]
  all_goals grind

#print axioms ts_leakage

end TensorScript.Equations
