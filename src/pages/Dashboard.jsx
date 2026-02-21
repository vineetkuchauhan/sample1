import { useState, useCallback } from 'react'
import {
  toDateKey, getWeekDays, getExpensesForDate,
  sumExpenses, clearUser, getAllExpenses,
} from '../utils/storage.js'
import WeekCalendar  from '../components/WeekCalendar.jsx'
import ExpenseList   from '../components/ExpenseList.jsx'
import WeeklyReport  from '../components/WeeklyReport.jsx'
import AddExpenseModal from '../components/AddExpenseModal.jsx'
import SmsParser     from '../components/SmsParser.jsx'

// Use local date always — avoids UTC off-by-one issues
const today = new Date()
const todayKey = toDateKey(today)

export default function Dashboard({ user, onLogout }) {
  const [weekAnchor, setWeekAnchor]   = useState(today)   // any date in the current week
  const [selectedDay, setSelectedDay] = useState(null)     // null = whole-week view
  const [showModal, setShowModal]     = useState(false)
  const [activeTab, setActiveTab]     = useState('expenses') // 'expenses' | 'report' | 'sms'
  const [tick, setTick]               = useState(0)         // force re-render after mutations

  const refresh = useCallback(() => setTick(t => t + 1), [])

  // The 7 date-keys for the visible week
  const weekDays = getWeekDays(weekAnchor)
  const weekKeys = weekDays.map(toDateKey)

  // Summary numbers
  const todayExps   = getExpensesForDate(todayKey)
  const todayTotal  = sumExpenses(todayExps)
  const weekExps    = weekKeys.flatMap(k => getExpensesForDate(k))
  const weekTotal   = sumExpenses(weekExps)
  const allExps     = Object.values(getAllExpenses()).flat()
  const allTotal    = sumExpenses(allExps)

  // Which date keys to show in the expense list
  // → If a day is selected: just that day
  // → If no day selected: all days of the current week that have data
  const listDateKeys = selectedDay
    ? [selectedDay]
    : weekKeys.filter(k => getExpensesForDate(k).length > 0)

  function handleLogout() {
    clearUser()
    onLogout()
  }

  // Default date for add modal: selected day, or today if today is in view, else last day of week
  const defaultAddDate = selectedDay
    || (weekKeys.includes(todayKey) ? todayKey : weekKeys[6])

  return (
    <div className="app-wrap">
      {/* Top bar */}
      <div className="topbar">
        <h2>💰 Expense Tracker</h2>
        <div className="topbar-right">
          <span className="user-badge">👤 {user.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="summary-strip">
        <div className="summary-tile">
          <div className="label">Today</div>
          <div className="amount">₹{todayTotal.toLocaleString()}</div>
          <div className="sub">{todayExps.length} item{todayExps.length !== 1 ? 's' : ''}</div>
        </div>
        <div className="summary-tile">
          <div className="label">This Week</div>
          <div className="amount">₹{weekTotal.toLocaleString()}</div>
          <div className="sub">{weekExps.length} item{weekExps.length !== 1 ? 's' : ''}</div>
        </div>
        <div className="summary-tile">
          <div className="label">All Time</div>
          <div className="amount">₹{allTotal >= 100000 ? (allTotal/1000).toFixed(1)+'k' : allTotal.toLocaleString()}</div>
          <div className="sub">{allExps.length} items</div>
        </div>
      </div>

      {/* Week Calendar */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
            {selectedDay
              ? `📅 ${fmtFull(selectedDay)}`
              : '📅 Weekly View'}
          </div>
          {selectedDay && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedDay(null)}
            >
              ✕ Clear Selection
            </button>
          )}
        </div>
        <WeekCalendar
          weekAnchor={weekAnchor}
          selectedDay={selectedDay}
          onSelectDay={day => setSelectedDay(day)}
          onWeekChange={anchor => { setWeekAnchor(anchor); setSelectedDay(null) }}
        />
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab${activeTab === 'expenses' ? ' active' : ''}`} onClick={() => setActiveTab('expenses')}>
          💸 Expenses
        </button>
        <button className={`tab${activeTab === 'report' ? ' active' : ''}`} onClick={() => setActiveTab('report')}>
          📊 Weekly Report
        </button>
        <button className={`tab${activeTab === 'sms' ? ' active' : ''}`} onClick={() => setActiveTab('sms')}>
          📱 Import from SMS
        </button>
      </div>

      {/* Tab content */}
      <div className="card">
        {activeTab === 'expenses' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {selectedDay ? `Expenses on ${fmtFull(selectedDay)}` : 'Week Expenses'}
                </div>
                {!selectedDay && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '2px' }}>
                    Tap a day above to filter by that day
                  </div>
                )}
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowModal(true)}
              >
                + Add
              </button>
            </div>
            <ExpenseList
              key={tick}
              dateKeys={listDateKeys}
              showDate={!selectedDay}
              onDelete={refresh}
            />
          </>
        )}

        {activeTab === 'report' && (
          <>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem' }}>
              📊 Weekly Breakdown
            </div>
            <WeeklyReport key={tick} weekAnchor={weekAnchor} />
          </>
        )}

        {activeTab === 'sms' && (
          <>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem' }}>
              📱 Import from SMS / Messages
            </div>
            <SmsParser onSaved={refresh} />
          </>
        )}
      </div>

      {/* Add Expense Modal */}
      {showModal && (
        <AddExpenseModal
          defaultDate={defaultAddDate}
          onClose={() => setShowModal(false)}
          onSaved={refresh}
        />
      )}
    </div>
  )
}

// e.g. "Sat, Feb 21, 2026"
function fmtFull(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}
