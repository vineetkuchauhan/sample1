import { useState } from 'react'
import { addExpense, toDateKey, CATEGORIES } from '../utils/storage.js'

const CATEGORY_ICONS = {
  'Food & Dining':    '🍔',
  'Transport':        '🚗',
  'Shopping':         '🛍️',
  'Bills & Utilities':'⚡',
  'Entertainment':    '🎬',
  'Health':           '💊',
  'Education':        '📚',
  'Travel':           '✈️',
  'Other':            '📦',
}

export default function AddExpenseModal({ defaultDate, onClose, onSaved }) {
  const [form, setForm] = useState({
    title:    '',
    amount:   '',
    category: 'Food & Dining',
    date:     defaultDate || toDateKey(new Date()),
    note:     '',
  })
  const [error, setError] = useState('')

  function set(field, val) { setForm(f => ({ ...f, [field]: val })) }

  function handleSave(e) {
    e.preventDefault()
    setError('')
    if (!form.title.trim())    { setError('Item name is required.'); return }
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      setError('Enter a valid amount.'); return
    }
    addExpense(form.date, {
      title:    form.title.trim(),
      amount:   Number(form.amount),
      category: form.category,
      note:     form.note.trim(),
    })
    onSaved()
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>➕ Add Expense</h3>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Item / Description</label>
            <input
              type="text"
              placeholder="e.g. Lunch at cafe"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label>Amount (₹)</label>
            <input
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={e => set('amount', e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => set('date', e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Note (optional)</label>
            <textarea
              placeholder="Any extra details..."
              value={form.note}
              onChange={e => set('note', e.target.value)}
              rows={2}
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Expense</button>
          </div>
        </form>
      </div>
    </div>
  )
}
