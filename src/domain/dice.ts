import { formatSatang } from './money'

export type Rng = () => number

export type RolledTarget = {
  satang: number
  display: string
}

const SATANG_ENDINGS = [25, 50, 75] as const

export function rollTarget(rng: Rng = Math.random): RolledTarget {
  const baht = Math.floor(rng() * 1000)
  const hasSatang = rng() < 0.1
  const extra = hasSatang
    ? SATANG_ENDINGS[Math.floor(rng() * SATANG_ENDINGS.length)]
    : 0
  const satang = baht * 100 + extra
  return { satang, display: formatSatang(satang) }
}
