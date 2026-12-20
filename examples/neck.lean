-- Twice the covariant Ricci tensor at the equator of the unit product cylinder
def twiceRic : List (List Int) := [[2,0,0],[0,2,0],[0,0,0]]
def minusRate : List (List Int) := [[2,0,0],[0,2,0],[0,0,0]]
example : twiceRic = minusRate := by decide
