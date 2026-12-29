import { formatStars } from '../features/rateReview/ratingUtils.js'
import { memo } from 'react'

function MenuItemCard({ item, onAdd, averageRating, reviewCount, onViewReviews }) {
  return (
    <div className="card">
      <div className="thumb">{item.name.charAt(0)}</div>
      <div>
        <h3>{item.name}</h3>
        <p className="muted">{item.description}</p>
        <p className="price">RM {Number(item.price).toFixed(2)}</p>

        {/* Clickable reviews button */}
        {reviewCount > 0 && (
          <button
            type="button"
            onClick={() => onViewReviews?.(item)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: '#555',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '0.85rem',
              textAlign: 'left',
              marginBottom: '0.5rem',
              display: 'block'
            }}
          >
            {formatStars(averageRating)} ({averageRating} · {reviewCount} reviews)
          </button>
        )}

        <button className="btn" onClick={() => onAdd(item)}>Add to cart</button>
      </div>
    </div>
  )
}

export default memo(MenuItemCard)