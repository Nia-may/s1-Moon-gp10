// Feature: Ratings and Reviews · owner 2413042
// Lets a student rate a collected item.

import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { addReview } from '../../services/vendors.js'

export default function ReviewForm({ vendorId, itemId, itemName }) {
  const { user } = useAuth()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [message, setMessage] = useState('')

  if (!user) {
    return <p className="muted">Please log in to leave a review.</p>
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('Sending...')
    try {
      await addReview(vendorId, itemId, {
        studentUid: user.uid,
        studentName: user.displayName || 'Student',
        rating: Number(rating),
        comment: comment.trim(),
      })
      setMessage('Review saved!')
      setComment('')
    } catch (err) {
      setMessage('Failed: ' + err.message)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
      <h4>Review: {itemName}</h4>
      <label>Stars</label>
      <select value={rating} onChange={(e) => setRating(e.target.value)}>
        <option value="5">★★★★★ (5)</option>
        <option value="4">★★★★☆ (4)</option>
        <option value="3">★★★☆☆ (3)</option>
        <option value="2">★★☆☆☆ (2)</option>
        <option value="1">★☆☆☆☆ (1)</option>
      </select>
      <label>Comment</label>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        required
      />
      <button type="submit" className="btn">Submit review</button>
      {message && <p className="muted">{message}</p>}
    </form>
  )
}