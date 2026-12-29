import { useCallback, useRef, useState } from 'react'
import { api, formatHospitalDate, getTodayHospitalIso, humanizeStatus } from '../../lib/api'
import { useLiveSync } from '../../hooks/useLiveSync'
import { WorkspaceShell } from '../../components/WorkspaceShell'
import { Icon } from '../../components/Icon'
import { Consultation } from './components/Consultation'
import { PatientHistory } from './components/PatientHistory'
import { VaccinationOverview } from './components/VaccinationOverview'
import { AccountPasswordCard } from '../../components/AccountPasswordCard'

export function DoctorWorkspace({ user, onSignOut }) {
  const [section, setSection] = useState('consultation')
  const [queue, setQueue] = useState([])
  const [medications, setMedications] = useState([])
  const [selectedTokenId, setSelectedTokenId] = useState(null)
  const [searchNum, setSearchNum] = useState('')
  const [searchErr, setSearchErr] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [callingNext, setCallingNext] = useState(false)
  const cardRef = useRef(null)

  const todayLabel = formatHospitalDate(getTodayHospitalIso())

  const loadData = useCallback(async () => {
    const [qRes, mRes] = await Promise.all([
      api.get('/queue?mine=true'),
      api.get('/medications'),
    ])
    const rows = qRes.data || []
    setQueue(rows)
    setMedications(mRes.data || [])
    setSelectedTokenId((prev) => {
      if (prev && rows.some((r) => r.token_id === prev)) return prev
      const firstOpen = rows.find((r) => !r.consultation_id && r.status !== 'CANCELLED')
      return firstOpen?.token_id || rows[0]?.token_id || null
    })
  }, [])

  const sync = useLiveSync(loadData, { intervalMs: 10000 })

  const current = queue.find((r) => r.token_id === selectedTokenId) || null
  const waitingRows = queue.filter(
    (r) => !r.consultation_id && !['COMPLETED', 'CANCELLED'].includes(r.status) && r.token_id !== current?.token_id
  )

  function openPatient(row) {
    if (!row) return
    setSelectedTokenId(row.token_id)
    setShowHistory(false)
    setSearchErr('')
    cardRef.current?.focus({ preventScroll: true })
  }

  async function callNextPatient() {
    setCallingNext(true)
    setSearchErr('')
    try {
      const res = await api.post('/queue/call-next', {})
      if (res.data?.token_id) {
        await sync.refresh({ silent: true })
        setSelectedTokenId(res.data.token_id)
        setShowHistory(false)
      } else {
        setSearchErr(res.message || 'No waiting patients in today’s queue.')
      }
    } catch (err) {
      setSearchErr(err.message)
    } finally {
      setCallingNext(false)
    }
  }

  function findByToken(event) {
    event.preventDefault()
    const normalized = searchNum.trim().padStart(2, '0')
    const match = queue.find((r) => String(r.token_number).padStart(2, '0') === normalized)
    if (match) openPatient(match)
    else setSearchErr('No patient with that token is in today’s queue.')
  }

  const navItems = [
    { key: 'consultation', label: 'Consultation', icon: 'stethoscope' },
    { key: 'vaccination', label: 'Vaccination', icon: 'syringe' },
    { key: 'account', label: 'Account', icon: 'user' },
  ]

  return (
    <WorkspaceShell
      user={user}
      workspaceLabel={user.room_code ? `Doctor · ${user.room_code}` : 'Doctor workspace'}
      sectionLabel="Workspace"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(s) => { setSection(s); setShowHistory(false) }}
      onSignOut={onSignOut}
      sync={sync}
    >
      {sync.error && (
        <div className="notice notice--error" role="alert">
          <Icon name="alertTriangle" size={15} />
          <span>{sync.error}</span>
        </div>
      )}

      {section === 'vaccination' && <VaccinationOverview />}

      {section === 'account' && (
        <>
          <div className="page-header">
            <div>
              <h2>My account</h2>
              <p>Staff profile and password settings.</p>
            </div>
          </div>
          <section className="panel">
            <dl className="kv-grid" style={{ margin: 0 }}>
              <div><dt>Full name</dt><dd>{user.full_name}</dd></div>
              <div><dt>Role</dt><dd>{user.role_name}</dd></div>
              <div><dt>Assigned room</dt><dd>{user.room_name ? `${user.room_code} · ${user.room_name}` : 'Unassigned'}</dd></div>
            </dl>
          </section>
          <AccountPasswordCard />
        </>
      )}

      {section === 'consultation' && (
        <>
          <div className="page-header">
            <div>
              <h2>Consultation</h2>
              <p>{todayLabel} · {waitingRows.length} waiting</p>
            </div>
            <button type="button" className="btn btn--primary" onClick={callNextPatient} disabled={callingNext}>
              {callingNext ? 'Calling…' : 'Call next patient'}
            </button>
          </div>

          <div className={`consult-layout${showHistory ? ' consult-layout--history' : ''}`}>
            <aside className="panel" style={{ padding: 12 }}>
              <form onSubmit={findByToken} style={{ display: 'grid', gap: 8 }}>
                <label className="field">
                  <span className="field__label">Token number</span>
                  <input
                    className="input input--compact tabular"
                    type="text"
                    placeholder="e.g. 01"
                    value={searchNum}
                    onChange={(e) => { setSearchNum(e.target.value); setSearchErr('') }}
                  />
                </label>
                {searchErr && <span className="field__error" role="alert">{searchErr}</span>}
                <button className="btn btn--sm btn--primary" type="submit">Open patient</button>
              </form>

              <div className="queue-list" aria-label="Today’s consultation queue">
                {queue.length > 0 ? queue.map((row) => (
                  <button
                    key={row.token_id}
                    type="button"
                    className={`queue-row${row.token_id === current?.token_id ? ' queue-row--active' : ''}`}
                    aria-pressed={row.token_id === current?.token_id}
                    onClick={() => openPatient(row)}
                  >
                    <span className="queue-row__num">{row.token_number}</span>
                    <span>
                      <span className="queue-row__name">{row.full_name}</span>
                      <span className={`queue-row__meta${row.consultation_id ? ' queue-row__meta--done' : ''}`}>
                        {row.consultation_id ? `Done · ${humanizeStatus(row.status)}` : humanizeStatus(row.status)}
                        {row.priority !== 'NORMAL' ? ` · ${row.priority}` : ''}
                      </span>
                    </span>
                  </button>
                )) : (
                  <p style={{ padding: '16px 8px', fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
                    No patients in queue today.
                  </p>
                )}
              </div>
            </aside>

            <section className="panel" ref={cardRef} tabIndex={-1} aria-label="Patient consultation">
              {current ? (
                <Consultation
                  key={current.token_id}
                  queueRow={current}
                  medications={medications}
                  onSubmitted={() => sync.refresh({ silent: true })}
                  onHistory={showHistory ? null : () => setShowHistory(true)}
                  next={waitingRows[0] || null}
                  onNext={() => waitingRows[0] && openPatient(waitingRows[0])}
                />
              ) : (
                <div className="empty-state">
                  <strong>No patient selected</strong>
                  Select a patient from the queue or click Call next patient.
                </div>
              )}
            </section>

            {showHistory && current && (
              <PatientHistory patient={current} onClose={() => setShowHistory(false)} />
            )}
          </div>
        </>
      )}
    </WorkspaceShell>
  )
}
