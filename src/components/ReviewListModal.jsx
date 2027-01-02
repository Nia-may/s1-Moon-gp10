// Feature: Ratings and Reviews · owner 2413042
// shows the item's average rating, star display, and all comments
// popup window that appears when the user clicks on the reviews text 

import { useEffect, useState } from 'react'
import { subscribeToReviews } from '../services/vendors.js'
import { calculateAverageRating, formatStars } from '../features/rateReview/ratingUtils.js'

export default function ReviewListModal({ vendorId, itemId, itemName, onClose }) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const unsubscribe = subscribeToReviews(
      vendorId,
      itemId,
      (data) => {
        setReviews(data)
        setLoading(false)
      },
      (err) => {
        console.error(err)
        setLoading(false)
      }
    )
    return () => unsubscribe()
  }, [vendorId, itemId])

  const ratings = reviews.map(r => Number(r.rating) || 0)
  const avg = calculateAverageRating(ratings)

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: '1rem'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card"
        style={{ maxWidth: '500px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Reviews: {itemName}</h3>
          <button onClick={onClose} className="btn" style={{ width: 'auto', padding: '0.25rem 0.75rem' }}>
            ✕
          </button>
        </div>

        {loading ? (
          <p className="muted">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="muted">No reviews yet.</p>
        ) : (
          <>
            <p>
              <strong>Average:</strong> {avg} / 5{' '}
              <span style={{ color: '#f5a623' }}>{formatStars(avg)}</span>{' '}
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </p>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {reviews.map(r => (
                <li key={r.id} style={{ borderTop: '1px solid #eee', padding: '0.75rem 0' }}>
                  <div>
                    <strong>{r.studentName || 'Student'}</strong>{' '}
                    <span style={{ color: '#f5a623' }}>
                      {formatStars(Number(r.rating) || 0)}
                    </span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
                    {r.comment}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}