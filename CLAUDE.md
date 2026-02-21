# Expense Tracker — CLAUDE.md

Developer and AI-assistant guide for the **Expense Tracker** React application.

---

## Project Overview

A client-side React SPA (Single Page Application) for tracking personal expenses.
No backend required — all data is persisted in **localStorage**.

### Features
| Feature | Details |
|---|---|
| Login / Register | Demo credentials or register a new account (localStorage auth) |
| Dashboard | Week calendar, summary strip, add expenses |
| Daily view | Click any day to filter expenses to that day |
| Weekly view | Browse any week; shows all week expenses when no day is selected |
| Weekly Report | Bar chart + category breakdown for the selected week |
| SMS Import | Paste bank/payment SMS messages; auto-detects debit amounts |

---

## Project Structure

```
expense-tracker/
├── index.html              # Vite entry point
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx            # ReactDOM.createRoot
    ├── App.jsx             # Auth gate (Login ↔ Dashboard)
    ├── index.css           # All styles (CSS variables + utility classes)
    ├── pages/
    │   ├── Login.jsx       # Login & Register forms
    │   └── Dashboard.jsx   # Main app shell (tabs, calendar, modals)
    ├── components/
    │   ├── WeekCalendar.jsx    # Mon–Sun calendar with navigation
    │   ├── AddExpenseModal.jsx # Form modal to add an expense
    │   ├── ExpenseList.jsx     # Flat list of expenses with delete
    │   ├── WeeklyReport.jsx    # Bar chart + category breakdown
    │   └── SmsParser.jsx       # SMS text parser & importer
    └── utils/
        └── storage.js      # All localStorage helpers + date utilities
```

---

## How to Run Locally

### Prerequisites
- **Node.js** v18 or later
- **npm** v9 or later

### Steps

```bash
# 1. Clone the repo
git clone <repo-url>
cd expense-tracker

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

The app will be available at **http://localhost:5173**

### Other commands
```bash
npm run build    # Production build → dist/
npm run preview  # Preview production build locally
```

### Demo Login
- **Username:** `demo`
- **Password:** `demo123`

Or click **Register** to create your own account.

---

## Date Handling — Important

All date calculations use **local time** (not UTC) to avoid off-by-one bugs.

### Key utility: `toDateKey(date)`
```js
// Returns "YYYY-MM-DD" using getFullYear / getMonth / getDate (all local)
export function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
```
**Never use** `date.toISOString().split('T')[0]` — that converts to UTC and can shift the date by a day.

### Week calculation: `getWeekStart(date)`
```js
// Monday = start of week (ISO standard)
// getDay() → 0=Sun, 1=Mon … 6=Sat
const diffToMonday = day === 0 ? 6 : day - 1
```
- Saturday Feb 21 → `getDay() = 6` → diff = 5 → Monday Feb 16
- Week shown: **Mon Feb 16 – Sun Feb 22**

---

## Data Model

### localStorage Keys
| Key | Type | Description |
|---|---|---|
| `et_user` | JSON object | `{ username, name }` — current logged-in user |
| `et_users` | JSON array | Registered users `{ username, password, name }` |
| `et_expenses` | JSON object | Map of `"YYYY-MM-DD"` → array of expense objects |

### Expense Object
```js
{
  id:       1708500000000,     // Date.now() at creation
  title:    "Lunch at Cafe",
  amount:   250,               // Number (INR)
  category: "Food & Dining",
  note:     "with colleagues", // optional
}
```

### Categories
```
Food & Dining | Transport | Shopping | Bills & Utilities
Entertainment | Health | Education | Travel | Other
```

---

## Key Component Behaviours

### Dashboard — week/day selection logic
```
selectedDay === null  →  show ALL expenses for every day in current week
selectedDay = "YYYY-MM-DD"  →  show ONLY that day's expenses
```
Clicking a selected day again **deselects** it (returns to weekly view).
Navigating to a different week automatically clears `selectedDay`.

### WeekCalendar
- "Prev / Next" buttons move the `weekAnchor` ±7 days
- `today` class applied when `toDateKey(day) === toDateKey(new Date())`
- `selected` class = currently selected day
- `has-data` class + dot indicator = day has at least one expense
- Amount shown under each day (from localStorage, live)

### WeeklyReport
- Reads all 7 days of the current `weekAnchor` week
- Skips days with 0 expenses in the bar chart (shown faded)
- Category bar width = `(categoryTotal / weekTotal) * 100%`

---

## SMS / Message Import

### How it works (`src/components/SmsParser.jsx`)

1. User pastes raw SMS text (one message per line)
2. Parser searches each line for Indian currency amounts:
   - Patterns: `Rs.250`, `Rs 250`, `INR 250`, `₹250`
3. Skips **credited / refund / cashback** lines
4. Extracts merchant name using: `at <merchant>`, `to <merchant>`, `@ <merchant>`
5. Guesses **category** from merchant keyword map (e.g. Swiggy → Food & Dining)
6. Extracts date from SMS if present (format: `DD-MM-YYYY` or `DD/MM/YYYY`)
7. Saves all detected expenses to localStorage

### Reading SMS from your phone

**Android:**
1. Open **Messages** app
2. Long-press on a bank/payment SMS → **Copy**
3. Open the Expense Tracker in your mobile browser → **Import from SMS** tab
4. Paste and click **Parse Messages**

Alternatively, use the **Google Messages for Web** (messages.google.com) on desktop:
1. Pair your phone at https://messages.google.com/web
2. Find bank SMS threads
3. Copy messages → Paste into the app

**iOS:**
1. Open **Messages** app → find bank SMS
2. Long-press on message → **Copy**
3. Open Expense Tracker in Safari → paste in SMS Import tab

### Sample SMS formats supported
```
Your a/c XX1234 is debited Rs.450 at Swiggy on 21-02-2026. Avbl bal: Rs.12,500
UPI: Rs.200 paid to Uber via UPI on 20-02-2026 Ref No 123456
Rs.1200 debited from HDFC Bank for Amazon order on 19-02-2026
Dear customer, Rs.350 debited at Zomato on 21/02/2026
```

### Adding new merchant patterns
Edit the `MERCHANT_CATEGORIES` map in `src/components/SmsParser.jsx`:
```js
const MERCHANT_CATEGORIES = {
  swiggy: 'Food & Dining',
  blinkit: 'Shopping',        // ← add new entries here
  // ...
}
```

---

## Development Conventions

### State management
- No Redux / Zustand — plain `useState` + `useCallback`
- `tick` state integer is incremented after any mutation to force re-renders:
  ```js
  const [tick, setTick] = useState(0)
  const refresh = useCallback(() => setTick(t => t + 1), [])
  ```

### Styling
- Single `index.css` with CSS custom properties (`--primary`, `--border`, etc.)
- Class naming: BEM-lite (`expense-item`, `expense-info`, `btn btn-primary`)
- No CSS modules, no Tailwind — plain CSS for simplicity

### Currency
- All amounts stored as **Numbers** in INR (₹)
- Display: `amount.toLocaleString()` for thousands separators

### No backend / auth security note
This app uses localStorage for auth — **not suitable for production**.
For production, replace with a real auth system (JWT + API server).

---

## Extending the App

| Goal | Where to change |
|---|---|
| Add a new category | `CATEGORIES` array in `src/utils/storage.js` |
| Add new SMS pattern | `MERCHANT_CATEGORIES` in `src/components/SmsParser.jsx` |
| Add charts library | `npm install recharts` then update `WeeklyReport.jsx` |
| Add backend sync | Create `src/utils/api.js`, replace localStorage calls in `storage.js` |
| Add budget limits | New `et_budgets` key in localStorage + UI in Dashboard |
| Export to CSV | Add button in Dashboard that serialises `getAllExpenses()` |
