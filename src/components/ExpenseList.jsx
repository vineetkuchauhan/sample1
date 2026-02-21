import { deleteExpense, getAllExpenses, getExpensesForDate, sumExpenses } from '../utils/storage.js'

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

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function fmtDate(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
  return `${days[date.getDay()]}, ${MONTH_NAMES[m-1]} ${d}, ${y}`
}

/**
 * Props:
 *   dateKeys  — array of "YYYY-MM-DD" strings to display
 *   showDate  — whether to show a date badge per expense
 *   onDelete  — callback after deletion
 */
export default function ExpenseList({ dateKeys, showDate, onDelete }) {
  if (!dateKeys || dateKeys.length === 0) {
    return <div className="empty-state">No expenses to show.</div>
  }

  // Build a flat list sorted by dateKey desc, then expense id desc
  const all = getAllExpenses()
  const items = []
  for (const dk of [...dateKeys].sort().reverse()) {
    const exps = all[dk] || []
    for (const e of [...exps].reverse()) {
      items.push({ ...e, dateKey: dk })
    }
  }

  if (items.length === 0) {
    return <div className="empty-state">No expenses recorded yet. Add your first one! 💸</div>
  }

  const total = items.reduce((s, e) => s + Number(e.amount), 0)

  function handleDelete(dateKey, id) {
    if (window.confirm('Delete this expense?')) {
      deleteExpense(dateKey, id)
      onDelete?.()
    }
  }

  return (
    <div>
      <div className="list-header">
        <h3>Expenses</h3>
        <span className="list-total">Total: ₹{total.toLocaleString()}</span>
      </div>

      {items.map(item => (
        <div key={`${item.dateKey}-${item.id}`} className="expense-item">
          <div className="expense-icon">
            {CATEGORY_ICONS[item.category] || '📦'}
          </div>
          <div className="expense-info">
            <div className="expense-title">{item.title}</div>
            <div className="expense-meta">
              {item.category}
              {item.note && ` · ${item.note}`}
              {showDate && (
                <span style={{ marginLeft: '0.5rem', color: 'var(--primary)', fontWeight: 600 }}>
                  {fmtDate(item.dateKey)}
                </span>
              )}
            </div>
          </div>
          <div className="expense-right">
            <div className="expense-amount">₹{Number(item.amount).toLocaleString()}</div>
            <button
              className="btn btn-danger btn-sm"
              style={{ marginTop: '4px' }}
              onClick={() => handleDelete(item.dateKey, item.id)}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
