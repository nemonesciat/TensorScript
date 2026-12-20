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


inductive Axis | unit | v0
def dim : Axis → Nat
  | .unit => 1
  | .v0 => 2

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

-- Source line 14
def n0 : Block .v0 .v0 := ⟨#v[1, 2, 0, 1]⟩
-- Source line 15
def n1 : Block .v0 .v0 := ⟨#v[0, -1, 1, 0]⟩
-- Source line 16
def n2 : Block .v0 .v0 := ⟨#v[2, 0, 1, 3]⟩
-- Source line 3 via cycle at 17 via bracket at 9
def n3 : Block .v0 .v0 := multiply n1 n2
-- Source line 4 via cycle at 17 via bracket at 9
def n4 : Block .v0 .v0 := multiply n2 n1
-- Source line 5 via cycle at 17 via bracket at 9
def n5 : Block .v0 .v0 := combine (· - ·) n3 n4
-- Source line 3 via cycle at 17 via bracket at 10
def n6 : Block .v0 .v0 := multiply n0 n5
-- Source line 4 via cycle at 17 via bracket at 10
def n7 : Block .v0 .v0 := multiply n5 n0
-- Source line 5 via cycle at 17 via bracket at 10
def n8 : Block .v0 .v0 := combine (· - ·) n6 n7
-- Source line 3 via cycle at 18 via bracket at 9
def n9 : Block .v0 .v0 := multiply n2 n0
-- Source line 4 via cycle at 18 via bracket at 9
def n10 : Block .v0 .v0 := multiply n0 n2
-- Source line 5 via cycle at 18 via bracket at 9
def n11 : Block .v0 .v0 := combine (· - ·) n9 n10
-- Source line 3 via cycle at 18 via bracket at 10
def n12 : Block .v0 .v0 := multiply n1 n11
-- Source line 4 via cycle at 18 via bracket at 10
def n13 : Block .v0 .v0 := multiply n11 n1
-- Source line 5 via cycle at 18 via bracket at 10
def n14 : Block .v0 .v0 := combine (· - ·) n12 n13
-- Source line 3 via cycle at 19 via bracket at 9
def n15 : Block .v0 .v0 := multiply n0 n1
-- Source line 4 via cycle at 19 via bracket at 9
def n16 : Block .v0 .v0 := multiply n1 n0
-- Source line 5 via cycle at 19 via bracket at 9
def n17 : Block .v0 .v0 := combine (· - ·) n15 n16
-- Source line 3 via cycle at 19 via bracket at 10
def n18 : Block .v0 .v0 := multiply n2 n17
-- Source line 4 via cycle at 19 via bracket at 10
def n19 : Block .v0 .v0 := multiply n17 n2
-- Source line 5 via cycle at 19 via bracket at 10
def n20 : Block .v0 .v0 := combine (· - ·) n18 n19
-- Source line 20
def n21 : Block .v0 .v0 := combine (· + ·) n8 n14
-- Source line 21
def n22 : Block .v0 .v0 := combine (· + ·) n21 n20
-- Source line 22
def n23 : Block .v0 .v0 := ⟨#v[0, 0, 0, 0]⟩

-- Assertion on source line 23
theorem claim1 : n22 = n23 := by decide +kernel

end TensorScript
