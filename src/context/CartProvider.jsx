import { useEffect, useState } from 'react'
import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useAuth } from '../hooks/useAuth.js'
import { db } from '../firebase.js'

// CartProvider owns the cart and the orders, and shares them with every component below it.
// The cart is a draft, so it stays in localStorage. Orders live in Firestore.
export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])
  const [orders, setOrders] = useState([])

  const uid = user?.uid

  // Live listener: re-runs whenever the signed-in user changes, and updates `orders`
  // every time the orders collection changes (including edits made in the console).
  useEffect(() => {
    if (!uid) {
      setOrders([])
      return undefined
    }
    const q = query(collection(db, 'orders'), where('userId', '==', uid))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data({ serverTimestamps: 'estimate' }),
        }))
        // newest first (sorted here, so no Firestore index is needed)
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
        setOrders(list)
      },
      (error) => console.error('Orders listener failed:', error),
    )
    return unsubscribe
  }, [uid])

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id)
      if (existing) {
        return prev.map((line) => (line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line))
      }
      return [...prev, { item, qty: 1, note: '' }] // CHANGED: every new line starts with an empty note
    })
  }

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .map((line) => (line.item.id === itemId ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0),
    )
  }

  // ADDED: update the note of one cart line
  function changeNote(itemId, note) {
    setCart((prev) => prev.map((line) => (line.item.id === itemId ? { ...line, note } : line)))
  }

  function removeFromCart(itemId) {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId))
  }

  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  // CHANGED: saves to Firestore instead of localStorage. Each item carries its own note.
  async function placeOrder(details) {
    if (!uid) throw new Error('You must be logged in to place an order.')
    const items = cart.map((line) => ({
      id: line.item.id,
      name: line.item.name,
      price: line.item.price,
      qty: line.qty,
      note: (line.note ?? '').trim(),
    }))
    await addDoc(collection(db, 'orders'), {
      userId: uid,
      ...details,
      items,
      total,
      createdAt: serverTimestamp(),
    })
    setCart([])
  }

  const value = { cart, orders, count, total, addToCart, changeQty, changeNote, removeFromCart, placeOrder }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}