import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App trays', () => {
  it('lets the player type a target and move money both ways', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByText('ยอดที่ต้องทอน')).toBeInTheDocument()
    expect(screen.getByText('คลังเงิน')).toBeInTheDocument()
    expect(screen.getByText('ถาดทอน')).toBeInTheDocument()

    await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '20')
    await user.tab()

    await user.click(screen.getByRole('button', { name: 'หยิบ 20' }))
    expect(screen.getByText('ทอนแล้ว 20.00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'คืน 20' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'คืน 20' }))
    expect(screen.getByText('ทอนแล้ว 0.00')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'คืน 20' })).not.toBeInTheDocument()
  })

  it('rolls a new target from the dice button', async () => {
    const user = userEvent.setup()
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.042).mockReturnValueOnce(0.9)
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'สุ่มยอด' }))
    expect(screen.getByLabelText('ยอดที่ต้องทอน')).toHaveValue('42.00')
    vi.restoreAllMocks()
  })
})

describe('App round result', () => {
  it('shows the difference, then success actions', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '20')
    await user.tab()
    await user.click(screen.getByRole('button', { name: 'ยืนยัน' }))
    expect(screen.getByText('ยังขาด 20.00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'หยิบ 20' }))
    expect(screen.queryByText('ยังขาด 20.00')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'ยืนยัน' }))
    expect(screen.getByText('ทอนถูกต้อง')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'หยิบ 20' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'พัก' }))
    expect(screen.getByText('ทอนแล้ว 20.00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'หยิบ 20' })).toBeDisabled()
  })

  it('clears only picked money', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '20')
    await user.tab()
    await user.click(screen.getByRole('button', { name: 'หยิบ 20' }))
    await user.click(screen.getByRole('button', { name: 'ล้าง' }))

    expect(screen.getByLabelText('ยอดที่ต้องทอน')).toHaveValue('20.00')
    expect(screen.getByText('ทอนแล้ว 0.00')).toBeInTheDocument()
  })

  it('rolls the next target after success', async () => {
    const user = userEvent.setup()
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.1).mockReturnValueOnce(0.9)
    render(<App />)

    await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '1')
    await user.tab()
    await user.click(screen.getByRole('button', { name: 'หยิบ 1' }))
    await user.click(screen.getByRole('button', { name: 'ยืนยัน' }))
    await user.click(screen.getByRole('button', { name: 'สุ่มต่อ' }))

    expect(screen.getByLabelText('ยอดที่ต้องทอน')).toHaveValue('100.00')
    expect(screen.getByText('ทอนแล้ว 0.00')).toBeInTheDocument()
    vi.restoreAllMocks()
  })
})

it('keeps counts correct if dice is pressed during a fly animation', async () => {
  const user = userEvent.setup()
  vi.spyOn(Math, 'random').mockReturnValue(0.2)
  render(<App />)

  await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '20')
  await user.tab()
  await user.click(screen.getByRole('button', { name: 'หยิบ 20' }))
  await user.click(screen.getByRole('button', { name: 'สุ่มยอด' }))

  expect(screen.getByText('ทอนแล้ว 0.00')).toBeInTheDocument()
  expect(screen.getByLabelText('ยอดที่ต้องทอน')).toHaveValue('200.00')
  vi.restoreAllMocks()
})
