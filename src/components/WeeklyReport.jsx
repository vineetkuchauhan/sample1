import { getWeekDays, toDateKey, getExpensesForDate, sumExpenses, CATEGORIES } from '../utils/storage.js'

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

export default function WeeklyReport({ weekAnchor }) {
  const days = getWeekDays(weekAnchor)

  // All expenses for the week
  const allExps = days.flatMap(d => getExpensesForDate(toDateKey(d)))
  const weekTotal = sumExpenses(allExps)

  // Per-category breakdown
  const byCategory = {}
  for (const e of allExps) {
    byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount)
  }

  // Per-day totals for the bar chart
  const dayTotals = days.map(d => ({
    label: d.toLocaleDateString('en-US', { weekday: 'short' }),
    total: sumExpenses(getExpensesForDate(toDateKey(d))),
  }))
  const maxDay = Math.max(...dayTotals.map(d => d.total), 1)

  if (weekTotal === 0) {
    return <div className="empty-state" style={{ padding: '1rem' }}>No expenses this week.</div>
  }

  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1])

  return (
    <div className="weekly-report">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span style={{ fontWeight: 700, fontSize: '1rem' }}>Weekly Total</span>
        <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)' }}>
          ₹{weekTotal.toLocaleString()}
        </span>
      </div>

      {/* Daily bar chart */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', height: 70, marginBottom: '1.25rem' }}>
        {dayTotals.map(({ label, total }) => (
          <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <span style={{ fontSize: '0.6rem', color: 'var(--muted)', fontWeight: 600 }}>
              {total > 0 ? `₹${total >= 1000 ? (total/1000).toFixed(1)+'k' : total}` : ''}
            </span>
            <div
              style={{
                width: '100%',
                height: `${Math.max(4, (total / maxDay) * 55)}px`,
                background: 'var(--primary)',
                borderRadius: '4px 4px 0 0',
                opacity: total === 0 ? 0.15 : 1,
                transition: 'height 0.3s',
              }}
            />
            <span style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Category breakdown */}
      <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        By Category
      </div>
      {sorted.map(([cat, amt]) => (
        <div key={cat} className="week-report-row">
          <span>{CATEGORY_ICONS[cat] || '📦'} {cat}</span>
          <div className="week-bar-wrap">
            <div className="week-bar" style={{ width: `${(amt / weekTotal) * 100}%` }} />
          </div>
          <span className="amt">₹{amt.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}
