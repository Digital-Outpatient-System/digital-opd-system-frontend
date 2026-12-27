
const initialRecords = {
  '07': [
    {
      vaccine: 'Tetanus',
      dose: 'Dose 1',
      date: '12/11/2026',
      nextDoseDate: '',
      status: 'Administered',
      batch: 'DEMO-TT-104',
      notes: '',
    },
    {
      vaccine: 'Tetanus',
      dose: 'Dose 2',
      date: '19/11/2026',
      nextDoseDate: '',
      status: 'Administered',
      batch: 'DEMO-TT-108',
      notes: '',
    },
    {
      vaccine: 'ARV',
      dose: 'Dose 1',
      date: '20/12/2026',
      nextDoseDate: '',
      status: 'Administered',
      batch: 'DEMO-ARV-021',
      notes: '',
    },
  ],
}

let vaccinationRecords = initialRecords

const listeners = new Set()

export function subscribeVaccinationRecords(callback) {
  listeners.add(callback)

  return () => {
    listeners.delete(callback)
  }
}

export function getVaccinationRecordsSnapshot() {
  return vaccinationRecords
}

export function addVaccinationRecord(queueNumber, record) {
  const patientNumber = String(queueNumber).padStart(2, '0')

  vaccinationRecords = {
    ...vaccinationRecords,
    [patientNumber]: [
      ...(vaccinationRecords[patientNumber] || []),
      record,
    ],
  }

  listeners.forEach((callback) => callback())
}
