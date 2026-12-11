const NOTE_MAX = 100

// One row in the cart. It shows data and reports button clicks upward; it owns no state.
function CartItem({ line, onChangeQty, onRemove, onChangeNote }) {
  const { item, qty } = line
  return (
    <li className="cart-line">
      <div>
        <p className="cart-name">{item.name}</p>
        <p className="muted">RM {item.price.toFixed(2)} each</p>
      </div>
      <div className="qty">
        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => onChangeQty(item.id, -1)}>−</button>
        <span>{qty}</span>
        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => onChangeQty(item.id, 1)}>+</button>
      </div>
      <p className="line-total">RM {(item.price * qty).toFixed(2)}</p>
      <button type="button" className="link danger" onClick={() => onRemove(item.id)}>Remove</button>

      {/* ADDED: note for this item only */}
      <input
        className="item-note"
        type="text"
        maxLength={NOTE_MAX}
        placeholder="Note for this item (e.g. no chilli)"
        aria-label={`Note for ${item.name}`}
        value={line.note ?? ''}
        onChange={(e) => onChangeNote(item.id, e.target.value)}
      />
    </li>
  )
}

export default CartItem