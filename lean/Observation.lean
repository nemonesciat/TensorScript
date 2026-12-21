import Std
namespace TensorScript.Observation
open Lean.Grind

-- The following arguments work for arbitrary additive response groups.
variable {G : Type} [IntModule G]

def pairRead (x y z : G) := (x+y, x+z, y+z)
def mixedRead (x y z : G) := (x+y, x+z, x+y+z)

def decode (p : G × G × G) :=
  (p.1 + p.2.1 - p.2.2, p.2.2 - p.2.1, p.2.2 - p.1)

theorem recover (x y z : G) : decode (mixedRead x y z) = (x,y,z) := by
  simp [decode, mixedRead]
  all_goals grind

theorem pairKernel (x y z : G) :
    pairRead x y z = (0,0,0) ↔ x = y ∧ y = z ∧ x + x = 0 := by
  simp [pairRead]
  grind

theorem pairAmbiguity (x y z a b c : G) :
    pairRead x y z = pairRead a b c ↔
    ∃ t : G, t+t = 0 ∧ x = a+t ∧ y = b+t ∧ z = c+t := by
  simp only [pairRead, Prod.mk.injEq]
  constructor
  · intro h
    exact ⟨x-a, by grind⟩
  · rintro ⟨t, ht, hx, hy, hz⟩
    have shift (u v : G) : (u+t)+(v+t) = u+v := by
      calc
        _ = (u+v)+(t+t) := by grind
        _ = _ := by rw [ht]; grind
    rw [hx, hy, hz, shift, shift, shift]
    exact ⟨rfl,rfl,rfl⟩

-- Three perturbations plus a known baseline yield three differences.
-- With no baseline, four raw observations suffice even with additive offset.
theorem unknownOffset (o x y z : G) :
    decode ((o+(x+y))-o, (o+(x+z))-o, (o+(x+y+z))-o) = (x,y,z) := by
  simp [decode]
  all_goals grind

#print axioms recover
#print axioms pairAmbiguity
end TensorScript.Observation

-- The two-bit encoding of aE11 + bE12 in M₂(F₂).
namespace TensorScript.Witness
abbrev M := Bool × Bool
def add (x y : M) : M := (xor x.1 y.1, xor x.2 y.2)
def mul (x y : M) : M := (x.1 && y.1, x.1 && y.2)
def d (a x : M) := add (mul a x) (mul x a)
def comm (a b x : M) := add (d a (d b x)) (d b (d a x))

theorem derivation (a x y : M) :
    d a (add x y) = add (d a x) (d a y) ∧
    d a (mul x y) = add (mul (d a x) y) (mul x (d a y)) := by
  rcases a with ⟨a,b⟩
  rcases x with ⟨c,e⟩
  rcases y with ⟨f,g⟩
  cases a <;> cases b <;> cases c <;> cases e <;> cases f <;> cases g <;> decide

def P : M := (true,false)
def Q : M := (false,true)
def O : M := (false,false)
def generators : Bool → Bool → Bool → M × M × M
  | false,false,false => (O,O,O)
  | true,false,false => (O,Q,P)
  | false,true,false => (Q,O,P)
  | true,true,false => (Q,Q,P)
  | false,false,true => (Q,P,O)
  | true,false,true => (Q,P,Q)
  | false,true,true => (Q,P,P)
  | true,true,true => (Q,P,add P Q)

theorem realize (u v w : Bool) (x : M) :
    let (a,b,c) := generators u v w
    (comm b c x, comm c a x, comm a b x) =
    (if u then d Q x else O, if v then d Q x else O, if w then d Q x else O) := by
  rcases x with ⟨s,t⟩
  cases u <;> cases v <;> cases w <;> cases s <;> cases t <;> decide

theorem visible : d Q P = Q ∧ Q ≠ O := by decide
#print axioms realize
end TensorScript.Witness
