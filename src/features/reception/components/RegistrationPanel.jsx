import { useState } from 'react'

function Field({ label, name, placeholder, value, onChange, error }) {
  return <label className="rx-field">
    <span>{label}</span>
    <input name={name} placeholder={placeholder} value={value} onChange={onChange} aria-invalid={Boolean(error)} />
    {error && <em className="input-error">{error}</em>}
  </label>
}

export function RegistrationPanel() {
  const [nic, setNic] = useState('199012345678')
  const [found, setFound] = useState(true)
  const [issued, setIssued] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const [newPatient, setNewPatient] = useState({ name: '', patientNic: '', dob: '', phone: '' })
  const [formErrors, setFormErrors] = useState({})

  const findPatient = () => {
    if (!/^\d{12}$/.test(nic)) { setLookupError('Enter a valid 12-digit NIC number.'); setFound(false); return }
    setLookupError(''); setFound(nic === '199012345678'); setIssued(false)
  }
  const updatePatient = ({ target }) => { setNewPatient({ ...newPatient, [target.name]: target.value }); setFormErrors({ ...formErrors, [target.name]: '' }) }
  const submitPatient = (event) => {
    event.preventDefault()
    const errors = {}
    if (!newPatient.name.trim()) errors.name = 'Patient name is required.'
    if (!/^\d{12}$/.test(newPatient.patientNic)) errors.patientNic = 'Enter a valid 12-digit NIC number.'
    if (!/^\d{2} \/ \d{2} \/ \d{4}$/.test(newPatient.dob)) errors.dob = 'Use DD / MM / YYYY.'
    if (!/^07\d{8}$/.test(newPatient.phone.replace(/\s/g, ''))) errors.phone = 'Enter a valid Sri Lankan mobile number.'
    setFormErrors(errors)
  }

  return <section className="registration-panel" id="registration">
    <div className="search-row"><label><span>Enter Patient NIC Number</span><input value={nic} onChange={(event) => { setNic(event.target.value); setLookupError('') }} aria-label="Patient NIC number" aria-invalid={Boolean(lookupError)} />{lookupError && <em className="input-error">{lookupError}</em>}</label><button className="outline-button" type="button" onClick={findPatient}>Find patient</button></div>
    <div className="registration-grid"><div className="patient-result"><div className="result-heading"><h2>{found ? 'Nimal Perera' : 'No patient found'}</h2>{found && <span className="tag">Patient found</span>}</div>{found ? <><dl><div><dt>NIC number</dt><dd>199012345678</dd></div><div><dt>Date of birth</dt><dd>3 May 1990 · 36 years</dd></div><div><dt>Gender</dt><dd>Male</dd></div><div><dt>Contact number</dt><dd>077 234 5678</dd></div></dl><div className="issue-row"><button className="primary-button" type="button" onClick={() => setIssued(true)}>Issue number</button><span>Daily numbers reset each day.</span></div>{issued && <p className="success-message">✓ Nimal Perera registered · Daily number 07 · 09:48 AM</p>}</> : <p className="empty-result">No saved patient matches this NIC. Complete the form to register a new patient.</p>}</div>
      <form className="new-patient" noValidate onSubmit={submitPatient}><h2>New patient</h2><p>Complete only when no saved patient is found.</p><div className="form-grid"><Field label="Full name" name="name" placeholder="Patient name" value={newPatient.name} onChange={updatePatient} error={formErrors.name} /><Field label="NIC number" name="patientNic" placeholder="NIC number" value={newPatient.patientNic} onChange={updatePatient} error={formErrors.patientNic} /><Field label="Date of birth" name="dob" placeholder="DD / MM / YYYY" value={newPatient.dob} onChange={updatePatient} error={formErrors.dob} /><label className="rx-field"><span>Gender</span><select defaultValue=""><option value="" disabled>Select</option><option>Male</option><option>Female</option><option>Other</option></select></label></div><Field label="Contact number" name="phone" placeholder="07X XXX XXXX" value={newPatient.phone} onChange={updatePatient} error={formErrors.phone} /><button className="new-patient__submit" type="submit">Validate patient details</button><small>Age uses DOB; NIC age logic is pending configuration.</small></form></div>
  </section>
}
