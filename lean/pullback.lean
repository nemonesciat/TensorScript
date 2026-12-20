-- Coordinates are numbered from zero. All sums are finite.
namespace TensorScript

def total (xs : List Nat) (f : Nat → Int) : Int := (xs.map f).sum

theorem total_add (xs : List Nat) (f g : Nat → Int) :
    total xs (fun i => f i + g i) = total xs f + total xs g := by
  induction xs with
  | nil => simp [total]
  | cons a xs ih =>
    simp only [total, List.map_cons, List.sum_cons] at *
    omega

theorem total_right (xs : List Nat) (f : Nat → Int) (b : Int) :
    total xs f * b = total xs (fun i => f i * b) := by
  induction xs with
  | nil => simp [total]
  | cons a xs ih =>
    simp only [total, List.map_cons, List.sum_cons, Int.add_mul] at *
    rw [ih]

theorem swap (xs ys : List Nat) (f : Nat → Nat → Int) :
    total xs (fun i => total ys (f i)) =
    total ys (fun j => total xs (fun i => f i j)) := by
  induction xs with
  | nil =>
    suffices total ys (fun _ => 0) = 0 by simpa [total] using this.symm
    induction ys <;> simp_all [total]
  | cons a xs ih =>
    change total ys (f a) + total xs (fun i => total ys (f i)) =
      total ys (fun j => f a j + total xs (fun i => f i j))
    rw [total_add ys (f a) (fun j => total xs (fun i => f i j)), ih]

-- Evaluation commutes with pullback for any integer matrix and finite axes.
theorem pull_pair (rows cols : List Nat) (A : Nat → Nat → Int) (x f : Nat → Int) :
    total rows (fun i => f i * total cols (fun j => A i j * x j)) =
    total cols (fun j => total rows (fun i => f i * A i j) * x j) := by
  calc
    _ = total rows (fun i => total cols (fun j => f i * A i j * x j)) := by
      apply congrArg (total rows)
      funext i
      rw [Int.mul_comm, total_right]
      apply congrArg (total cols)
      funext j
      rw [Int.mul_comm, Int.mul_assoc]
    _ = _ := by
      rw [swap rows cols (fun i j => f i * A i j * x j)]
      simp only [total_right]


inductive Axis | unit | v0 | v1
def dim : Axis → Nat
  | .unit => 1
  | .v0 => 2
  | .v1 => 3

structure Block (r c : Axis) where
  entries : Vector Int (dim r * dim c)
  deriving DecidableEq

def entry {r c : Axis} (A : Block r c) (i j : Nat) : Int :=
  A.entries.toArray[i * dim c + j]?.getD 0

def tabulate (r c : Axis) (f : Nat → Nat → Int) : Block r c :=
  ⟨Vector.ofFn fun k => f (k.val / dim c) (k.val % dim c)⟩

def multiply {r s c : Axis} (A : Block r s) (B : Block s c) : Block r c :=
  tabulate r c fun i j => total (List.range (dim s)) fun k => entry A i k * entry B k j

def combine {r c : Axis} (op : Int → Int → Int) (A B : Block r c) : Block r c :=
  tabulate r c fun i j => op (entry A i j) (entry B i j)

def tr {s : Axis} (A : Block s s) : Block .unit .unit :=
  tabulate .unit .unit fun _ _ => total (List.range (dim s)) fun i => entry A i i

-- Source line 4
def n0 : Block .v1 .v0 := ⟨#v[1, 2, 0, 1, -1, 3]⟩
-- Source line 5
def n1 : Block .v0 .unit := ⟨#v[2, 1]⟩
-- Source line 6
def n2 : Block .unit .v1 := ⟨#v[3, -2, 1]⟩
-- Source line 7
def n3 : Block .v1 .unit := multiply n0 n1
-- Source line 8
def n4 : Block .unit .v0 := multiply n2 n0
-- Source line 9
def n5 : Block .unit .unit := multiply n2 n3
-- Source line 10
def n6 : Block .unit .unit := multiply n4 n1

-- Assertion on source line 11
theorem claim1 : n5 = n6 := by decide +kernel

end TensorScript
