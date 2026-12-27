const paths = {
  cross: 'M10.5 3a1.5 1.5 0 0 1 3 0v7.5H21a1.5 1.5 0 0 1 0 3h-7.5V21a1.5 1.5 0 0 1-3 0v-7.5H3a1.5 1.5 0 0 1 0-3h7.5Z',
  doctor: 'M10 21C5 19 3 14 3 9V5l8-3 7 3v3 M12 17a5 5 0 1 0 10 0 5 5 0 0 0-10 0 M15.5 15a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0 M13.5 20q3.5-4 7 0',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8 14h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1',
  stethoscope: 'M5 3H3v6a5 5 0 0 0 10 0V3h-2M5 2v2m6-2v2M8 14v2a6 6 0 0 0 12 0v-3m-2-2a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
  signOut: 'M9 3H4q-1 0-1 1v16q0 1 1 1h5M9 12h12m-5-5 5 5-5 5',
  history: 'M3 3v6h6M3 9a9 9 0 1 1 .5 7M12 7v5l4 2',
  close: 'M5 5l14 14M19 5 5 19',
  plus: 'M4 12h16M12 4v16',
  send: 'M22 2 2 10l9 3 3 9 8-20ZM11 13 22 2',
  check: 'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0Zm6 0 3 3 5-6',
}

export function Icon({ name, size = 16 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>
}
