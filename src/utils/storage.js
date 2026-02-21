// Key format for expenses: "expense_YYYY-MM-DD"
const EXPENSES_KEY = 'et_expenses';
const USER_KEY = 'et_user';

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

export function getAllExpenses() {
  const raw = localStorage.getItem(EXPENSES_KEY);
  return raw ? JSON.parse(raw) : {};
}

// dateKey format: "YYYY-MM-DD"
export function getExpensesForDate(dateKey) {
  const all = getAllExpenses();
  return all[dateKey] || [];
}

export function addExpense(dateKey, expense) {
  const all = getAllExpenses();
  if (!all[dateKey]) all[dateKey] = [];
  all[dateKey].push({ ...expense, id: Date.now() });
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(all));
}

export function deleteExpense(dateKey, expenseId) {
  const all = getAllExpenses();
  if (!all[dateKey]) return;
  all[dateKey] = all[dateKey].filter(e => e.id !== expenseId);
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(all));
}

// Returns "YYYY-MM-DD" for a Date object using LOCAL time (avoids UTC off-by-one)
export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Given a Date, return the Monday of that week
export function getWeekStart(date) {
  const d = new Date(date);
  // getDay(): 0=Sun, 1=Mon ... 6=Sat
  const day = d.getDay();
  // Distance back to Monday: if Sunday (0) go back 6, else go back (day-1)
  const diffToMonday = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diffToMonday);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Returns array of 7 Date objects Mon–Sun for the week containing `date`
export function getWeekDays(date) {
  const monday = getWeekStart(date);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

export function sumExpenses(expenses) {
  return expenses.reduce((acc, e) => acc + Number(e.amount), 0);
}

export const CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Health',
  'Education',
  'Travel',
  'Other',
];
