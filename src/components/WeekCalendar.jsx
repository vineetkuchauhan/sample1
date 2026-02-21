import { getWeekDays, getWeekStart, toDateKey, getExpensesForDate, sumExpenses } from '../utils/storage.js'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function fmt(date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`
}

export default function WeekCalendar({ weekAnchor, selectedDay, onSelectDay, onWeekChange }) {
  const days = getWeekDays(weekAnchor)
  const weekStart = days[0]
  const weekEnd   = days[6]

  // Today — use LOCAL date to avoid UTC off-by-one
  const todayKey = toDateKey(new Date())

  function prevWeek() {
    const d = new Date(weekAnchor)
    d.setDate(d.getDate() - 7)
    onWeekChange(d)
  }
  function nextWeek() {
    const d = new Date(weekAnchor)
    d.setDate(d.getDate() + 7)
    onWeekChange(d)
  }

  const weekLabel = `${fmt(weekStart)} – ${fmt(weekEnd)}, ${weekEnd.getFullYear()}`

  return (
    <div>
      <div className="week-nav">
        <button className="btn btn-ghost btn-sm" onClick={prevWeek}>‹ Prev</button>
        <span className="week-label">{weekLabel}</span>
        <button className="btn btn-ghost btn-sm" onClick={nextWeek}>Next ›</button>
      </div>

      <div className="week-days">
        {days.map((day, i) => {
          const key   = toDateKey(day)
          const exps  = getExpensesForDate(key)
          const total = sumExpenses(exps)
          const isToday    = key === todayKey
          const isSelected = selectedDay === key
          const hasData    = exps.length > 0

          return (
            <div
              key={key}
              className={[
                'day-cell',
                isToday    ? 'today'    : '',
                isSelected ? 'selected' : '',
                hasData    ? 'has-data' : '',
              ].join(' ')}
              onClick={() => onSelectDay(isSelected ? null : key)}
              title={isToday ? 'Today' : ''}
            >
              <span className="day-name">{DAY_NAMES[i]}</span>
              <span className="day-num">{day.getDate()}</span>
              <span className="day-amt">
                {total > 0 ? `₹${total.toLocaleString()}` : '–'}
              </span>
              {hasData && <span className="day-dot" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
