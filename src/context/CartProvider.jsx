
import { useEffect, useState } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useAuth } from '../hooks/useAuth.js'
import {
  placeOrders,
  subscribeToMyOrders,
} from '../services/orders.js'

// CartProvider owns the cart and shares orders with components.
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

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev.find(
        (line) => line.item.id === item.id
      )

      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id
            ? { ...line, qty: line.qty + 1 }
            : line
        )
      }

      return [...prev, { item, qty: 1, note: '' }]
    })
  }

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId
            ? { ...line, qty: line.qty + delta }
            : line
        )
        .filter((line) => line.qty > 0)
    )
  }

  // Update the note belonging to one cart item.
  function changeNote(itemId, note) {
    setCart((prev) =>
      prev.map((line) =>
        line.item.id === itemId
          ? { ...line, note }
          : line
      )
    )
  }

  function removeFromCart(itemId) {
    setCart((prev) =>
      prev.filter((line) => line.item.id !== itemId)
    )
  }

  const count = cart.reduce(
    (sum, line) => sum + line.qty,
    0
  )

  const total = cart.reduce(
    (sum, line) => sum + line.item.price * line.qty,
    0
  )

  // Save orders through the Firestore service.
  async function placeOrder(details) {
    if (!user) {
      throw new Error('You must be logged in to place an order.')
    }

    if (cart.length === 0) {
      throw new Error('Your cart is empty.')
    }

    await placeOrders(user, cart, details)

    // Clear the cart only after Firestore successfully saves.
    setCart([])
  }

  const value = {
    cart,
    orders,
    count,
    total,
    addToCart,
    changeQty,
    changeNote,
    removeFromCart,
    placeOrder,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
