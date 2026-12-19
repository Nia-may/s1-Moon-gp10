import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useAuth } from '../hooks/useAuth.js'
import { useCallback, useMemo } from 'react'

export function CartProvider({ children }) {
  const { user } = useAuth()

  const uid = user?.uid ?? 'guest'

  return (
    <UserCartProvider key={uid} uid={uid}>
      {children}
    </UserCartProvider>
  )
}

function UserCartProvider({ children, uid }) {
  const [cart, setCart] = useLocalStorage(
    `campuseats-cart-${uid}`, []
  )

  const [orders, setOrders] = useLocalStorage(
    `campuseats-orders-${uid}`, []
  )

   const addToCart = useCallback((item) => {
      setCart((prev) => {
        const existing = prev.find((line) => line.item.id === item.id)
        if (existing) return prev.map((line) => (line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line))
        return [...prev, { item, qty: 1 }]
      })
    }, [setCart])

  const changeQty = useCallback((itemId, delta) => {
      setCart((prev) => prev
        .map((line) => (line.item.id === itemId ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0))
    }, [setCart])

   const removeFromCart = useCallback((itemId) => {
      setCart((prev) => prev.filter((line) => line.item.id !== itemId))
    }, [setCart])

  const placeOrder = useCallback((details) => {
    const order = {
      id: `ord-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...details,
      lines: cart,
      total: cart.reduce(
        (sum, line) => sum + line.item.price * line.qty,
        0
      ),
    }

    setOrders((prev) => [order, ...prev])
    setCart([])

    return order
  }, [cart, setOrders, setCart])

  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  const value = useMemo(() => {
  const count = cart.reduce(
    (sum, line) => sum + line.qty, 0
  )

  const total = cart.reduce(
    (sum, line) => sum + line.item.price * line.qty, 0
  )

  return {
      cart,
      orders,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      placeOrder,
      clearCart,
    }
  }, [
    cart,
    orders,
    addToCart,
    changeQty,
    removeFromCart,
    placeOrder,
    clearCart,
  ])

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
