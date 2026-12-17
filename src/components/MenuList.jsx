import { useState, useEffect } from 'react'
import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'
import { subscribeToReviews } from '../services/vendors.js'
import { calculateAverageRating } from '../features/rateReview/ratingUtils.js'

// MenuList gets addToCart from context instead of an onAdd prop.
function MenuList({ items }) {
  const { addToCart } = useCart()
  const [ratingsMap, setRatingsMap] = useState({})

  // Fetch reviews for all items so we can show stars on each card
  useEffect(() => {
    if (!items.length) return

    const unsubscribes = items.map((item) =>
      subscribeToReviews(
        item.vendorId,
        item.id,
        (reviews) => {
          const ratings = reviews.map((r) => r.rating)
          const avg = calculateAverageRating(ratings)
          setRatingsMap((prev) => ({
            ...prev,
            [item.id]: { avg, count: reviews.length }
          }))
        },
        console.error
      )
    )

    return () => unsubscribes.forEach((unsub) => unsub())
  }, [items])

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => {
        const ratingData = ratingsMap[item.id] || { avg: 0, count: 0 }
        return (
          <MenuItemCard
            key={item.id}
            item={item}
            onAdd={addToCart}
            averageRating={ratingData.avg}
            reviewCount={ratingData.count}
          />
        )
      })}
    </div>
  )
}

export default MenuList