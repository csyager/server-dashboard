export function Logo({ size = 32, glow = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={glow ? { filter: 'drop-shadow(0 0 6px rgba(59,130,246,0.7))' } : undefined}
    >
      <rect width="32" height="32" rx="7" fill="#161b27"/>
      <rect width="32" height="32" rx="7" fill="none" stroke="#3b82f6" strokeWidth="1" opacity={glow ? 1 : 0.5}/>

      {/* Server 1 */}
      <rect x="5" y="6" width="22" height="6" rx="1.5" fill="#1e2536" stroke="#2a3347" strokeWidth="0.75"/>
      <rect x="7.5" y="8" width="3.5" height="2" rx="0.5" fill="#2a3347"/>
      <rect x="12.5" y="8" width="3.5" height="2" rx="0.5" fill="#2a3347"/>
      <circle cx="23.5" cy="9" r="1.5" fill="#10b981"/>

      {/* Server 2 */}
      <rect x="5" y="14" width="22" height="6" rx="1.5" fill="#1e2536" stroke="#2a3347" strokeWidth="0.75"/>
      <rect x="7.5" y="16" width="3.5" height="2" rx="0.5" fill="#2a3347"/>
      <rect x="12.5" y="16" width="3.5" height="2" rx="0.5" fill="#2a3347"/>
      <circle cx="23.5" cy="17" r="1.5" fill="#f59e0b"/>

      {/* Server 3 */}
      <rect x="5" y="22" width="22" height="6" rx="1.5" fill="#1e2536" stroke="#2a3347" strokeWidth="0.75"/>
      <rect x="7.5" y="24" width="3.5" height="2" rx="0.5" fill="#2a3347"/>
      <rect x="12.5" y="24" width="3.5" height="2" rx="0.5" fill="#2a3347"/>
      <circle cx="23.5" cy="25" r="1.5" fill="#10b981"/>
    </svg>
  );
}
