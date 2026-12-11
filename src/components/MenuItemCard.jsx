
import { useState } from 'react'

function MenuItemCard({ item, onAdd }) {
  const [note, setNote] = useState('')

  return (
    <article className="card menu-card">
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>

      <input
        type="text"
        placeholder="Add a note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <button
        className="btn"
        disabled={!item.available}
        onClick={() => {
          onAdd(item, note.trim())
          setNote('')
        }}
      >
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}
export default MenuItemCard