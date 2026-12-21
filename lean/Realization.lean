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

def ts_score (v_a : R) (v_x : R) (v_y : R) (v_b : R) : R := ((v_a * (ts_readout v_x v_y)) + v_b)

theorem ts_constantSecond (v_a : R) (v_z : R) (v_b : R) :
    (ts_score v_a (ts_three v_z) (ts_four v_z) v_b) = v_b := by
  try simp only [ts_score, ts_readout, ts_four, ts_three]
  all_goals grind

#print axioms ts_constantSecond

theorem ts_decodedScore (v_a : R) (v_x : R) (v_b : R) :
    (ts_score v_a v_x v_x v_b) = ((v_a * v_x) + v_b) := by
  try simp only [ts_score, ts_readout, ts_four, ts_three]
  all_goals grind

#print axioms ts_decodedScore

theorem ts_errorChannel (v_a : R) (v_z : R) (v_e : R) (v_h : R) (v_b : R) :
    (ts_score v_a ((ts_three v_z) + v_e) ((ts_four v_z) + v_h) v_b) = ((v_a * (ts_readout v_e v_h)) + v_b) := by
  try simp only [ts_score, ts_readout, ts_four, ts_three]
  all_goals grind

#print axioms ts_errorChannel

def ts_delta (v_x : R) (v_y : R) : R := (v_y - v_x)

theorem ts_telescope (v_x : R) (v_y : R) (v_z : R) :
    ((ts_delta v_x v_y) + (ts_delta v_y v_z)) = (ts_delta v_x v_z) := by
  try simp only [ts_delta]
  all_goals grind

#print axioms ts_telescope

def ts_affineStep (v_a : R) (v_x : R) (v_b : R) : R := ((v_a * v_x) + v_b)

theorem ts_errorFactor (v_a : R) (v_x : R) (v_b : R) (v_e : R) :
    (ts_affineStep v_a ((ts_affineStep v_a v_x v_b) + v_e) v_b) = ((((v_a * v_a) * v_x) + ((v_a * v_b) + v_b)) + (v_a * v_e)) := by
  try simp only [ts_affineStep]
  all_goals grind

#print axioms ts_errorFactor

theorem ts_errorDifference (v_a : R) (v_x : R) (v_y : R) (v_b : R) (v_e : R) (v_h : R) :
    ((ts_affineStep v_a ((ts_affineStep v_a v_x v_b) + v_e) v_b) - (ts_affineStep v_a ((ts_affineStep v_a v_y v_b) + v_h) v_b)) = (((v_a * v_a) * (v_x - v_y)) + (v_a * (v_e - v_h))) := by
  try simp only [ts_affineStep]
  all_goals grind

#print axioms ts_errorDifference

def ts_referenceScore (v_x : R) (v_y : R) (v_z : R) : R := ((v_x + (ts_delta v_x v_y)) + (ts_delta v_y v_z))

theorem ts_fixedReference (v_x : R) (v_y : R) (v_z : R) :
    (ts_referenceScore v_x v_y v_z) = v_z := by
  try simp only [ts_referenceScore, ts_delta]
  all_goals grind

#print axioms ts_fixedReference

def ts_pivotCorrection (v_x : R) (v_a : R) (v_b : R) (v_t : R) (v_s : R) : R := ((v_x - v_x) - ((v_x + (v_a * v_t)) + (v_b * v_s)))

theorem ts_neutralBias (v_x : R) (v_a : R) (v_b : R) (v_t : R) (v_s : R) :
    (((v_x + (v_a * v_t)) + (v_b * v_s)) + (ts_pivotCorrection v_x v_a v_b v_t v_s)) = (v_x - v_x) := by
  try simp only [ts_pivotCorrection]
  all_goals grind

#print axioms ts_neutralBias

def ts_wireRead (v_x : R) (v_y : R) (v_p : R) (v_q : R) : R := (((v_x - v_y) - v_p) - v_q)

theorem ts_wireNeutral (v_t : R) (v_q : R) :
    (ts_wireRead ((v_t + v_q) + v_q) v_t v_q v_q) = (v_q - v_q) := by
  try simp only [ts_wireRead]
  all_goals grind

#print axioms ts_wireNeutral

theorem ts_wireWrite (v_t : R) (v_x : R) (v_y : R) (v_p : R) (v_q : R) :
    (ts_wireRead (v_x + v_t) (v_y + v_t) v_p v_q) = (ts_wireRead v_x v_y v_p v_q) := by
  try simp only [ts_wireRead]
  all_goals grind

#print axioms ts_wireWrite

def ts_swapScaled (v_x : R) (v_y : R) : R := ((ts_four v_x) - ((ts_four v_x) - (ts_four v_y)))

theorem ts_wireSwap (v_x : R) (v_y : R) :
    (ts_swapScaled v_x v_y) = (ts_four v_y) := by
  try simp only [ts_swapScaled, ts_four]
  all_goals grind

#print axioms ts_wireSwap

def ts_axis4 (v_a : R) (v_b : R) (v_c : R) (v_d : R) : R := (((v_a - v_b) - v_c) - v_d)

def ts_size4 (v_a : R) (v_b : R) (v_c : R) (v_d : R) : R := ((((v_a * v_a) + (v_b * v_b)) + (v_c * v_c)) + (v_d * v_d))

theorem ts_dyadicSize (v_a : R) (v_b : R) (v_c : R) (v_d : R) :
    (ts_size4 (ts_axis4 v_a v_b v_c v_d) (ts_axis4 v_b v_c v_d v_a) (ts_axis4 v_c v_d v_a v_b) (ts_axis4 v_d v_a v_b v_c)) = (ts_four (ts_size4 v_a v_b v_c v_d)) := by
  try simp only [ts_size4, ts_axis4, ts_four]
  all_goals grind

#print axioms ts_dyadicSize

theorem ts_dyadicReturn (v_a : R) (v_b : R) (v_c : R) (v_d : R) :
    (ts_axis4 (ts_axis4 v_a v_b v_c v_d) (ts_axis4 v_b v_c v_d v_a) (ts_axis4 v_c v_d v_a v_b) (ts_axis4 v_d v_a v_b v_c)) = (ts_four v_a) := by
  try simp only [ts_axis4, ts_four]
  all_goals grind

#print axioms ts_dyadicReturn

def ts_balancedRead (v_x : R) (v_y : R) : R := (v_x - v_y)

theorem ts_balancedReset (v_a : R) (v_b : R) (v_t : R) :
    (ts_balancedRead (v_a + v_t) (v_b + v_t)) = (ts_balancedRead v_a v_b) := by
  try simp only [ts_balancedRead]
  all_goals grind

#print axioms ts_balancedReset

def ts_doubleAxis (v_x : R) : R := (v_x + v_x)

def ts_overlap (v_a : R) (v_b : R) (v_c : R) (v_d : R) (v_e : R) : R := (ts_axis4 (ts_axis4 v_b v_c v_d v_a) (ts_axis4 v_c v_d v_a v_b) (ts_axis4 v_d v_a v_b v_c) (ts_doubleAxis v_e))

theorem ts_overlapRow (v_a : R) (v_b : R) (v_c : R) (v_d : R) (v_e : R) :
    (ts_overlap v_a v_b v_c v_d v_e) = ((((v_a + (ts_three v_b)) - v_c) - v_d) - (ts_doubleAxis v_e)) := by
  try simp only [ts_overlap, ts_axis4, ts_doubleAxis, ts_three]
  all_goals grind

#print axioms ts_overlapRow

def ts_lastAxis (v_a : R) (v_b : R) (v_c : R) (v_d : R) (v_e : R) : R := (ts_axis4 (ts_doubleAxis v_e) (ts_axis4 v_b v_c v_d v_a) (ts_axis4 v_c v_d v_a v_b) (ts_axis4 v_d v_a v_b v_c))

theorem ts_overlapLast (v_a : R) (v_b : R) (v_c : R) (v_d : R) (v_e : R) :
    (ts_lastAxis v_a v_b v_c v_d v_e) = (((((ts_three v_a) + v_b) + v_c) + v_d) + (ts_doubleAxis v_e)) := by
  try simp only [ts_lastAxis, ts_axis4, ts_doubleAxis, ts_three]
  all_goals grind

#print axioms ts_overlapLast

def ts_parityPair (v_a : R) (v_b : R) : R := (v_a * v_b)

theorem ts_recoverParity (v_a : R) (v_b : R) :
    ((ts_parityPair v_a (ts_parityPair v_a v_b)) - v_b) = (((v_a * v_a) * v_b) - v_b) := by
  try simp only [ts_parityPair]
  all_goals grind

#print axioms ts_recoverParity

theorem ts_updateParity (v_a : R) (v_b : R) (v_u : R) (v_v : R) :
    ((ts_parityPair (v_a * v_u) (v_b * v_v)) - ((ts_parityPair v_a v_b) * (ts_parityPair v_u v_v))) = ((v_a * ((v_u * v_b) - (v_b * v_u))) * v_v) := by
  try simp only [ts_parityPair]
  all_goals grind

#print axioms ts_updateParity

def ts_shearSignal (v_a : R) (v_b : R) (v_t : R) : R := (v_a + (v_t * v_b))

theorem ts_undoShear (v_a : R) (v_b : R) (v_t : R) :
    ((ts_shearSignal v_a v_b v_t) - (v_t * v_b)) = v_a := by
  try simp only [ts_shearSignal]
  all_goals grind

#print axioms ts_undoShear

def ts_portA (v_e : R) (v_o : R) : R := (v_e + v_o)

def ts_portB (v_e : R) (v_o : R) : R := (v_e - v_o)

theorem ts_evenReturn (v_e : R) (v_o : R) :
    ((ts_portA v_e v_o) + (ts_portB v_e v_o)) = (v_e + v_e) := by
  try simp only [ts_portA, ts_portB]
  all_goals grind

#print axioms ts_evenReturn

theorem ts_oddReturn (v_e : R) (v_o : R) :
    ((ts_portA v_e v_o) - (ts_portB v_e v_o)) = (v_o + v_o) := by
  try simp only [ts_portA, ts_portB]
  all_goals grind

#print axioms ts_oddReturn

theorem ts_portBalance (v_e : R) (v_o : R) :
    (((ts_portA v_e v_o) * (ts_portA v_e v_o)) + ((ts_portB v_e v_o) * (ts_portB v_e v_o))) = ((((v_e * v_e) + (v_e * v_e)) + (v_o * v_o)) + (v_o * v_o)) := by
  try simp only [ts_portA, ts_portB]
  all_goals grind

#print axioms ts_portBalance

theorem ts_scaleSquare (v_x : R) (v_y : R) :
    ((v_x - v_y) * (v_x - v_y)) = ((((v_x * v_x) - (v_x * v_y)) - (v_y * v_x)) + (v_y * v_y)) := by
  all_goals grind

#print axioms ts_scaleSquare

def ts_afterTurn (v_a : R) (v_b : R) : R := (v_b - v_a)

def ts_vibration (v_u : R) (v_v : R) : R := ((v_u * v_u) + (v_v * v_v))

theorem ts_quietPair (v_a : R) :
    (ts_afterTurn v_a v_a) = (0 : R) := by
  try simp only [ts_afterTurn]
  all_goals grind

#print axioms ts_quietPair

theorem ts_residualPair (v_a : R) (v_b : R) :
    ((ts_afterTurn v_a v_b) * (ts_afterTurn v_a v_b)) = ((((v_b * v_b) - (v_b * v_a)) - (v_a * v_b)) + (v_a * v_a)) := by
  try simp only [ts_afterTurn]
  all_goals grind

#print axioms ts_residualPair

theorem ts_endpointPrice (v_x : R) (v_y : R) :
    (ts_vibration (v_x + v_x) (v_y - v_y)) = ((((v_x * v_x) + (v_x * v_x)) + (v_x * v_x)) + (v_x * v_x)) := by
  try simp only [ts_vibration]
  all_goals grind

#print axioms ts_endpointPrice

def ts_mixedCube (v_a : R) (v_b : R) : R := (((((((v_a * v_a) * v_b) + ((v_a * v_b) * v_a)) + ((v_b * v_a) * v_a)) + ((v_a * v_b) * v_b)) + ((v_b * v_a) * v_b)) + ((v_b * v_b) * v_a))

theorem ts_splitCharge (v_a : R) (v_b : R) :
    (((((v_a + v_b) * (v_a + v_b)) * (v_a + v_b)) - ((v_a * v_a) * v_a)) - ((v_b * v_b) * v_b)) = (ts_mixedCube v_a v_b) := by
  try simp only [ts_mixedCube]
  all_goals grind

#print axioms ts_splitCharge

def ts_twiceEnergy (v_h : R) (v_p : R) : R := (v_h + (v_p * v_p))

theorem ts_boostCurvature (v_h : R) (v_p : R) (v_d : R) :
    ((((ts_twiceEnergy v_h (v_p + v_d)) + (ts_twiceEnergy v_h (v_p - v_d))) - (ts_twiceEnergy v_h v_p)) - (ts_twiceEnergy v_h v_p)) = ((v_d * v_d) + (v_d * v_d)) := by
  try simp only [ts_twiceEnergy]
  all_goals grind

#print axioms ts_boostCurvature

def ts_restFactor (v_e : R) (v_p : R) : R := ((v_e + v_p) * (v_e - v_p))

theorem ts_orderedRest (v_e : R) (v_p : R) :
    (ts_restFactor v_e v_p) = ((((v_e * v_e) - (v_p * v_p)) + (v_p * v_e)) - (v_e * v_p)) := by
  try simp only [ts_restFactor]
  all_goals grind

#print axioms ts_orderedRest

def ts_probeSum (v_f : R) (v_t : R) : R := (v_f + (v_t * v_f))

theorem ts_probeContrast (v_f : R) (v_t : R) :
    ((ts_probeSum v_f v_t) - (ts_probeSum v_f ((0 : R) - v_t))) = ((v_t * v_f) + (v_t * v_f)) := by
  try simp only [ts_probeSum]
  all_goals grind

#print axioms ts_probeContrast

theorem ts_probeBaseline (v_f : R) (v_t : R) :
    ((ts_probeSum v_f v_t) + (ts_probeSum v_f ((0 : R) - v_t))) = (v_f + v_f) := by
  try simp only [ts_probeSum]
  all_goals grind

#print axioms ts_probeBaseline

def ts_plusRead (v_a : R) (v_b : R) : R := (v_a + v_b)

def ts_minusRead (v_a : R) (v_b : R) : R := (v_a - v_b)

theorem ts_recoverPair (v_a : R) (v_b : R) (v_c : R) (v_d : R) :
    (((ts_plusRead v_a v_b) + (ts_minusRead v_a v_b)) * ((ts_plusRead v_c v_d) + (ts_minusRead v_c v_d))) = ((((v_a * v_c) + (v_a * v_c)) + (v_a * v_c)) + (v_a * v_c)) := by
  try simp only [ts_plusRead, ts_minusRead]
  all_goals grind

#print axioms ts_recoverPair

theorem ts_scaleBudget (v_x : R) (v_k : R) (v_s : R) :
    ((v_x * v_s) * (v_s * v_k)) = ((v_x * (v_s * v_s)) * v_k) := by
  all_goals grind

#print axioms ts_scaleBudget

def ts_openSupport (v_u : R) (v_x : R) : R := ((v_u - v_x) * (v_u - v_x))

theorem ts_writableBalance (v_u : R) (v_x : R) :
    ((ts_openSupport v_u v_x) - (v_u * v_x)) = (((((v_u * v_u) - (v_u * v_x)) - (v_x * v_u)) - (v_u * v_x)) + (v_x * v_x)) := by
  try simp only [ts_openSupport]
  all_goals grind

#print axioms ts_writableBalance

theorem ts_ratioClear (v_u : R) (v_x : R) :
    ((v_u - v_x) * (v_u + v_x)) = ((((v_u * v_u) + (v_u * v_x)) - (v_x * v_u)) - (v_x * v_x)) := by
  all_goals grind

#print axioms ts_ratioClear

theorem ts_frameStep (v_r : R) (v_u : R) :
    (((v_r + v_u) * (v_r + v_u)) - (v_r * v_r)) = (((v_r * v_u) + (v_u * v_r)) + (v_u * v_u)) := by
  all_goals grind

#print axioms ts_frameStep

theorem ts_carrierGap (v_x : R) (v_y : R) :
    (((v_x + v_y) * (v_x + v_y)) - ((v_x - v_y) * (v_x - v_y))) = ((((v_x * v_y) + (v_x * v_y)) + (v_y * v_x)) + (v_y * v_x)) := by
  all_goals grind

#print axioms ts_carrierGap

theorem ts_pointerCross (v_m : R) (v_n : R) (v_p : R) (v_q : R) :
    ((((v_m + v_p) * (v_n + v_q)) - (v_m * v_n)) - (v_p * v_q)) = ((v_m * v_q) + (v_p * v_n)) := by
  all_goals grind

#print axioms ts_pointerCross

def ts_threeReads (v_a : R) (v_v : R) : R := ((v_v + (v_a * v_v)) + ((v_a * v_a) * v_v))

theorem ts_missingResidual (v_a : R) (v_v : R) :
    ((ts_threeReads v_a v_v) - (v_a * (ts_threeReads v_a v_v))) = (v_v - (((v_a * v_a) * v_a) * v_v)) := by
  try simp only [ts_threeReads]
  all_goals grind

#print axioms ts_missingResidual

theorem ts_hubSquare (v_t : R) (v_s : R) :
    ((v_t - v_s) * (v_t - v_s)) = ((((v_t * v_t) - (v_t * v_s)) - (v_s * v_t)) + (v_s * v_s)) := by
  all_goals grind

#print axioms ts_hubSquare

def ts_withoutEdge (v_total : R) (v_x : R) : R := (v_total - v_x)

theorem ts_contrastFlip (v_total : R) (v_x : R) (v_y : R) :
    ((ts_withoutEdge v_total v_x) - (ts_withoutEdge v_total v_y)) = (v_y - v_x) := by
  try simp only [ts_withoutEdge]
  all_goals grind

#print axioms ts_contrastFlip

theorem ts_reuseResidual (v_j : R) (v_u : R) :
    (v_j * (v_u - v_j)) = ((v_j * v_u) - (v_j * v_j)) := by
  all_goals grind

#print axioms ts_reuseResidual

theorem ts_splitArc (v_a : R) (v_b : R) (v_t : R) :
    ((v_a + v_b) * (v_t - (v_a + v_b))) = ((((v_a * (v_t - v_a)) + (v_b * (v_t - v_b))) - (v_a * v_b)) - (v_b * v_a)) := by
  all_goals grind

#print axioms ts_splitArc

end TensorScript.Equations
