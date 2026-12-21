-- Dimension-free consequences of the coordinate witnesses in linear-certificate.
-- No field or dimension axioms are needed once these identities hold.
namespace TensorScriptSplit

variable {V W U K : Type}

structure Split (A : V → W) (U K : Type) where
  coords : V → U × K
  build : U × K → V
  image : U → W
  read : W → U
  readImage : ∀ u, read (image u) = u
  buildCoords : ∀ x, build (coords x) = x
  coordsBuild : ∀ p, coords (build p) = p
  factor : ∀ x, A x = image (coords x).1

variable {A : V → W} (s : Split A U K)

theorem sameFiber (x y : V) :
    A x = A y ↔ (s.coords x).1 = (s.coords y).1 := by
  rw [s.factor x, s.factor y]
  constructor
  · intro h
    have e := congrArg s.read h
    rwa [s.readImage, s.readImage] at e
  · exact congrArg s.image

theorem solve (b : W) (x : V) :
    A x = b ↔ s.image (s.read b) = b ∧ ∃ k : K, x = s.build (s.read b, k) := by
  constructor
  · intro h
    have e : s.read b = (s.coords x).1 := by rw [← h, s.factor x, s.readImage]
    rw [e]
    exact ⟨(s.factor x).symm.trans h, (s.coords x).2, (s.buildCoords x).symm⟩
  · rintro ⟨hb, k, rfl⟩
    rw [s.factor, s.coordsBuild]
    exact hb

theorem kernel (zeroU : U) (zeroW : W) (hz : s.image zeroU = zeroW) (x : V) :
    A x = zeroW ↔ ∃ k : K, x = s.build (zeroU, k) := by
  rw [solve s, ← hz, s.readImage]
  exact and_iff_right rfl

theorem uniqueParameter (u : U) (k l : K) (h : s.build (u, k) = s.build (u, l)) :
    k = l := by
  have e := congrArg s.coords h
  rw [s.coordsBuild, s.coordsBuild] at e
  exact congrArg Prod.snd e

end TensorScriptSplit
