import { emptyMedicine, visitDate } from '../data/consultations'
import { Icon } from './Icon'

const fields = [
  ['name', 'Medicine name'],
  ['dosage', 'Dosage'],
  ['frequency', 'Frequency'],
  ['duration', 'Duration'],
  ['quantity', 'Quantity'],
]

function Medicines({ medicines, order, update }) {
  function editMedicine(index, field, value) {
    update({ medicines: medicines.map((row, i) => i === index ? { ...row, [field]: value } : row) })
  }

  return <section className="dr-medicines">
    <div className="dr-row">
      <h2>Medicines</h2>
      {!order && <button type="button" className="dr-add" onClick={() => update({ medicines: [...medicines, emptyMedicine()] })}>
        <Icon name="plus" />Add Medicine
      </button>}
    </div>
    {order && <p>Submitted prescription · Sent at {order.received}</p>}
    <div className="dr-med-grid dr-med-heading" aria-hidden="true">
      {fields.map(([field, label]) => <span key={field}>{label}</span>)}
    </div>
    {medicines.map((medicine, index) => <div className="dr-med-grid dr-med-row" key={index}>
      {fields.map(([field, label]) => <div key={field}>
        <span className="dr-mobile-label">{label}</span>
        {order ? medicine[field] : <input required aria-label={`${label} ${index + 1}`}
          inputMode={field === 'quantity' ? 'numeric' : 'text'}
          pattern={field === 'quantity' ? '0*[1-9][0-9]*' : undefined}
          title={field === 'quantity' ? 'Enter a positive whole number.' : undefined}
          value={medicine[field]} onChange={(event) => editMedicine(index, field, event.target.value)} />}
      </div>)}
      {!order && medicines.length > 1 && <button type="button" aria-label={`Remove medicine ${index + 1}`}
        className="dr-remove" onClick={() => update({ medicines: medicines.filter((_, i) => i !== index) })}>
        <Icon name="close" size={14} />
      </button>}
    </div>)}
  </section>
}

export function Consultation({ patient, draft, update, onConfirm, onHistory, next, onNext }) {
  const { number, name, nic, gender, age, dob, status, order } = patient

  function submit(event) {
    event.preventDefault()
    if (order) return
    for (const field of event.currentTarget.querySelectorAll('[required]')) {
      const blank = !field.value.trim()
      const invalidQuantity = field.inputMode === 'numeric' && !Number.isSafeInteger(Number(field.value))
      if (blank || invalidQuantity) {
        field.setCustomValidity(blank ? 'Please fill in this field.' : 'Enter a valid quantity.')
        field.reportValidity()
        field.setCustomValidity('')
        return
      }
    }
    onConfirm()
  }

  return <>
    <div className="dr-patient">
      <div className="dr-identity">
        <b>{number}</b>
        <div>
          <h2>{name}</h2>
          <p>NIC {nic} · {gender} · {age} years</p>
        </div>
        <span className={order ? 'tag' : 'tag dr-draft'}>{status}</span>
      </div>
      <div className="dr-dates"><span>DOB: {dob}</span><span>Visit: {visitDate}</span></div>
      {order && <p role="status" className="dr-success">
        <Icon name="check" />Prescription sent to pharmacy at {order.received} · Consultation complete.
      </p>}
    </div>
    <form className="dr-form" onSubmit={submit} autoComplete="off"
      onKeyDown={(event) => {
        if (event.key === 'Enter' && event.target.tagName === 'INPUT') event.preventDefault()
      }}>
      <div className="dr-row">
        <h2>Clinical details</h2>
        {onHistory && <button type="button" className="dr-view" onClick={onHistory}>
          <Icon name="history" size={15} />View Patient History
        </button>}
      </div>
      <label className="dr-field">
        Diagnosis
        {order ? <span>{draft.diagnosis}</span> :
          <input required value={draft.diagnosis} onChange={(event) => update({ diagnosis: event.target.value })} />}
      </label>
      <label className="dr-field">
        Symptoms / presenting complaint
        {order ? <span>{draft.symptoms}</span> :
          <textarea required value={draft.symptoms} onChange={(event) => update({ symptoms: event.target.value })} />}
      </label>
      <Medicines medicines={draft.medicines} order={order} update={update} />
      <label className="dr-field dr-notes">
        Private notes{!order && ' (optional)'} · visible to doctor only
        {order ? <span>{draft.notes.trim() || 'No private notes.'}</span> :
          <textarea value={draft.notes} onChange={(event) => update({ notes: event.target.value })} />}
      </label>
      {order ? <footer className="dr-row">
        <p>{next ? `Next in queue: ${next.number} · ${next.name}` : 'No more patients waiting.'}</p>
        {next && <button type="button" className="dr-primary" onClick={onNext}>Next Patient</button>}
      </footer> : <footer>
        <p>Confirming sends these medicines to the pharmacy.</p>
        <button type="submit" className="dr-primary"><Icon name="send" />Confirm &amp; Send Prescription</button>
      </footer>}
    </form>
  </>
}
