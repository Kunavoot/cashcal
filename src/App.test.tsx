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
    expect(screen.getByRole('button', { name: 'คืน 20' })).toBeInTheDocument()
    expect(screen.queryByText(/ทอนแล้ว/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'คืน 20' }))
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
    expect(screen.getByRole('button', { name: 'คืน 20' })).toBeInTheDocument()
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
    expect(screen.queryByRole('button', { name: 'คืน 20' })).not.toBeInTheDocument()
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
    expect(screen.queryByRole('button', { name: 'คืน 1' })).not.toBeInTheDocument()
    vi.restoreAllMocks()
  })
})

it('flies each picked piece with its own denomination look and motion', async () => {
  const user = userEvent.setup()
  const { container } = render(<App />)

  await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '20')
  await user.tab()

  await user.click(screen.getByRole('button', { name: 'หยิบ 500' }))
  await user.click(screen.getByRole('button', { name: 'หยิบ 10' }))
  await user.click(screen.getByRole('button', { name: 'หยิบ 0.25' }))

  const flights = [...container.querySelectorAll('.fly-piece')]
  expect(flights.map((flight) => flight.className)).toEqual([
    'fly-piece fly-piece--note fly-piece--forward',
    'fly-piece fly-piece--coin fly-piece--forward',
    'fly-piece fly-piece--satang fly-piece--forward',
  ])
  expect(
    flights.map((flight) => flight.querySelector('.money-face')?.className),
  ).toEqual([
    'money-face money-face--note money-face--50000',
    'money-face money-face--coin money-face--1000',
    'money-face money-face--satang money-face--25',
  ])
})

it('switches between light and dark mode and remembers the choice', async () => {
  const user = userEvent.setup()
  window.localStorage.setItem('cashcal.theme', 'light')
  document.documentElement.dataset.theme = 'light'
  const { unmount } = render(<App />)

  expect(screen.getByRole('button', { name: 'โหมดสว่าง' })).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name: 'โหมดมืด' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(window.localStorage.getItem('cashcal.theme')).toBe('dark')
  unmount()

  render(<App />)
  expect(screen.getByRole('button', { name: 'โหมดมืด' })).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name: 'โหมดสว่าง' }))
  expect(document.documentElement.dataset.theme).toBe('light')
})

it('keeps the score after the page is reloaded', async () => {
  const user = userEvent.setup()
  const { unmount } = render(<App />)

  await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '20')
  await user.tab()
  await user.click(screen.getByRole('button', { name: 'หยิบ 20' }))
  await user.click(screen.getByRole('button', { name: 'ยืนยัน' }))
  expect(window.localStorage.getItem('cashcal.score')).toBe('1')
  unmount()

  render(<App />)
  expect(screen.getByText('คะแนน').textContent).toBe('คะแนน 1')

  await user.click(screen.getByRole('button', { name: 'รีเซ็ตคะแนน' }))
  expect(screen.getByText('คะแนน').textContent).toBe('คะแนน 0')
  expect(window.localStorage.getItem('cashcal.score')).toBe('0')
})

it('keeps counts correct if dice is pressed during a fly animation', async () => {
  const user = userEvent.setup()
  vi.spyOn(Math, 'random').mockReturnValue(0.2)
  render(<App />)

  await user.type(screen.getByLabelText('ยอดที่ต้องทอน'), '20')
  await user.tab()
  await user.click(screen.getByRole('button', { name: 'หยิบ 20' }))
  await user.click(screen.getByRole('button', { name: 'สุ่มยอด' }))

  expect(screen.queryByRole('button', { name: 'คืน 20' })).not.toBeInTheDocument()
  expect(screen.getByLabelText('ยอดที่ต้องทอน')).toHaveValue('200.00')
  vi.restoreAllMocks()
})
