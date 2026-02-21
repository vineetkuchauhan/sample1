import { useState } from 'react'
import { addExpense, toDateKey, CATEGORIES } from '../utils/storage.js'

/*
  Patterns recognised:
  - Bank debit/credit: "debited Rs.250 at Swiggy on 21-02-2026"
  - UPI: "Rs 150 paid to merchant via UPI"
  - Generic: "spent 300 on groceries"
  - Zomato/Swiggy order: "Your order total is Rs.450"
*/

const MERCHANT_CATEGORIES = {
  swiggy: 'Food & Dining', zomato: 'Food & Dining', dominos: 'Food & Dining',
  mcdonald: 'Food & Dining', kfc: 'Food & Dining', starbucks: 'Food & Dining',
  ola: 'Transport', uber: 'Transport', rapido: 'Transport', metro: 'Transport',
  amazon: 'Shopping', flipkart: 'Shopping', myntra: 'Shopping', meesho: 'Shopping',
  netflix: 'Entertainment', spotify: 'Entertainment', hotstar: 'Entertainment',
  apollo: 'Health', medplus: 'Health', pharmeasy: 'Health',
  airtel: 'Bills & Utilities', jio: 'Bills & Utilities', electricity: 'Bills & Utilities',
  makemytrip: 'Travel', irctc: 'Travel', goibibo: 'Travel', airline: 'Travel',
}

function guessCategory(text) {
  const lower = text.toLowerCase()
  for (const [keyword, cat] of Object.entries(MERCHANT_CATEGORIES)) {
    if (lower.includes(keyword)) return cat
  }
  return 'Other'
}

function parseSmsText(raw) {
  const results = []
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean)

  for (const line of lines) {
    // Match amounts: Rs.250, Rs 250, INR 250, ₹250
    const amountMatch = line.match(/(?:rs\.?\s*|inr\s*|₹\s*)(\d+(?:,\d{3})*(?:\.\d{1,2})?)/i)
    if (!amountMatch) continue

    const amount = parseFloat(amountMatch[1].replace(/,/g, ''))
    if (isNaN(amount) || amount <= 0) continue

    // Detect debit vs credit
    const isCredit = /credited|received|refund|cashback/i.test(line)
    if (isCredit) continue   // skip credits

    // Extract merchant / title
    let title = 'Unknown Expense'
    const merchantMatch = line.match(/(?:at|to|@|for)\s+([A-Za-z0-9 &'\-\.]+?)(?:\s+(?:on|via|using|for|ref|upi|avbl)|$)/i)
    if (merchantMatch) title = merchantMatch[1].trim()

    // Extract date if present in SMS
    let dateKey = toDateKey(new Date())
    const dateMatch = line.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{2,4})/)
    if (dateMatch) {
      let [, d, m, y] = dateMatch.map(Number)
      if (y < 100) y += 2000
      // Basic validity
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        dateKey = `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`
      }
    }

    const category = guessCategory(title + ' ' + line)

    results.push({ title, amount, category, dateKey, raw: line })
  }

  return results
}

export default function SmsParser({ onSaved }) {
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState([])
  const [saved, setSaved] = useState(false)

  function handleParse() {
    const results = parseSmsText(text)
    setParsed(results)
    setSaved(false)
  }

  function handleSaveAll() {
    for (const item of parsed) {
      addExpense(item.dateKey, {
        title:    item.title,
        amount:   item.amount,
        category: item.category,
        note:     'Imported from SMS',
      })
    }
    onSaved?.()
    setSaved(true)
    setText('')
    setParsed([])
  }

  return (
    <div>
      <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
        Paste SMS messages from your bank/payment apps below. The app will detect expenses and import them automatically.
      </p>
      <div className="form-group">
        <label>Paste SMS messages (one per line)</label>
        <textarea
          rows={6}
          placeholder={`Example:\nYour a/c XX1234 is debited Rs.450 at Swiggy on 21-02-2026. Avbl bal: Rs.12,500\nUPI: Rs.200 paid to Uber via UPI on 20-02-2026 Ref No 123456\nRs.1200 debited from HDFC Bank for Amazon order on 19-02-2026`}
          value={text}
          onChange={e => { setText(e.target.value); setParsed([]); setSaved(false) }}
        />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-outline" onClick={handleParse} disabled={!text.trim()}>
          🔍 Parse Messages
        </button>
        {parsed.length > 0 && (
          <button className="btn btn-primary" onClick={handleSaveAll}>
            💾 Save All ({parsed.length})
          </button>
        )}
      </div>

      {saved && (
        <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: '#dcfce7', borderRadius: '8px', color: '#166534', fontSize: '0.85rem', fontWeight: 600 }}>
          ✅ {parsed.length === 0 ? 'Expenses saved successfully!' : ''} Done! Check your dashboard.
        </div>
      )}

      {parsed.length > 0 && (
        <div className="parsed-preview" style={{ marginTop: '0.75rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '0.85rem' }}>
            Found {parsed.length} expense{parsed.length !== 1 ? 's' : ''}:
          </div>
          {parsed.map((item, i) => (
            <div key={i} className="parsed-row">
              <span>{item.title} <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>({item.category})</span></span>
              <span style={{ fontWeight: 700, color: 'var(--danger)' }}>₹{item.amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {text.trim() && parsed.length === 0 && (
        <p style={{ marginTop: '0.5rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
          Click "Parse Messages" to detect expenses, or no debit transactions were found.
        </p>
      )}
    </div>
  )
}
