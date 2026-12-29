import { useState } from 'react'
import { initialMedicines } from './data/medicines'

const TODAY = new Date('2026-10-17') // matches the design; change to new Date() later
const emptyForm = { name: '', qty: '', expiry: '', min: '' }

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
const daysLeft = (iso) => Math.ceil((new Date(iso) - TODAY) / 86400000)

function getStatus(m) {
  if (daysLeft(m.expiry) < 0) return { label: 'Expired', tone: 'expired' }
  if (m.qty === 0) return { label: 'Out of stock', tone: 'out' }
  if (m.qty < m.min) return { label: 'Low stock', tone: 'low' }
  return { label: 'In stock', tone: 'in' }
}

function ExpiryCell({ expiry }) {
  const days = daysLeft(expiry)
  if (days < 0) return <><span className="sc-expiry--expired">{formatDate(expiry)}</span><small className="sc-expiry-note sc-expiry--expired">Do not dispense</small></>
  if (days <= 30) return <><span className="sc-expiry--soon">{formatDate(expiry)}</span><small className="sc-expiry-note sc-expiry--soon">Expires in {days} days</small></>
  return formatDate(expiry)
}

export function StockCounterPage() {
  const [medicines, setMedicines] = useState(initialMedicines)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(1)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const change = ({ target }) => { setForm({ ...form, [target.name]: target.value }); setError('') }
  const cancel = () => { setForm(emptyForm); setError('') }
  const save = (event) => {
    event.preventDefault()
    if (!form.name.trim() || form.qty === '' || !form.expiry || form.min === '') { setError('Fill in all fields before saving.'); return }
    setMedicines([...medicines, { id: Date.now(), name: form.name.trim(), qty: Number(form.qty), unit: 'tablets', expiry: form.expiry, min: Number(form.min) }])
    setForm(emptyForm)
  }
  const visible = medicines.filter((m) => m.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <section>
      <h2 className="sc-title">Medicine inventory</h2>
      <p className="sc-subtitle">Maintain medicine stock and create staff accounts with assigned access.</p>

      <div className="sc-panel">
        <div className="sc-panel-top">
          <div>
            <label className="sc-label" htmlFor="sc-search">Search Medicine</label>
            <div className="sc-search">
              <input id="sc-search" className="sc-input" placeholder="Search by medicine name" value={query} onChange={(e) => setQuery(e.target.value)} />
              <span aria-hidden="true">⌕</span>
            </div>
          </div>
          <small className="sc-snapshot">Inventory snapshot · 10:10 AM</small>
        </div>

        <form className="sc-add" onSubmit={save}>
          <div className="sc-add-head">
            <div><h3>Add Medicine</h3><p>Enter a new medicine. Inventory totals change only when saved.</p></div>
            {Object.values(form).some(Boolean) && <small className="sc-unsaved">Unsaved</small>}
          </div>
          <div className="sc-add-grid">
            <div><label className="sc-label" htmlFor="name">Medicine name</label><input id="name" name="name" className="sc-input" placeholder="e.g. Loratadine 10 mg" value={form.name} onChange={change} /></div>
            <div><label className="sc-label" htmlFor="qty">Opening quantity</label><input id="qty" name="qty" type="number" min="0" className="sc-input" value={form.qty} onChange={change} /></div>
            <div><label className="sc-label" htmlFor="expiry">Expiry date</label><input id="expiry" name="expiry" type="date" className="sc-input" value={form.expiry} onChange={change} /></div>
            <div><label className="sc-label" htmlFor="min">Minimum stock level</label><input id="min" name="min" type="number" min="0" className="sc-input" value={form.min} onChange={change} /></div>
          </div>
          <div className="sc-add-actions">
            {error && <span className="sc-error">{error}</span>}
            <button type="button" className="sc-btn sc-btn--ghost" onClick={cancel}>Cancel</button>
            <button type="submit" className="sc-btn sc-btn--primary">Save Medicine</button>
          </div>
        </form>

        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead><tr><th>Medicine name</th><th>Available quantity</th><th>Expiry date</th><th>Minimum stock level</th><th>Status</th></tr></thead>
            <tbody>
              {visible.map((m) => {
                const status = getStatus(m)
                return (
                  <tr key={m.id} className={selectedId === m.id ? 'sc-row sc-row--selected' : 'sc-row'} onClick={() => setSelectedId(m.id)}>
                    <td>{m.name}</td>
                    <td>{m.qty} {m.unit}</td>
                    <td><ExpiryCell expiry={m.expiry} /></td>
                    <td>{m.min} {m.unit}</td>
                    <td><span className={`sc-badge sc-badge--${status.tone}`}>{status.label}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {visible.length === 0 && <p className="sc-empty">No medicines match this search.</p>}
        </div>
      </div>
    </section>
  )
}