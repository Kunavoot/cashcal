import { bahtToSatang, formatSatang } from './money'

export const TARGET_ERROR =
  'ใส่ยอดได้ 0.00–999.75 และทศนิยมได้แค่ .00 .25 .50 .75'

export type ParsedTarget =
  | { status: 'empty' }
  | { status: 'invalid'; error: typeof TARGET_ERROR }
  | { status: 'valid'; satang: number; display: string }

const TARGET_PATTERN = /^(?:0|[1-9]\d{0,2})(?:\.\d{1,2})?$/

export function parseTarget(input: string): ParsedTarget {
  const trimmed = input.trim()
  if (trimmed === '') return { status: 'empty' }
  if (!TARGET_PATTERN.test(trimmed)) {
    return { status: 'invalid', error: TARGET_ERROR }
  }

  const satang = bahtToSatang(Number(trimmed))
  const remainder = satang % 25
  if (satang < 0 || satang > 99975 || remainder !== 0) {
    return { status: 'invalid', error: TARGET_ERROR }
  }

  return { status: 'valid', satang, display: formatSatang(satang) }
}
