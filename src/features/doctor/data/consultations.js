import { patients } from '../../reception/data/patients'

export const doctor = 'Dr. Anjali Senanayake'
export const visitDate = '17 October 2026'

const profiles = {
  '196856789012': { id: 'PID-88220', dob: '9 April 1968', age: 58, gender: 'Female' },
  '198967890123': { id: 'PID-88221', dob: '21 August 1989', age: 37, gender: 'Male' },
  '199012345678': {
    id: 'PID-88222', dob: '3 May 1990', age: 36, gender: 'Male',
    history: [
      { date: '12 July 2026', diagnosis: 'Allergic rhinitis', medicine: 'Cetirizine 10 mg', directions: '1 tablet nightly · 5 days · Qty 5' },
      { date: '3 February 2026', diagnosis: 'Tension headache', medicine: 'Paracetamol 500 mg', directions: '1 tablet, 3 times daily · 2 days · Qty 6' },
    ],
  },
}

export const queue = patients
  .filter((row) => row[4] === 'Waiting for doctor')
  .map(([number, name, nic]) => ({ number, name, nic, history: [], ...profiles[nic] }))

export function emptyMedicine() {
  return { name: '', dosage: '', frequency: '', duration: '', quantity: '' }
}

export const initialConsultations = Object.fromEntries(queue.map(({ number }) => [
  number, { diagnosis: '', symptoms: '', notes: '', medicines: [emptyMedicine()] },
]))

initialConsultations['07'] = {
  diagnosis: 'Acute upper respiratory tract infection',
  symptoms: 'Runny nose and mild fever for 2 days.',
  medicines: [
    { name: 'Paracetamol 500 mg', dosage: '1 tablet', frequency: '3 times daily', duration: '3 days', quantity: '9' },
    { name: 'Cetirizine 10 mg', dosage: '1 tablet', frequency: 'Nightly', duration: '5 days', quantity: '5' },
  ],
  notes: 'Review if fever persists beyond 3 days.',
}

// Only the dispensing details are shared with the pharmacy.
export function createPrescription(patient, { medicines }) {
  return {
    id: `OPD-D${patient.number}`,
    queueNumber: patient.number,
    patient: patient.name,
    patientId: patient.id,
    initials: patient.name.split(' ').map((part) => part[0]).join('').toUpperCase(),
    age: patient.age,
    gender: patient.gender,
    nic: patient.nic,
    doctor,
    received: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    status: 'Pending',
    items: medicines.map(({ name, dosage, frequency, duration, quantity }) => ({
      name: name.trim(),
      dose: `${dosage.trim()} • ${frequency.trim()} • Duration: ${duration.trim()}`,
      quantity: Number(quantity),
    })),
  }
}
