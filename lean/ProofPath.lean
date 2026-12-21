-- A finite certificate independent of the CLI. A = false, B = true.
import Std
namespace ProofPath

abbrev Matrix := Bool → Bool → Int
def left (t : Matrix) : Matrix := fun i j => (if i then 1 else 2) * t i j
def right (t : Matrix) : Matrix := fun i j => t i j * (if j then 2 else 1)
theorem commute (t : Matrix) : left (right t) = right (left t) := by
  funext i j
  exact (Int.mul_assoc _ _ _).symm

abbrev Word := List Bool
def parse (s : String) : Word := s.toList.map (· == 'B')
def start := parse "AABABB"
def finish := parse "BBABAA"

def neighbors : Word → List Word
  | a :: b :: xs =>
    (if a == b then [] else [b :: a :: xs]) ++ (neighbors (b :: xs)).map (a :: ·)
  | _ => []

def cost (w : Word) : Nat :=
  ((List.range (w.length - 1)).filter fun i =>
    let u := w.take (i+1)
    2 ^ u.count false % 5 == 2 ^ u.count true % 5).length

-- An explicit set closed under allowed outgoing steps suffices for exclusion.
def safe := ["AABABB","AAABBB","AABBAB","AABBBA","ABAABB","BAAABB"].map parse
def closed : Bool := safe.all fun x => (neighbors x).all fun y =>
  decide (cost y ≤ 1) == false || safe.contains y

def inv : Word → Nat
  | [] => 0
  | a :: xs => (if a then xs.count false else 0) + inv xs

theorem stepBound (w v : Word) (h : v ∈ neighbors w) : inv v ≤ inv w + 1 ∧ v.count false = w.count false := by
  induction w generalizing v with
  | nil => simp [neighbors] at h
  | cons a xs ih =>
    cases xs with
    | nil => simp [neighbors] at h
    | cons b xs =>
      rw [neighbors, List.mem_append] at h
      rcases h with h | h
      · split at h
        · simp at h
        · simp only [List.mem_singleton] at h
          subst v
          cases a <;> cases b <;> simp [inv] <;> omega
      · obtain ⟨u,hu,rfl⟩ := List.mem_map.mp h
        obtain ⟨h1,h2⟩ := ih u hu
        simp only [inv, List.count_cons] at h1 h2 ⊢
        rw [h2]
        omega

inductive Walk (budget : Nat) : Word → Nat → Prop where
  | initial (h : cost start ≤ budget) : Walk budget start 0
  | step {x y n} : Walk budget x n → y ∈ neighbors x → cost y ≤ budget → Walk budget y (n+1)

theorem minimum {b n} (h : Walk b finish n) : 2 ≤ b ∧ 7 ≤ n := by
  have bound : ∀ {w k}, Walk b w k → (b ≤ 1 → w ∈ safe) ∧ inv w ≤ inv start + k := by
    intro w k walk
    induction walk with
    | initial => exact ⟨fun _ => by decide, by simp⟩
    | @step x y j _ hy cy ih =>
      refine ⟨fun small => ?_, by have := (stepBound x y hy).1; omega⟩
      have hc : closed = true := by decide
      have edge := List.all_eq_true.mp (List.all_eq_true.mp hc x (ih.1 small)) y hy
      have le : cost y ≤ 1 := by omega
      simpa [le] using edge
  obtain ⟨hs,hi⟩ := bound h
  have he : finish ∉ safe := by decide
  have i : inv start = 1 := by decide
  have j : inv finish = 8 := by decide
  have large : ¬ b ≤ 1 := fun small => he (hs small)
  omega

theorem attained : Walk 2 finish 7 := by
  apply Walk.step (x := parse "BBAABA") _ (by decide) (by decide)
  apply Walk.step (x := parse "BBAAAB") _ (by decide) (by decide)
  apply Walk.step (x := parse "BABAAB") _ (by decide) (by decide)
  apply Walk.step (x := parse "BAABAB") _ (by decide) (by decide)
  apply Walk.step (x := parse "BAAABB") _ (by decide) (by decide)
  apply Walk.step (x := parse "ABAABB") _ (by decide) (by decide)
  exact Walk.step (.initial (by decide)) (by decide) (by decide)
end ProofPath
