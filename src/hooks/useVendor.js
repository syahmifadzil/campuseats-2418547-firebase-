
import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'

export function useVendor(id) {
  const [vendor, setVendor] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setVendor(null)
    setItems([])

    if (!id) {
      setLoading(false)
      return
    }

    let vendorLoaded = false
    let menuLoaded = false

    function checkLoading() {
      if (vendorLoaded && menuLoaded) {
        setLoading(false)
      }
    }

    const handleError = (err) => {
      setError(err.message)
      setLoading(false)
    }

    const unsubscribeVendor = subscribeToVendor(
      id,
      (data) => {
        setVendor(data)
        vendorLoaded = true
        checkLoading()
      },
      handleError,
    )

    const unsubscribeMenu = subscribeToMenu(
      id,
      (data) => {
        setItems(data)
        menuLoaded = true
        checkLoading()
      },
      handleError,
    )

    return () => {
      unsubscribeVendor()
      unsubscribeMenu()
    }
  }, [id])

  return {
  vendor,
  items: items.map((item) => ({
    ...item,
    vendorId: id,
    vendorName: vendor?.name ?? '',
    vendorOwnerUid: vendor?.ownerUid ?? null,
  })),
  loading,
  error,
}
}
