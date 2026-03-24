// ─────────────────────────────────────────────────────────────
//  src/pages/ManagerDashboard.jsx
//  3-pane manager command center:
//    Left  — QR generator + menu availability toggles
//    Center — 30-table grid
//    Right  — live notification stream
//  Modals: Final Summary + Push Update sender
// ─────────────────────────────────────────────────────────────
import { useState, useCallback } from 'react'
import { useApp } from '../context/AppContext'
import { SwaadWordmark, LegalFooter, Spinner } from '../components/Elements'

// ─────────────────────────────────────────────────────────────
//  QR Generator
// ─────────────────────────────────────────────────────────────
function QRPanel() {
  const [input, setInput] = useState('')
  const url = input ? `${window.location.origin}${window.location.pathname}?t=${input}` : ''

  return (
    <div style={{ padding: '14px 14px 0' }}>
      <SidebarLabel>QR Generator</SidebarLabel>
      <div style={{ display: 'flex', gap: 7, marginBottom: 8 }}>
        <input
          placeholder="Table #"
          value={input}
          onChange={e => setInput(e.target.value.replace(/\D/g, ''))}
          style={darkInputStyle}
        />
        <button
          onClick={() => url && window.open(url, '_blank')}
          style={orangeSmallBtn}
        >
          Open
        </button>
      </div>
      {url && (
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 12, border: '1px solid rgba(255,255,255,0.07)', marginBottom: 12, textAlign: 'center' }}>
          <div style={{ background: '#FEF9EF', borderRadius: 8, width: 88, height: 88, margin: '0 auto 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <span style={{ fontSize: 26 }}>📱</span>
            <span style={{ fontSize: 9, color: '#9CA3AF' }}>Table {input}</span>
          </div>
          <a href={url} target="_blank" rel="noreferrer" style={{ color: '#E85D04', fontSize: 11, textDecoration: 'none', fontWeight: 500 }}>↗ Open / Download</a>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Menu Availability Toggles — reads from Supabase via context
// ─────────────────────────────────────────────────────────────
function MenuToggles() {
  const { menu, menuLoading, toggleMenuAvail } = useApp()
  const [busy, setBusy] = useState(null)  // itemId being toggled

  const handleToggle = async (item) => {
    if (busy) return
    setBusy(item.id)
    try {
      await toggleMenuAvail(item.id, item.is_available)
    } catch (e) {
      console.error('[toggleMenuAvail]', e)
    } finally {
      setBusy(null)
    }
  }

  if (menuLoading) return <div style={{ padding: '10px 14px', fontSize: 12, color: 'rgba(254,249,239,0.3)' }}>Loading menu…</div>

  return (
    <div style={{ padding: '0 14px 14px' }}>
      <SidebarLabel style={{ marginTop: 8 }}>Menu Availability</SidebarLabel>
      {Object.entries(menu).map(([cat, items]) => (
        <div key={cat}>
          <div style={{ fontSize: 10, color: 'rgba(254,249,239,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 10, marginBottom: 5 }}>{cat}</div>
          {items.map(item => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ fontSize: 11.5, color: item.is_available ? 'rgba(254,249,239,0.78)' : 'rgba(254,249,239,0.28)', flex: 1, lineHeight: 1.35 }}>
                {item.item_name}
              </span>
              {busy === item.id
                ? <Spinner size={16} color="#E85D04" />
                : (
                  <label className="toggle" style={{ flexShrink: 0, marginLeft: 8 }}>
                    <input type="checkbox" checked={!!item.is_available} onChange={() => handleToggle(item)} />
                    <span className="toggle-slider" />
                  </label>
                )
              }
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Single Table Card
// ─────────────────────────────────────────────────────────────
function TableCard({ tableNo, onSelect }) {
  const { sessions, orderItems } = useApp()
  const sess   = sessions[tableNo]
  const status = !sess ? 'empty' : sess.status === 'billing' ? 'billing' : 'occupied'
  const items  = sess ? (orderItems[sess.id] ?? []) : []
  const total  = items.reduce((s, i) => s + i.rate * i.quantity, 0)

  const palette = {
    empty:    { bg: 'rgba(255,255,255,0.035)', border: 'rgba(255,255,255,0.07)',  dot: '#4B5563'  },
    occupied: { bg: 'rgba(232,93,4,0.11)',      border: 'rgba(232,93,4,0.38)',    dot: '#E85D04'  },
    billing:  { bg: 'rgba(0,150,199,0.13)',      border: 'rgba(0,150,199,0.42)',  dot: '#0096C7'  },
  }
  const p = palette[status]

  return (
    <div
      onClick={() => status !== 'empty' && onSelect(tableNo)}
      style={{
        background: p.bg, border: `1px solid ${p.border}`,
        borderRadius: 14, padding: '12px 10px', textAlign: 'center',
        cursor: status !== 'empty' ? 'pointer' : 'default',
        transition: 'transform 0.15s, box-shadow 0.15s',
        boxShadow: status !== 'empty' ? '0 3px 14px rgba(232,93,4,0.1)' : 'none',
        userSelect: 'none',
      }}
      onMouseEnter={e => { if (status !== 'empty') { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(232,93,4,0.18)' } }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = status !== 'empty' ? '0 3px 14px rgba(232,93,4,0.1)' : 'none' }}
    >
      {/* Status dot + label */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginBottom: 5 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: p.dot, animation: status !== 'empty' ? 'pulse 2s infinite' : 'none' }} />
        <span style={{ fontSize: 8.5, color: 'rgba(254,249,239,0.42)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{status}</span>
      </div>

      {/* Table number */}
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 21, fontWeight: 700, color: status === 'empty' ? 'rgba(254,249,239,0.2)' : '#FEF9EF', lineHeight: 1 }}>
        T{tableNo}
      </div>

      {sess && (
        <>
          <div style={{ fontSize: 10, color: 'rgba(254,249,239,0.55)', marginTop: 3, fontWeight: 500 }}>{sess.customer_name?.split(' ')[0]}</div>
          <div style={{ fontSize: 11, color: '#E85D04', fontWeight: 700, marginTop: 1 }}>₹{total.toFixed(0)}</div>
        </>
      )}
      {status === 'billing' && (
        <div style={{ marginTop: 4, fontSize: 9, color: '#0096C7', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', animation: 'pulse 1.5s infinite' }}>BILL REQ</div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Final Summary Modal — Petpooja handoff
// ─────────────────────────────────────────────────────────────
function FinalSummaryModal({ tableNo, onClose }) {
  const { sessions, orderItems, closeTable } = useApp()
  const session = sessions[tableNo]
  const items   = session ? (orderItems[session.id] ?? []) : []
  const total   = items.reduce((s, i) => s + i.rate * i.quantity, 0)
  const [busy,  setBusy] = useState(false)

  if (!session) return null

  const handleMasterClose = async () => {
    if (busy) return
    setBusy(true)
    try {
      await closeTable(tableNo)
      onClose()
    } catch (e) {
      console.error('[closeTable]', e)
      setBusy(false)
    }
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, animation: 'fadeIn 0.2s ease' }}
    >
      <div style={{ background: '#FEF9EF', borderRadius: 22, width: '100%', maxWidth: 470, overflow: 'hidden', boxShadow: '0 28px 90px rgba(0,0,0,0.35)', animation: 'fadeUp 0.3s ease both' }}>

        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg,#1A1A1A,#2D1000)', padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", color: '#FEF9EF', fontSize: 19, fontWeight: 700 }}>Final Summary</div>
            <div style={{ fontSize: 11, color: 'rgba(254,249,239,0.48)', marginTop: 2 }}>Table {tableNo} · For Petpooja POS Entry</div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>

        <div style={{ padding: '18px 22px' }}>
          {/* Customer info */}
          <div style={{ background: 'rgba(232,93,4,0.07)', border: '1px solid rgba(232,93,4,0.16)', borderRadius: 12, padding: '12px 14px', marginBottom: 14 }}>
            <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9CA3AF', fontWeight: 600, marginBottom: 8 }}>Customer Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px', fontSize: 13 }}>
              {[
                ['Name',    session.customer_name],
                ['Phone',   `+91 ${session.phone}`],
                ['Members', (session.members ?? []).length || 1],
                ['Status',  session.status],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 10, color: '#9CA3AF', marginBottom: 1 }}>{label}</div>
                  <div style={{ fontWeight: 600, color: label === 'Status' ? (session.status === 'billing' ? '#0096C7' : '#E85D04') : '#1A1A1A', textTransform: 'capitalize' }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Order items */}
          <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9CA3AF', fontWeight: 600, marginBottom: 8 }}>Order Items</div>
          <div style={{ maxHeight: 210, overflowY: 'auto', marginBottom: 12, borderRadius: 10, border: '1px solid #EDE0C4' }}>
            {items.length === 0
              ? <div style={{ textAlign: 'center', padding: 18, color: '#9CA3AF', fontSize: 13 }}>No items recorded</div>
              : items.map((item, i) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 12px', borderBottom: i < items.length - 1 ? '1px solid #F5EDD8' : 'none', background: i % 2 === 0 ? '#fff' : '#FDFAF5' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 13, color: '#1A1A1A' }}>{item.item_name}</div>
                    {item.notes && <div style={{ fontSize: 11, color: '#9CA3AF' }}>Note: {item.notes}</div>}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
                    <div style={{ fontSize: 12, color: '#6B7280' }}>×{item.quantity}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#E85D04' }}>₹{(item.rate * item.quantity).toFixed(0)}</div>
                  </div>
                </div>
              ))
            }
          </div>

          {/* Grand total */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '2px solid #1A1A1A', marginBottom: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 16 }}>Grand Total</span>
            <span style={{ fontWeight: 700, fontSize: 22, color: '#E85D04' }}>₹{total.toFixed(0)}</span>
          </div>

          {/* Petpooja reminder */}
          <div style={{ background: 'rgba(0,150,199,0.07)', border: '1px solid rgba(0,150,199,0.22)', borderRadius: 9, padding: '10px 12px', fontSize: 12, color: '#0369A1', marginBottom: 16 }}>
            💡 Enter the items above manually in <strong>Petpooja POS</strong> before clicking Master Close.
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onClose}
              style={{ flex: 1, background: 'transparent', border: '1.5px solid #E85D04', color: '#E85D04', borderRadius: 10, padding: 12, fontFamily: 'inherit', fontWeight: 500, fontSize: 14, cursor: 'pointer' }}
            >
              Keep Open
            </button>
            <button
              onClick={handleMasterClose}
              disabled={busy}
              style={{ flex: 1, background: busy ? '#ccc' : 'linear-gradient(135deg,#D62828,#EF4444)', color: '#fff', border: 'none', borderRadius: 10, padding: 12, fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: busy ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              {busy && <Spinner size={16} color="#fff" />}
              ⚡ Master Close
            </button>
          </div>
          <p style={{ textAlign: 'center', fontSize: 11, color: '#D62828', marginTop: 10, fontWeight: 500 }}>
            ⚠ Master Close marks this session as closed in Supabase.
          </p>
        </div>
        <LegalFooter />
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Push Update Modal — send message to one or all tables
// ─────────────────────────────────────────────────────────────
function PushModal({ onClose }) {
  const { sessions, pushNotification } = useApp()
  const [msg,    setMsg]    = useState('')
  const [target, setTarget] = useState('all')
  const [busy,   setBusy]   = useState(false)
  const [done,   setDone]   = useState(false)

  const handleSend = async () => {
    if (!msg.trim() || busy) return
    setBusy(true)
    try {
      if (target === 'all') {
        // Send to all active tables
        const tableNos = Object.values(sessions).map(s => s.table_no)
        for (const t of tableNos) await pushNotification(msg.trim(), t)
      } else {
        await pushNotification(msg.trim(), Number(target))
      }
      setDone(true)
      setTimeout(onClose, 1200)
    } catch (e) {
      console.error('[pushNotification]', e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
    >
      <div style={{ background: '#1A1A1A', borderRadius: 20, padding: 26, width: '100%', maxWidth: 440, border: '1px solid rgba(232,93,4,0.22)', animation: 'fadeUp 0.3s ease both' }}>
        <div style={{ fontFamily: "'Playfair Display',serif", color: '#FEF9EF', fontSize: 19, fontWeight: 700, marginBottom: 4 }}>📢 Push Update</div>
        <div style={{ fontSize: 12, color: 'rgba(254,249,239,0.45)', marginBottom: 18 }}>Message appears on customer screens instantly</div>

        {/* Target selector */}
        <select
          value={target}
          onChange={e => setTarget(e.target.value)}
          style={{ ...darkInputStyle, marginBottom: 12 }}
        >
          <option value="all">All active tables</option>
          {Object.values(sessions).map(s => (
            <option key={s.id} value={s.table_no}>Table {s.table_no} — {s.customer_name}</option>
          ))}
        </select>

        {/* Message */}
        <textarea
          value={msg}
          onChange={e => setMsg(e.target.value)}
          placeholder="e.g. Your biryani is almost ready — 5 more minutes!"
          style={{ ...darkInputStyle, minHeight: 88, resize: 'none', fontFamily: 'inherit', lineHeight: 1.5, marginBottom: 16 }}
        />

        {done && <div style={{ textAlign: 'center', color: '#10B981', fontSize: 14, marginBottom: 12 }}>✅ Sent successfully!</div>}

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(254,249,239,0.6)', borderRadius: 10, padding: 12, fontFamily: 'inherit', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button
            onClick={handleSend}
            disabled={!msg.trim() || busy}
            style={{ flex: 1, background: msg.trim() && !busy ? 'linear-gradient(135deg,#E85D04,#FF6B1A)' : '#555', color: '#fff', border: 'none', borderRadius: 10, padding: 12, fontFamily: 'inherit', fontWeight: 600, fontSize: 13, cursor: msg.trim() && !busy ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            {busy && <Spinner size={14} color="#fff" />}
            Send Now →
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Notification Stream (right sidebar)
// ─────────────────────────────────────────────────────────────
function NotifStream() {
  const { notifications } = useApp()

  const age = ts => {
    const s = Math.round((Date.now() - new Date(ts).getTime()) / 1000)
    if (s < 60)   return `${s}s`
    if (s < 3600) return `${Math.floor(s / 60)}m`
    return `${Math.floor(s / 3600)}h`
  }

  const borderColor = { order: '#E85D04', billing: '#0096C7', alert: '#D62828', info: '#2D9B5A', push: '#8B5CF6' }

  return (
    <>
      <div style={{ padding: '12px 14px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: '#1A1A1A', zIndex: 1, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <span style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(254,249,239,0.38)', fontWeight: 600 }}>Live Feed</span>
        <span style={{ background: '#E85D04', color: '#fff', borderRadius: 20, fontSize: 10, fontWeight: 700, padding: '2px 8px' }}>{notifications.length}</span>
      </div>
      <div style={{ fontSize: 10, color: 'rgba(254,249,239,0.2)', padding: '4px 14px 8px' }}>TTL: 3 days</div>
      {notifications.length === 0 && (
        <div style={{ padding: 24, textAlign: 'center', color: 'rgba(254,249,239,0.28)', fontSize: 13 }}>All quiet ✨</div>
      )}
      {notifications.map((n, i) => (
        <div
          key={n.id}
          style={{ padding: '9px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)', borderLeft: `3px solid ${borderColor[n.type] ?? '#6B7280'}`, animation: 'fadeUp 0.3s ease both', animationDelay: `${i * 0.04}s` }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'rgba(254,249,239,0.8)', lineHeight: 1.5, flex: 1 }}>{n.message}</span>
            <span style={{ fontSize: 10, color: 'rgba(254,249,239,0.25)', flexShrink: 0 }}>{age(n.created_at)}</span>
          </div>
          <div style={{ fontSize: 10, color: 'rgba(254,249,239,0.28)', marginTop: 2, textTransform: 'capitalize' }}>{n.type}</div>
        </div>
      ))}
    </>
  )
}

// ─────────────────────────────────────────────────────────────
//  Shared style helpers
// ─────────────────────────────────────────────────────────────
const darkInputStyle = {
  width: '100%', boxSizing: 'border-box',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 9, padding: '9px 12px',
  fontFamily: "'Lexend',sans-serif", fontSize: 13,
  color: '#FEF9EF', outline: 'none',
}
const orangeSmallBtn = {
  background: 'linear-gradient(135deg,#E85D04,#FF6B1A)', color: '#fff',
  border: 'none', borderRadius: 8, padding: '8px 14px',
  fontSize: 12, fontWeight: 600, cursor: 'pointer', flexShrink: 0,
  fontFamily: "'Lexend',sans-serif",
}
function SidebarLabel({ children, style: override }) {
  return (
    <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(254,249,239,0.38)', fontWeight: 600, marginBottom: 10, ...override }}>
      {children}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Main ManagerDashboard
// ─────────────────────────────────────────────────────────────
export default function ManagerDashboard({ onExit }) {
  const { sessions } = useApp()
  const [selectedTable,   setSelectedTable]   = useState(null)
  const [showFinalModal,  setShowFinalModal]  = useState(false)
  const [showPushModal,   setShowPushModal]   = useState(false)

  const occupied = Object.values(sessions).length
  const billing  = Object.values(sessions).filter(s => s.status === 'billing').length

  const handleTableClick = useCallback((tableNo) => {
    setSelectedTable(tableNo)
    setShowFinalModal(true)
  }, [])

  return (
    <div style={{ height: '100vh', background: '#0E0E0E', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Top Navbar ── */}
      <div style={{ background: '#1A1A1A', borderBottom: '1px solid rgba(232,93,4,0.18)', padding: '11px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, zIndex: 50 }}>
        <SwaadWordmark dark size="sm" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Live indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(45,155,90,0.14)', border: '1px solid rgba(45,155,90,0.28)', borderRadius: 20, padding: '5px 13px' }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#2D9B5A', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 12, color: '#6EE7B7', fontWeight: 500 }}>Live</span>
          </div>
          <button style={orangeSmallBtn} onClick={() => setShowPushModal(true)}>📢 Push Update</button>
          {onExit && (
            <button
              onClick={onExit}
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.14)', color: 'rgba(254,249,239,0.55)', borderRadius: 8, padding: '7px 14px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              ← Exit
            </button>
          )}
        </div>
      </div>

      {/* ── 3-pane body ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* LEFT SIDEBAR */}
        <div style={{ width: 250, flexShrink: 0, background: '#1A1A1A', borderRight: '1px solid rgba(232,93,4,0.14)', overflowY: 'auto' }}>
          <QRPanel />
          <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '10px 0' }} />
          <MenuToggles />
        </div>

        {/* CENTER — 30-table grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, background: '#111' }}>
          {/* Stats */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", color: '#FEF9EF', fontSize: 21, fontWeight: 700, margin: '0 0 3px' }}>Table Overview</h2>
              <div style={{ fontSize: 12, color: 'rgba(254,249,239,0.38)' }}>{occupied} occupied · {billing} billing</div>
            </div>
            {/* Legend */}
            <div style={{ display: 'flex', gap: 14 }}>
              {[['rgba(255,255,255,0.04)','rgba(255,255,255,0.14)','Empty'], ['rgba(232,93,4,0.18)','#E85D04','Occupied'], ['rgba(0,150,199,0.18)','#0096C7','Billing']].map(([bg,border,label]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: bg, border: `1px solid ${border}` }} />
                  <span style={{ fontSize: 10, color: 'rgba(254,249,239,0.42)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(100px,1fr))', gap: 10 }}>
            {Array.from({ length: 30 }, (_, i) => i + 1).map(t => (
              <TableCard key={t} tableNo={t} onSelect={handleTableClick} />
            ))}
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div style={{ width: 265, flexShrink: 0, background: '#1A1A1A', borderLeft: '1px solid rgba(232,93,4,0.14)', overflowY: 'auto' }}>
          <NotifStream />
        </div>
      </div>

      {/* Modals */}
      {showFinalModal && selectedTable && (
        <FinalSummaryModal
          tableNo={selectedTable}
          onClose={() => { setShowFinalModal(false); setSelectedTable(null) }}
        />
      )}
      {showPushModal && (
        <PushModal onClose={() => setShowPushModal(false)} />
      )}
    </div>
  )
}