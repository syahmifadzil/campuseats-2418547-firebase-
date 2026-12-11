import { Link } from 'react-router'
import { useCart } from '../hooks/useCart.js'

function OrdersPage() {
  const { orders } = useCart()

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">No orders yet. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              Pickup {order.pickupTime} · Mahallah {order.mahallah}
            </p>

            {/* CHANGED: items come from order.items, each with its own note */}
            <ul className="order-items">
              {(order.items ?? []).map((it) => (
                <li key={it.id}>
                  {it.qty}× {it.name}
                  {it.note && <span className="order-note"> — Note: {it.note}</span>}
                </li>
              ))}
            </ul>

            <p className="price">RM {order.total.toFixed(2)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage