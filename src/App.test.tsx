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
