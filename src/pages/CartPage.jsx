import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders } from '../services/orders.js'
import { useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import {
  calculateTotalDiscount,
} from '../features/promotions/promoUtils.js'

function CartPage() {
  const {
    cart,
    total,
    changeQty,
    removeFromCart,
    clearCart
  } = useCart()

  const { user } = useAuth()
  const navigate = useNavigate()

  const [error, setError] = useState('')
  const [promos, setPromos] = useState({})
  const [placing, setPlacing] = useState(false)

  const discount = calculateTotalDiscount(cart, promos)
  const finalTotal = Math.max(0, total - discount)

  async function handlePlaceOrder(details) {
    if (placing) return

    setError('')
    setPlacing(true)

    try {
      await placeOrders(user, cart, details, promos)

      clearCart()
      setPromos({})
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    } finally {
      setPlacing(false)
    }
  }

  if (cart.length === 0) {
    return (
      <>
        <h2>Your cart</h2>
        <p>Your cart is empty. Pick something from a menu.</p>
      </>
    )
  }

  return (
    <>
      <h2>Your cart</h2>

      <div>
        {cart.map((line) => (
          <CartItem
            key={line.item.id}
            line={line}
            onChangeQty={changeQty}
            onRemove={removeFromCart}
          />
        ))}
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {placing ? (
        <p>Placing order...</p>
      ) : (
        <CheckoutForm
          defaultName={user?.displayName ?? ''}
          onPlaceOrder={handlePlaceOrder}
          cart={cart}
          promos={promos}
          setPromos={setPromos}
          total={total}
          discount={discount}
          finalTotal={finalTotal}
        />
      )}
    </>
  )
}

export default CartPage
