const paths = {
  rooms: 'M3 21V8l9-5 9 5v13M3 21h18M9 21v-6h6v6',
  bookings: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  admin: 'M12 2a5 5 0 0 0-5 5c0 2 1 3.5 2.5 4.5L9 22l3-2 3 2-.5-10.5A5 5 0 0 0 17 7a5 5 0 0 0-5-5z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ verticalAlign: '-3px', marginRight: '6px' }}
    >
      <path d={paths[name]} />
    </svg>
  );
}