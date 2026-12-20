-- Independent coordinate proof for examples/dimension.tsr.
-- Indices here start at zero. No facts about the compiler are assumed.
import Std

namespace Alternation

def sum : Nat → (Nat → Int) → Int
  | 0, _ => 0
  | n + 1, f => sum n f + f n

def delta (i j : Nat) : Int := if i = j then 1 else 0

-- Matrix entries of I - swap on the tensor square.
def entry (i j k l : Nat) : Int :=
  delta i k * delta j l - delta i l * delta j k

theorem diagonal (i j : Nat) :
    entry i j i j = if i = j then 0 else 1 := by
  by_cases h : i = j
  · subst j
    simp [entry, delta]
  · simp [entry, delta, h, Ne.symm h]

theorem row (n j : Nat) :
    sum n (fun i => entry i j i j) = (n : Int) - (if j < n then 1 else 0) := by
  induction n with
  | zero => simp [sum]
  | succ n ih =>
    rw [sum, ih, diagonal]
    split <;> split <;> split <;> omega

theorem uniform (n : Nat) (f : Nat → Int) (c : Int)
    (h : ∀ j, j < n → f j = c) : sum n f = (n : Int) * c := by
  induction n with
  | zero => simp [sum]
  | succ n ih =>
    rw [sum, ih (fun j hj => h j (by omega)), h n (by omega)]
    simp [Int.add_mul]

theorem trace_alternation (n : Nat) :
    sum n (fun j => sum n (fun i => entry i j i j)) = (n : Int) * ((n : Int) - 1) := by
  apply uniform
  intro j hj
  simp [row, hj]

end Alternation
