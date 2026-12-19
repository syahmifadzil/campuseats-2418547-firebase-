
import { useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'

function CartPage() {
  const { cart, total, changeQty, removeFromCart, placeOrder } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  async function handlePlaceOrder(details) {
    try {
      await placeOrder(details)
      navigate('/orders')
    } catch (error) {
      console.error(error)
      alert('Could not place your order. Please try again.')
    }
  }

  if (cart.length === 0) {
    return (
      <section>
        <h2 className="section-title">Your cart</h2>
        <p className="muted">
          Your cart is empty. Pick something from a menu first.
        </p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Your cart</h2>

      <div className="cart-layout">
        <div className="card">
          <ul className="cart-list">
            {cart.map((line) => (
              <CartItem
                key={line.item.id}
                line={line}
                onChangeQty={changeQty}
                onRemove={removeFromCart}
              />
            ))}
          </ul>

          <p className="cart-total">
            Total: RM {total.toFixed(2)}
          </p>
        </div>

        <CheckoutForm
          defaultName={user?.displayName ?? ''}
          onPlaceOrder={handlePlaceOrder}
        />
      </div>
    </section>
  )
}
export default CartPage