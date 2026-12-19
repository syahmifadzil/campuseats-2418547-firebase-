
import { useState, memo } from 'react'

function MenuItemCard({ item, onAdd }) {
  const [note, setNote] = useState('')

  const handleAdd = () => {
    onAdd(item, note.trim())
    setNote('')
  }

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
        disabled={!item.available}
      />

      <button
        className="btn"
        disabled={!item.available}
        onClick={handleAdd}
      >
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}
export default memo(MenuItemCard)