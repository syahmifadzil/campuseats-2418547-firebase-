
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore'

import { db } from '../firebase.js'

// Available order statuses
export const STATUSES = [
  'Received',
  'Preparing',
  'Ready',
  'Collected',
]

// Place orders
// One order per vendor in the cart, all in a single batch.
export async function placeOrders(user, cart, details) {
  const byVendor = new Map()

  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? []
    byVendor.set(line.item.vendorId, [...lines, line])
  }

  const batch = writeBatch(db)

  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, 'orders'))

    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,

      vendorId,
      vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null,
      vendorName: lines[0].item.vendorName,

      items: lines.map(({ item, qty, note }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
        note: (note ?? '').trim(),
      })),

      total: lines.reduce(
        (sum, { item, qty }) => sum + item.price * qty,
        0
      ),

      status: 'Received',
      createdAt: serverTimestamp(),
    })
  }

  await batch.commit()
}

// Subscribe to student's own orders
export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(
    collection(db, 'orders'),
    where('studentUid', '==', uid)
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) -
          (a.createdAt?.toMillis?.() ?? 0)
      )

      onData(orders)
    },
    onError
  )
}

// Subscribe to vendor's own orders
export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(
    collection(db, 'orders'),
    where('vendorOwnerUid', '==', ownerUid)
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) -
          (a.createdAt?.toMillis?.() ?? 0)
      )

      onData(orders)
    },
    onError
  )
}

// Update pickup time
export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), {
    pickupTime,
  })
}

// Cancel an order
export function cancelOrder(orderId) {
  return deleteDoc(doc(db, 'orders', orderId))
}

// Update order status (vendor)
export function updateOrderStatus(orderId, status) {
  if (!STATUSES.includes(status)) {
    throw new Error('Invalid order status')
  }

  return updateDoc(doc(db, 'orders', orderId), {
    status,
  })
}