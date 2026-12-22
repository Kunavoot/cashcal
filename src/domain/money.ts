export const DENOMINATIONS_SATANG = [
  50000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 25,
] as const

export type DenominationSatang = (typeof DENOMINATIONS_SATANG)[number]

export function bahtToSatang(baht: number): number {
  return Math.round(baht * 100)
}

export function satangToBaht(satang: number): number {
  return satang / 100
}

export function formatSatang(satang: number): string {
  return satangToBaht(satang).toFixed(2)
}

export function formatDenomination(denomSatang: DenominationSatang): string {
  if (denomSatang < 100) {
    return satangToBaht(denomSatang).toFixed(2)
  }
  return String(satangToBaht(denomSatang))
}

export function denominationGroup(
  denomSatang: DenominationSatang,
): 'note' | 'coin' | 'satang' {
  if (denomSatang >= 2000) return 'note'
  if (denomSatang >= 100) return 'coin'
  return 'satang'
}
