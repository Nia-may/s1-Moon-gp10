import { useState, useEffect } from 'react'
import { changePickupTime, cancelOrder } from '../services/orders.js'

function OrderActions({ order }) {
  const [time, setTime] = useState(order.pickupTime)
  const [error, setError] = useState('')
  const [now, setNow] = useState(Date.now())

  // Check the 5-minute time limit
  const createdAt = order.createdAt?.toMillis()
  const canModify =
    createdAt != null &&
    order.status === 'Received' &&
    now < createdAt + 5 * 60 * 1000

  // Automatically check the time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  async function handleSaveTime() {
    setError('')

    if (!canModify) {
      setError('The 5-minute editing period has ended.')
      return
    }

    if (time < '07:00' || time > '22:00') {
      setError('Pickup must be between 7:00 am and 10:00 pm.')
      return
    }

    try {
      await changePickupTime(order.id, time)
    } catch (err) {
      setError(`Could not change the time: ${err.message}`)
    }
  }

  async function handleCancel() {
    setError('')

    if (!canModify) {
      setError('The 5-minute cancellation period has ended.')
      return
    }

    const ok = window.confirm(
      `Cancel your order from ${order.vendorName}?`
    )

    if (!ok) return

    try {
      await cancelOrder(order.id)
    } catch (err) {
      setError(`Could not cancel the order: ${err.message}`)
    }
  }

  return (
    <div className="order-actions">
      <label htmlFor={`time-${order.id}`}>Pickup</label>

      <input
        id={`time-${order.id}`}
        type="time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        disabled={!canModify}
      />

      <button
        type="button"
        className="btn btn-small"
        onClick={handleSaveTime}
        disabled={!canModify || time === order.pickupTime}
      >
        Save time
      </button>

      <button
        type="button"
        className="link danger"
        onClick={handleCancel}
        disabled={!canModify}
      >
        Cancel order
      </button>

      {createdAt != null && (
        <p className="order-time-notice">
          {canModify
            ? 'You can edit or cancel your order within 5 minutes of placing it.'
            : 'The 5-minute limit has passed. This order can no longer be edited or cancelled.'}
        </p>
      )}

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default OrderActions