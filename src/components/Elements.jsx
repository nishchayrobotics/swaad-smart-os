// ─────────────────────────────────────────────────────────────
//  src/components/Elements.jsx
//  Reusable brand UI: PeacockLogo, SwaadWordmark, VegBadge,
//  SpicyIndicator, LegalFooter, + utility widgets.
//
//  Brand palette:
//    Orange  #E85D04
//    Charcoal #1A1A1A
//    Cream   #FEF9EF
// ─────────────────────────────────────────────────────────────

// ── PeacockLogo ───────────────────────────────────────────────
export function PeacockLogo({ size = 44 }) {
  const featherAngles = [0, 45, 90, 135, 180, 225, 270, 315]
  const crownAngles   = [0, 60, 120, 180, 240, 300]
  const crownColors   = ['#0096C7', '#E85D04', '#2D9B5A']

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-label="Swaad peacock logo"
    >
      {/* Feather plumes */}
      {featherAngles.map((angle, i) => (
        <ellipse
          key={i}
          cx="40" cy="26" rx="5" ry="14"
          fill={i % 2 === 0 ? '#E85D04' : '#0096C7'}
          opacity="0.72"
          transform={`rotate(${angle} 40 52)`}
        />
      ))}

      {/* Body */}
      <circle cx="40" cy="52" r="14" fill="#E85D04" opacity="0.92" />

      {/* Eye */}
      <circle cx="40" cy="52" r="6"   fill="#FEF9EF" />
      <circle cx="40" cy="52" r="3.5" fill="#1A1A1A" />
      <circle cx="41.4" cy="50.6" r="1" fill="#ffffff" />

      {/* Crown dots */}
      {crownAngles.map((a, i) => (
        <circle
          key={i}
          cx={40 + 18 * Math.sin((a * Math.PI) / 180)}
          cy={52 - 18 * Math.cos((a * Math.PI) / 180)}
          r="2.6"
          fill={crownColors[i % 3]}
          opacity="0.85"
        />
      ))}
    </svg>
  )
}

// ── SwaadWordmark ─────────────────────────────────────────────
export function SwaadWordmark({ dark = false, size = 'lg' }) {
  const large    = size === 'lg'
  const nameSize = large ? 22 : 16
  const subSize  = large ? 9  : 8
  const logoSize = large ? 44 : 32

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <PeacockLogo size={logoSize} />
      <div>
        <div style={{
          fontFamily: "'Playfair Display', serif",
          fontWeight: 700,
          fontSize: nameSize,
          color: dark ? '#FEF9EF' : '#1A1A1A',
          lineHeight: 1.15,
        }}>
          Swaad
        </div>
        <div style={{
          fontSize: subSize,
          letterSpacing: '0.22em',
          color: '#E85D04',
          textTransform: 'uppercase',
          fontWeight: 400,
          marginTop: 1,
        }}>
          SMART-OS · FAMILY RESTAURANT
        </div>
      </div>
    </div>
  )
}

// ── VegBadge ──────────────────────────────────────────────────
export function VegBadge({ veg = true }) {
  const color = veg ? '#2D9B5A' : '#EF4444'
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-vegetarian'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 15,
        height: 15,
        border: `1.5px solid ${color}`,
        borderRadius: 3,
        flexShrink: 0,
      }}
    >
      <span style={{ width: 7, height: 7, background: color, borderRadius: '50%', display: 'block' }} />
    </span>
  )
}

// ── SpicyIndicator ────────────────────────────────────────────
export function SpicyIndicator({ level = 0 }) {
  if (!level || level < 1) return null
  return (
    <span style={{ fontSize: 10, letterSpacing: 1, color: '#EF4444' }} title={`Spice level ${level}`}>
      {'🌶'.repeat(Math.min(level, 3))}
    </span>
  )
}

// ── LegalFooter ───────────────────────────────────────────────
export function LegalFooter({ style: override }) {
  return (
    <div style={{
      padding: '16px 20px',
      textAlign: 'center',
      fontSize: 11,
      fontStyle: 'italic',
      color: '#9CA3AF',
      borderTop: '1px solid #EDE0C4',
      background: 'rgba(254,249,239,0.5)',
      lineHeight: 1.7,
      ...override,
    }}>
      📷 Images are for representation purposes only. Actual preparation may vary.
      <br />
      <span style={{ fontSize: 10 }}>© Swaad Family Restaurant · Powered by Swaad Smart-OS</span>
    </div>
  )
}

// ── QtyControl ────────────────────────────────────────────────
export function QtyControl({ qty, onMinus, onPlus }) {
  const btn = (label, handler) => (
    <button
      onClick={handler}
      style={{
        background: 'none', border: 'none', color: '#fff',
        cursor: 'pointer', fontSize: 20, lineHeight: 1,
        fontWeight: 700, padding: '0 4px', userSelect: 'none',
      }}
    >
      {label}
    </button>
  )
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      background: '#E85D04', borderRadius: 9, padding: '4px 8px',
    }}>
      {btn('−', onMinus)}
      <span style={{ color: '#fff', fontWeight: 700, fontSize: 14, minWidth: 18, textAlign: 'center' }}>{qty}</span>
      {btn('+', onPlus)}
    </div>
  )
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner({ size = 20, color = '#E85D04' }) {
  return (
    <span style={{
      display: 'inline-block',
      width: size, height: size,
      border: `2px solid rgba(232,93,4,0.2)`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.75s linear infinite',
      flexShrink: 0,
    }} />
  )
}

// ── MenuSkeleton ──────────────────────────────────────────────
export function MenuSkeleton() {
  const shimmer = {
    background: 'linear-gradient(90deg,#f5f0e8 25%,#ede5d0 50%,#f5f0e8 75%)',
    backgroundSize: '800px 100%',
    animation: 'shimmer 1.6s infinite',
    borderRadius: 8,
  }
  return (
    <div style={{ padding: '0 16px 12px' }}>
      {[1, 2, 3].map(k => (
        <div key={k} style={{ display: 'flex', gap: 12, marginBottom: 12, padding: 14, background: '#fff', borderRadius: 14, border: '1px solid #EDE0C4' }}>
          <div style={{ flex: 1 }}>
            <div style={{ ...shimmer, height: 14, marginBottom: 8, width: '55%' }} />
            <div style={{ ...shimmer, height: 10, marginBottom: 6, width: '85%' }} />
            <div style={{ ...shimmer, height: 10, width: '40%' }} />
          </div>
          <div style={{ ...shimmer, width: 76, height: 76, borderRadius: 12 }} />
        </div>
      ))}
    </div>
  )
}

// ── ChefHatAnimation ──────────────────────────────────────────
export function ChefHatAnimation() {
  const steamStyle = (left, animClass) => ({
    position: 'absolute',
    left, top: -6,
    width: 5, height: 18,
    background: 'linear-gradient(to top, rgba(200,200,200,0.55), transparent)',
    borderRadius: 4,
    transformOrigin: 'bottom center',
    animation: `${animClass} 2.2s ease-out infinite`,
  })

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <svg
        style={{ animation: 'wiggle 2s ease-in-out infinite' }}
        width="84"
        height="84"
        viewBox="0 0 80 80"
        fill="none"
      >
        {/* Brim */}
        <ellipse cx="40" cy="62" rx="22" ry="8" fill="#F3F4F6" />
        <rect x="22" y="48" width="36" height="18" rx="3" fill="#F3F4F6" />
        <rect x="24" y="52" width="32" height="4" fill="#E5E7EB" />
        {/* Puff */}
        <circle cx="40" cy="34" r="18" fill="white" />
        <circle cx="27" cy="33" r="9"  fill="white" />
        <circle cx="53" cy="33" r="9"  fill="white" />
        <rect x="22" y="46" width="36" height="7" fill="white" rx="2" />
        {/* Swaad band */}
        <rect x="34" y="54" width="12" height="10" rx="2" fill="#E85D04" />
        <text x="40" y="62" textAnchor="middle" fontSize="5" fill="white" fontWeight="700">SW</text>
      </svg>
      {/* Steam plumes */}
      <div style={steamStyle(26, 'steam-a')} />
      <div style={steamStyle(37, 'steam-b')} />
      <div style={steamStyle(48, 'steam-c')} />
    </div>
  )
}

// ── SectionDivider ────────────────────────────────────────────
export function SectionDivider() {
  return (
    <div style={{
      height: 2,
      width: 44,
      borderRadius: 1,
      background: 'linear-gradient(90deg,#E85D04,#0096C7,#2D9B5A)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 3s linear infinite',
      marginTop: 6,
    }} />
  )
}