import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MenuItemCard from '../components/MenuItemCard.jsx'

const item = {
  id: 'x1',
  name: 'Nasi Kaki Itik',
  description: 'Rice with roasted duck leg',
  price: 7.5,
  category: 'Rice',
  available: true
}

describe('MenuItemCard', () => {
  it('shows the name and the price with two decimals', () => {
    render(<MenuItemCard item={item} onAdd={() => {}} />)

    expect(screen.getByText('Nasi Kaki Itik')).toBeInTheDocument()
    expect(screen.getByText('RM 7.50')).toBeInTheDocument()
  })

  it('calls onAdd with the item when Add to cart is clicked', async () => {
    const onAdd = vi.fn()

    render(<MenuItemCard item={item} onAdd={onAdd} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Add to cart' })
    )

    expect(onAdd).toHaveBeenCalledWith(item)
  })

  it('displays the menu item description', () => {
    render(<MenuItemCard item={item} onAdd={() => {}} />)

    expect(screen.getByText(item.description)).toBeInTheDocument()
    })
})