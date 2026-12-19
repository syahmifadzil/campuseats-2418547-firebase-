
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders, subscribeToMyOrders } from '../services/orders.js'

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])
  const [orders, setOrders] = useState([])

  const uid = user?.uid

  // Live Firestore listener for the signed-in user's orders.
  useEffect(() => {
    if (!uid) {
      setOrders([])
      return undefined
    }

    const unsubscribe = subscribeToMyOrders(
      uid,
      (data) => setOrders(data),
      (error) => console.error('Orders listener failed:', error),
    )

    return unsubscribe
  }, [uid])

  // Add item to cart with an optional note from the vendor menu.
  const addToCart = useCallback((item, note = '') => {
    setCart((prev) => {
      const existing = prev.find(
        (line) => line.item.id === item.id
      )

      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id
            ? {
                ...line,
                qty: line.qty + 1,
                note: note.trim() || line.note || ''
              }
            : line
        )
      }

      return [
        ...prev,
        {
          item,
          qty: 1,
          note: note.trim()
        }
      ]
    })
  }, [setCart])

  // Change item quantity.
  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId
            ? { ...line, qty: line.qty + delta }
            : line
        )
        .filter((line) => line.qty > 0)
    )
  }, [setCart])

  // Remove item from cart.
  const removeFromCart = useCallback((itemId) => {
    setCart((prev) =>
      prev.filter((line) => line.item.id !== itemId)
    )
  }, [setCart])

  // Clear entire cart.
  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  // Place order in Firestore.
  const placeOrder = useCallback(async (details) => {
    if (!user) {
      throw new Error('You must be logged in to place an order.')
    }

    if (cart.length === 0) {
      throw new Error('Your cart is empty.')
    }

//temporary
console.log('CART BEFORE ORDER:', cart)

cart.forEach((line) => {
  console.log('ITEM:', line.item.name)
  console.log('VENDOR ID:', line.item.vendorId)
  console.log('VENDOR NAME:', line.item.vendorName)
})

    await placeOrders(user, cart, details)

    // Clear cart only after successful order creation.
    setCart([])
  }, [user, cart, setCart])

  // Calculate cart information.
  const value = useMemo(() => {
    const count = cart.reduce(
      (sum, line) => sum + line.qty,
      0
    )

    const total = cart.reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0
    )

    return {
      cart,
      orders,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      clearCart,
      placeOrder,
    }
  }, [
    cart,
    orders,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
    placeOrder,
  ])

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}