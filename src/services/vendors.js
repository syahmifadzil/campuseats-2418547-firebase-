import { collection, doc, onSnapshot, query, where, addDoc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase.js'
const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))
// Students only see approved stalls (and the rules only allow that query).
// export function subscribeToVendors(onData, onError) {
//  // TODO 2: const q = query(collection(db, 'vendors'), where(...)) approved must be true
//  const q = query(collection(db, 'vendors'), where('approved', '==', true))
//  return onSnapshot(q, (s) => onData(list(s)), onError)
// }
export function subscribeToMyVendor(uid, onData, onError) {
 const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
 return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError)
}
export function subscribeToPendingVendors(onData, onError) {
 const q = query(collection(db, 'vendors'), where('approved', '==', false))
 return onSnapshot(q, (s) => onData(list(s)), onError)
}
export function applyAsVendor(user, { name, location, openHours }) {
 return addDoc(collection(db, 'vendors'), {
 name, location, openHours, isOpen: false,
 approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
 })
}
// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
 const batch = writeBatch(db)
 batch.update(doc(db, 'vendors', vendor.id), { approved: true })
 batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
 await batch.commit()
}
export const setVendorOpen = (vendorId, isOpen) => updateDoc(doc(db, 'vendors', 
vendorId), { isOpen })
export async function addMenuItem(vendorId, item) {
 const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
 await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}
export const setItemAvailable = (vendorId, itemId, available) =>
 updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })
export const deleteMenuItem = (vendorId, itemId) => deleteDoc(doc(db, 'vendors', 
vendorId, 'menu', itemId))

// seedDemoData: change ONE line so seeded shops are approved demo shops:
// batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)

  vendors.forEach((vendor) => {
    const { menu = [], ...vendorData } = vendor
    const vendorId = vendor.id

    // Create the vendor document
    batch.set(doc(db, 'vendors', vendorId), {
      ...vendorData,
      approved: true,
      ownerUid: null,
    })

    // Create menu items in the vendor's menu subcollection
    menu.forEach((item) => {
      batch.set(
        doc(db, 'vendors', vendorId, 'menu', item.id),
        item
      )
    })
  })

  await batch.commit()
}



export function subscribeToMenu(vendorId, onData, onError) {
  const q = collection(db, 'vendors', vendorId, 'menu')

  return onSnapshot(
    q,
    (s) => {
      const items = s.docs.map((d) => ({
        ...d.data(),
        id: d.id,
        vendorId,
      }))

      onData(items)
    },
    onError
  )
}



export function subscribeToVendor(vendorId, onData, onError) {
  const ref = doc(db, 'vendors', vendorId)

  return onSnapshot(
    ref,
    (snapshot) => {
      onData(
        snapshot.exists()
          ? { id: snapshot.id, ...snapshot.data() }
          : null
      )
    },
    onError
  )
}


export function subscribeToVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', true)
  )

  return onSnapshot(
    q,
    (snapshot) => {
      console.log('APPROVED VENDORS FOUND:', snapshot.size)
      console.log('VENDOR DATA:', list(snapshot))
      onData(list(snapshot))
    },
    (error) => {
      console.error('VENDOR ERROR:', error)
      onError?.(error)
    }
  )
}
