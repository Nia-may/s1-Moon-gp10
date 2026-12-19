import { formatStars } from '../features/rateReview/ratingUtils.js'
import {memo} from 'react'

function MenuItemCard({ item, onAdd, averageRating, reviewCount }) {
  return (
    <div className="card">
      <div className="thumb">{item.name.charAt(0)}</div>
      <div>
        <h3>{item.name}</h3>
        <p className="muted">{item.description}</p>
        <p className="price">RM {Number(item.price).toFixed(2)}</p>

        {/* This line uses reviewCount, so it MUST be in the props above */}
        {reviewCount > 0 && (
          <p className="muted">
            {formatStars(averageRating)} ({averageRating} · {reviewCount} reviews)
          </p>
        )}

        <button className="btn" onClick={() => onAdd(item)}>Add to cart</button>
      </div>
    </div>
  )
}

export default memo(MenuItemCard)