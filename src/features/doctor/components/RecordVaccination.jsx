import { Icon } from '../../../components/Icon'
import { DatePickerField } from '../../../components/DatePickerField'
import { getTodayHospitalIso } from '../../../lib/api'

export function RecordVaccination({
  vaccines = [],
  form,
  saving = false,
  onChange,
  onSubmit,
  onCancel,
}) {
  const today = getTodayHospitalIso()
  const currentYear = Number(today.slice(0, 4))
  const selectedVaccine = vaccines.find((v) => String(v.vaccine_id) === String(form.vaccine_id))

  return (
    <form
      onSubmit={onSubmit}
      style={{
        padding: 14,
        marginBottom: 14,
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        background: 'var(--bg-subtle)',
        display: 'grid',
        gap: 12,
      }}
    >
      {selectedVaccine && !selectedVaccine.is_schedule_approved && (
        <div className="notice notice--warning" style={{ marginBottom: 0 }}>
          <Icon name="alertTriangle" size={15} />
          <span>
            Auto-scheduling awaits DMO approval for <strong>{selectedVaccine.vaccine_name}</strong>. Enter the due date manually if needed.
          </span>
        </div>
      )}

      <div className="grid-2">
        <label className="field">
          <span className="field__label">Vaccine *</span>
          <select
            className="select"
            value={form.vaccine_id}
            onChange={(e) => onChange({ ...form, vaccine_id: e.target.value })}
            required
          >
            {vaccines.map((v) => (
              <option key={v.vaccine_id} value={v.vaccine_id}>
                {v.vaccine_name} {v.is_schedule_approved ? `(Approved v${v.schedule_version})` : '(Pending approval)'}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Dose number *</span>
          <input
            className="input tabular"
            type="number"
            min="1"
            max="20"
            value={form.dose_number}
            onChange={(e) => onChange({ ...form, dose_number: e.target.value })}
            required
          />
        </label>
      </div>

      <div className="grid-2">
        <DatePickerField
          label="Administration date"
          name="administered_date"
          value={form.administered_date}
          onChange={(iso) => onChange({ ...form, administered_date: iso })}
          minYear={1900}
          maxDate={today}
          yearOrder="desc"
          showToday
          required
        />

        <DatePickerField
          label={`Next dose due ${selectedVaccine?.is_schedule_approved ? '(auto if blank)' : '(manual)'}`}
          name="next_dose_date"
          value={form.next_dose_date}
          onChange={(iso) => onChange({ ...form, next_dose_date: iso })}
          minDate={form.administered_date || today}
          minYear={currentYear - 1}
          maxYear={currentYear + 10}
          yearOrder="asc"
          clearable
        />
      </div>

      <div className="grid-2">
        <label className="field">
          <span className="field__label">Course ID (optional)</span>
          <input
            className="input"
            placeholder="e.g. ARV-2026-01"
            value={form.course_id}
            onChange={(e) => onChange({ ...form, course_id: e.target.value })}
          />
        </label>

        <label className="field">
          <span className="field__label">Batch number</span>
          <input
            className="input"
            placeholder="Batch number"
            value={form.batch_number}
            onChange={(e) => onChange({ ...form, batch_number: e.target.value })}
          />
        </label>
      </div>

      <label className="field">
        <span className="field__label">Notes (optional)</span>
        <textarea
          className="textarea"
          style={{ minHeight: 54 }}
          value={form.notes}
          onChange={(e) => onChange({ ...form, notes: e.target.value })}
        />
      </label>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn--primary btn--sm" type="submit" disabled={saving || vaccines.length === 0}>
          {saving ? 'Saving…' : 'Save record'}
        </button>
        <button type="button" className="btn btn--sm" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  )
}
