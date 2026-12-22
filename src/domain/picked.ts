import {
  DENOMINATIONS_SATANG,
  type DenominationSatang,
} from './money'

export type Picked = Record<DenominationSatang, number>

export function isDenominationSatang(
  value: number,
): value is DenominationSatang {
  return (DENOMINATIONS_SATANG as readonly number[]).includes(value)
}

export function emptyPicked(): Picked {
  return {
    50000: 0,
    10000: 0,
    5000: 0,
    2000: 0,
    1000: 0,
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    25: 0,
  }
}

export function addPiece(
  picked: Picked,
  denomSatang: DenominationSatang,
): Picked {
  return { ...picked, [denomSatang]: picked[denomSatang] + 1 }
}

export function removePiece(
  picked: Picked,
  denomSatang: DenominationSatang,
): Picked {
  return {
    ...picked,
    [denomSatang]: Math.max(0, picked[denomSatang] - 1),
  }
}

export function pickedTotal(picked: Picked): number {
  return DENOMINATIONS_SATANG.reduce(
    (sum, denom) => sum + denom * picked[denom],
    0,
  )
}

export function pickedCount(picked: Picked): number {
  return DENOMINATIONS_SATANG.reduce((sum, denom) => sum + picked[denom], 0)
}
