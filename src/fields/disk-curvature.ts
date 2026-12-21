import { geometryIR } from './ports.ts'

// An explicit conformal experiment on the reference surface. It leaves the
// input programs, chart radii and tensor restrictions unchanged.
export function diskCurvature(source: string, strength = 0.6) {
  if (!Number.isFinite(strength) || Math.abs(strength) > 2)
    throw Error('Use a finite strength between −2 and 2.')
  const geometry = geometryIR(source).geometry
  const { surface, centers, radius } = geometry
  const sphere = surface === 'sphere',
    base = sphere ? 1 : 0
  const h = sphere ? Math.PI / 2 : Math.PI
  function sample(point: number[]) {
    if (
      point.length !== 2 ||
      !point.every(Number.isFinite) ||
      Math.abs(point[0]) > Math.PI ||
      Math.abs(point[1]) > h
    )
      throw Error('Point outside the surface chart.')
    const [x, y] = point
    // Each height function on S² has Laplacian −2h. A first Fourier
    // mode on the flat square torus has Laplacian −h.
    const mean =
      centers.reduce(
        (sum, [a, b]) =>
          sum +
          (sphere
            ? Math.cos(y) * Math.cos(b) * Math.cos(x - a) + Math.sin(y) * Math.sin(b)
            : (Math.cos(x - a) + Math.cos(y - b)) / 2),
        0,
      ) / centers.length
    const f = ((strength * radius) / Math.PI) * mean
    const laplacian = -(sphere ? 2 : 1) * f
    const areaScale = Math.exp(2 * f)
    const gaussian = (base - laplacian) / areaScale
    return { point: [x, y], f, laplacian, areaScale, gaussian, scalar: 2 * gaussian }
  }
  function grid(width = 48) {
    if (!Number.isInteger(width) || width < 4 || width > 128) throw Error('Use 4 to 128 columns.')
    const rows = sphere ? Math.ceil(width / 2) : width
    const cells = Array.from({ length: rows * width }, (_, i) =>
      sample([
        Math.PI * ((2 * ((i % width) + 0.5)) / width - 1),
        h * (1 - (2 * (Math.floor(i / width) + 0.5)) / rows),
      ]),
    )
    return {
      format: 'tensorscript/disk-curvature/1',
      geometry,
      strength,
      base,
      rows,
      columns: width,
      order: 'north-to-south, west-to-east',
      cells,
    }
  }
  return { geometry, strength, base, sample, grid }
}
