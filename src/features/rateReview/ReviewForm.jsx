// Feature: Ratings and Reviews · owner 2413042
// Lets a student rate a collected item.

import { useState, useEffect } from 'react' // ✅ Added useEffect
import { useAuth } from '../../hooks/useAuth.js'
import { addReview, subscribeToReviews } from '../../services/vendors.js' // ✅ Added getVendorReviews

export default function ReviewForm({ vendorId, itemId, itemName }) {
  const { user } = useAuth()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [checking, setChecking] = useState(true)

  // Check if this student already reviewed this item
  useEffect(() => {
    if (!user || !vendorId || !itemId) {
      setChecking(false)
      return
    }

    setChecking(true)
    const unsubscribe = subscribeToReviews(
      vendorId,
      itemId,
      (reviews) => {
        const already = reviews.some(
          (r) => r.studentUid === user.uid
        )
        if (already) setSubmitted(true)
        setChecking(false)
      },
      (err) => {
        console.error('Error checking reviews:', err)
        setChecking(false)
      }
    )

    return () => unsubscribe()
  }, [user, vendorId, itemId])


  if (!user) {
    return <p className="muted">Please log in to leave a review.</p>
  }

  // Wait until we finish checking so the form doesn't flash on screen
  if (checking) {
    return <p className="muted">Checking review status...</p>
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
      setSubmitted(true)
    } catch (err) {
      setMessage('Failed: ' + err.message)
    }
  }

  if (submitted) {
    return (
      // ✅ Fixed marginTop typo from 'item' to '1rem'
      <div className="card" style={{ marginTop: '1rem' }}>
        <h4>Review: {itemName}</h4>
        <p className="muted">Review saved! Thank you for your feedback.</p>
      </div>
    )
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