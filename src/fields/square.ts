export function square(point: number[]) {
  if (point.length !== 2 || point.some((x) => !Number.isFinite(x) || Math.abs(x) > 1))
    throw Error('Stay inside the square [−1,1]².')
}
