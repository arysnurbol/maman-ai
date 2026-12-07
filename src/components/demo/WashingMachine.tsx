/** Stylized photo of a front-loading washing machine, used as the customer's "photo". */
export function WashingMachine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="wm-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cfd8e6" />
          <stop offset="1" stopColor="#9aa9c0" />
        </linearGradient>
        <linearGradient id="wm-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3e8f0" />
        </linearGradient>
        <radialGradient id="wm-glass" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#bfe9ff" />
          <stop offset="0.55" stopColor="#5aa9d6" />
          <stop offset="1" stopColor="#1e4e74" />
        </radialGradient>
      </defs>
      <rect width="200" height="150" fill="url(#wm-bg)" />
      <rect x="0" y="118" width="200" height="32" fill="#8592a8" opacity="0.5" />
      <rect x="52" y="14" width="96" height="122" rx="8" fill="url(#wm-body)" stroke="#b8c2d3" />
      <rect x="52" y="14" width="96" height="22" rx="8" fill="#eef2f7" stroke="#b8c2d3" />
      <rect x="60" y="20" width="26" height="10" rx="2" fill="#1f2937" />
      <text x="73" y="28" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#f87171">5E</text>
      <circle cx="128" cy="25" r="6" fill="#d6dde8" stroke="#a3aec0" />
      <circle cx="110" cy="25" r="2.2" fill="#94a3b8" />
      <circle cx="100" cy="82" r="34" fill="#dfe5ee" stroke="#aeb9ca" strokeWidth="2" />
      <circle cx="100" cy="82" r="26" fill="url(#wm-glass)" />
      <path d="M76 90 Q88 84 100 90 T124 90 L124 100 Q100 112 76 100Z" fill="#3b82c4" opacity="0.65" />
      <ellipse cx="91" cy="72" rx="7" ry="4" fill="#fff" opacity="0.5" transform="rotate(-30 91 72)" />
      <rect x="132" y="122" width="12" height="9" rx="2" fill="#cbd5e1" stroke="#94a3b8" />
    </svg>
  );
}
