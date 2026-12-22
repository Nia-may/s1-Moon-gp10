
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { doc, getDoc } from 'firebase/firestore'

import { db } from '../../firebase.js'
import { useCart } from '../../hooks/useCart.js'

export default function ReorderButton({ order }) {
  const { addToCart, changeQty } = useCart()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleReorder() {
    if (loading) return

    setLoading(true)
    setError('')

    try {
      const items = await Promise.all(
        order.items.map(async (oldItem) => {
          const ref = doc(
            db,
            'vendors',
            order.vendorId,
            'menu',
            oldItem.itemId
          )

          const snapshot = await getDoc(ref)

          if (!snapshot.exists()) {
            throw new Error(`${oldItem.name} is unavailable.`)
          }

          const data = snapshot.data()
          const quantity = Number(oldItem.qty)

          if (
            !data.name ||
            !Number.isFinite(Number(data.price)) ||
            Number(data.price) < 0 ||
            !Number.isInteger(quantity) ||
            quantity < 1
          ) {
            throw new Error('Invalid item information.')
          }

          return {
            item: {
              ...data,
              id: oldItem.itemId,
              vendorId: order.vendorId,
              vendorName: order.vendorName,
              price: Number(data.price),
            },
            quantity,
          }
        })
      )

      items.forEach(({ item, quantity }) => {
        addToCart(item)

        if (quantity > 1) {
          changeQty(item.id, quantity - 1)
        }
      })

      navigate('/cart')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        className="oku-reorder-btn"
        onClick={handleReorder}
        disabled={loading}
        type="button"
      >
        {loading ? 'Preparing Order...' : 'REORDER'}
      </button>

      {error && <p role="alert">{error}</p>}
    </div>
  )
}
