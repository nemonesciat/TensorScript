import { literal, type Program } from './language/types.ts'

// Lean tracks distinct axes even when their dimensions agree. The unit axis
// fills the empty slot of a row, a column or a scalar.
const sums = `-- Coordinates are numbered from zero. All sums are finite.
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

`
const blocks = `structure Block (r c : Axis) where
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
  tabulate .unit .unit fun _ _ => total (List.range (dim s)) fun i => entry A i i`

export function emitNamed(p: Program & { format: 'tensorscript/2' | 'tensorscript/3' }): string {
  const axes = new Map(p.spaces.map((s, i) => [s.name, 'v' + i]))
  const tag = (slot: string | null) => (slot === null ? '.unit' : '.' + axes.get(slot)!)
  const out = [
    sums,
    'inductive Axis | unit | ' + [...axes.values()].join(' | '),
    'def dim : Axis → Nat',
    '  | .unit => 1',
  ]
  for (const s of p.spaces) out.push('  | ' + tag(s.name) + ' => ' + s.dimension)
  out.push('', blocks, '')
  if (p.nodes.some((n) => n.op === 'asRow' || n.op === 'asColumn'))
    out.push(
      'def flipBlock {r c : Axis} (A : Block r c) : Block c r :=',
      '  tabulate c r fun i j => entry A j i',
      '',
    )
  const refs = new Map<string, string>()
  const ref = (s: string) => refs.get(s)!
  for (const [i, n] of p.nodes.entries()) {
    const { upper, lower } = n.slots!
    const name = 'n' + i
    let term: string
    if (n.op === 'asRow' || n.op === 'asColumn') term = 'flipBlock ' + ref(n.args[0])
    else if (n.op === 'copy') term = ref(n.args[0])
    else if (literal(n.op)) term = '⟨#v[' + n.args.join(', ') + ']⟩'
    else {
      const op =
        n.op === 'trace'
          ? 'tr'
          : n.op === 'add'
            ? 'combine (· + ·)'
            : n.op === 'sub'
              ? 'combine (· - ·)'
              : 'multiply'
      term = op + ' ' + n.args.map(ref).join(' ')
    }
    refs.set(n.name, name)
    out.push(
      '-- Source line ' +
        n.line +
        (n.origin ? ' · ' + n.origin.id + ' line ' + n.origin.step : '') +
        (n.stack?.map((f) => ' via ' + f.fn + ' at ' + f.line).join('') ?? ''),
      'def ' + name + ' : Block ' + tag(upper) + ' ' + tag(lower) + ' := ' + term,
    )
  }
  for (const [i, c] of p.checks.entries())
    out.push(
      '',
      '-- Assertion on source line ' + c.line,
      'theorem claim' +
        (i + 1) +
        ' : ' +
        ref(c.left) +
        ' = ' +
        ref(c.right) +
        ' := by decide +kernel',
    )
  return out.concat('', 'end TensorScript', '').join('\n')
}
