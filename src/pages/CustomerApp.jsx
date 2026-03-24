// ─────────────────────────────────────────────────────────────
//  src/pages/CustomerApp.jsx
//  Entry via ?t=X  →  check existing session  →  intake or menu
//  Real-time cart synced across all phones at the same table.
// ─────────────────────────────────────────────────────────────
import { useState, useEffect, useRef, useCallback } from 'react'
import { useApp } from '../context/AppContext'
import {
  SwaadWordmark, PeacockLogo, VegBadge, SpicyIndicator,
  QtyControl, LegalFooter, MenuSkeleton, Spinner, SectionDivider,
} from '../components/Elements'
import PrepTracker from './PrepTracker'

// ─────────────────────────────────────────────────────────────
//  Intake Form — shown only when no active session for this table
// ─────────────────────────────────────────────────────────────
function IntakeForm({ tableNo, onSessionCreated }) {
  const { createSession } = useApp()
  const [name,     setName]     = useState('')
  const [phone,    setPhone]    = useState('')
  const [whatsapp, setWhatsapp] = useState(true)
  const [busy,     setBusy]     = useState(false)
  const [err,      setErr]      = useState('')

  const valid = name.trim().length > 1 && /^\d{10}$/.test(phone)

  const handleSubmit = async () => {
    if (!valid || busy) return
    setBusy(true)
    setErr('')
    try {
      const sess = await createSession(tableNo, name.trim(), phone)
      onSessionCreated(sess)
    } catch (e) {
      setErr('Could not create session. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg,#1A0A00 0%,#2D1200 50%,#1A1A1A 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: 24, position: 'relative', overflow: 'hidden',
    }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 50% at 50% 80%,rgba(232,93,4,0.13),transparent)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', width: '100%', maxWidth: 400, animation: 'fadeUp 0.4s ease both' }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ animation: 'float 3.5s ease-in-out infinite', display: 'inline-block', marginBottom: 14 }}>
            <PeacockLogo size={64} />
          </div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 30, fontWeight: 700, color: '#FEF9EF', margin: '0 0 4px' }}>
            Swaad <em style={{ color: '#E85D04' }}>Smart</em>
          </h1>
          <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9CA3AF', margin: 0 }}>
            Digital Menu · Table {tableNo}
          </p>
        </div>

        {/* Form card */}
        <div style={{ background: 'rgba(254,249,239,0.92)', backdropFilter: 'blur(18px)', borderRadius: 20, padding: '28px 24px', border: '1px solid rgba(232,93,4,0.14)' }}>
          {/* Name */}
          <label style={labelStyle}>Your Name</label>
          <input
            style={inputStyle}
            placeholder="e.g. Rahul Sharma"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />

          {/* Phone */}
          <label style={{ ...labelStyle, marginTop: 14 }}>Mobile Number</label>
          <input
            style={inputStyle}
            type="tel"
            maxLength={10}
            placeholder="10-digit number"
            value={phone}
            onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />

          {/* WhatsApp toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, padding: '10px 12px', background: 'rgba(45,155,90,0.07)', borderRadius: 10, border: '1px solid rgba(45,155,90,0.18)' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A1A' }}>🟢 WhatsApp Updates</div>
              <div style={{ fontSize: 11, color: '#6B7280', marginTop: 1 }}>Get order status on WhatsApp</div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={whatsapp} onChange={e => setWhatsapp(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>

          {/* Error */}
          {err && <div style={{ marginTop: 10, fontSize: 12, color: '#D62828', background: '#FEE2E2', borderRadius: 8, padding: '8px 12px' }}>{err}</div>}

          {/* CTA */}
          <button
            onClick={handleSubmit}
            disabled={!valid || busy}
            style={{
              width: '100%', marginTop: 20, padding: '14px', fontSize: 15,
              fontFamily: "'Lexend',sans-serif", fontWeight: 600,
              background: valid && !busy ? 'linear-gradient(135deg,#E85D04,#FF6B1A)' : '#ccc',
              color: '#fff', border: 'none', borderRadius: 12, cursor: valid && !busy ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              transition: 'all 0.2s',
            }}
          >
            {busy && <Spinner size={18} color="#fff" />}
            {busy ? 'Opening your table…' : 'Begin Dining Experience →'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 11, color: '#9CA3AF', marginTop: 12, lineHeight: 1.5 }}>
            By continuing, you agree to Swaad's privacy policy.
          </p>
        </div>
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block', fontSize: 11, fontWeight: 600, color: '#4B5563',
  letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6,
}
const inputStyle = {
  width: '100%', boxSizing: 'border-box',
  background: '#fff', border: '1.5px solid #EDE0C4',
  borderRadius: 10, padding: '11px 13px',
  fontFamily: "'Lexend',sans-serif", fontSize: 14, color: '#1A1A1A',
  outline: 'none', transition: 'border-color 0.2s',
}

// ─────────────────────────────────────────────────────────────
//  Cart Drawer
// ─────────────────────────────────────────────────────────────
function CartDrawer({ cart, onClose, onQtyChange, onPlace, total }) {
  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(26,26,26,0.55)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}
    >
      <div style={{
        width: '100%', background: '#fff', borderRadius: '20px 20px 0 0',
        maxHeight: '82vh', display: 'flex', flexDirection: 'column',
        animation: 'slideUp 0.35s cubic-bezier(.34,1.56,.64,1) both',
      }}>
        {/* Handle */}
        <div style={{ width: 40, height: 4, background: '#EDE0C4', borderRadius: 2, margin: '14px auto 0' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px 12px', borderBottom: '1px solid #EDE0C4' }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700 }}>Your Order</div>
          <button onClick={onClose} style={{ background: '#F5EDD8', border: 'none', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>

        {/* Items */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {cart.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#9CA3AF' }}>Your cart is empty</div>
          )}
          {cart.map(item => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderBottom: '1px solid #F5EDD8' }}>
              <VegBadge veg={item.is_veg} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#1A1A1A' }}>{item.item_name}</div>
                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 1 }}>
                  ₹{item.price} × {item.qty} = <strong style={{ color: '#1A1A1A' }}>₹{(item.price * item.qty).toFixed(0)}</strong>
                </div>
              </div>
              <QtyControl
                qty={item.qty}
                onMinus={() => onQtyChange(item.id, -1)}
                onPlus={() => onQtyChange(item.id, +1)}
              />
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 20px 24px', borderTop: '1px solid #EDE0C4', background: '#FEF9EF' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
            <span>Total</span>
            <span style={{ color: '#E85D04' }}>₹{total.toFixed(0)}</span>
          </div>
          <button
            onClick={onPlace}
            disabled={cart.length === 0}
            style={{ width: '100%', padding: 14, fontSize: 15, fontFamily: "'Lexend',sans-serif", fontWeight: 600, background: 'linear-gradient(135deg,#E85D04,#FF6B1A)', color: '#fff', border: 'none', borderRadius: 12, cursor: 'pointer' }}
          >
            🚀 Place Order
          </button>
          <p style={{ textAlign: 'center', fontSize: 11, color: '#9CA3AF', margin: '10px 0 0' }}>
            Orders once placed cannot be cancelled.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Push notification banner (from manager)
// ─────────────────────────────────────────────────────────────
function PushBanner({ message, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 7000)
    return () => clearTimeout(t)
  }, [onDismiss])

  return (
    <div style={{
      position: 'fixed', top: 16, left: 16, right: 16, zIndex: 300,
      background: '#1A1A1A', color: '#fff', borderRadius: 14,
      padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'center',
      boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
      animation: 'slideDown 0.35s ease both',
    }}>
      <span style={{ fontSize: 22 }}>🍽️</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#E85D04', marginBottom: 2 }}>Kitchen Update</div>
        <div style={{ fontSize: 13 }}>{message}</div>
      </div>
      <button onClick={onDismiss} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: 28, height: 28, borderRadius: '50%', cursor: 'pointer', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Active order floating pill (shows when an order is in progress)
// ─────────────────────────────────────────────────────────────
function ActiveOrderPill({ items, onView }) {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const STATUS_ORDER = ['received', 'prepping', 'cooking', 'plating', 'ready']
  const stageIdx = items.reduce((m, i) => {
    const idx = STATUS_ORDER.indexOf(i.status)
    return idx > m ? idx : m
  }, 0)
  const emojis = ['📋', '🔪', '🔥', '🍽️', '✅']
  const m = Math.floor(elapsed / 60), s = elapsed % 60

  return (
    <button
      onClick={onView}
      style={{
        background: 'linear-gradient(135deg,#1A1A1A,#2D1000)',
        border: 'none', borderRadius: 50, color: '#fff',
        padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 12,
        cursor: 'pointer', fontFamily: "'Lexend',sans-serif",
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        animation: 'slideUp 0.4s cubic-bezier(.34,1.56,.64,1) both',
      }}
    >
      <span style={{ fontSize: 18, animation: 'pulse 2s ease-in-out infinite' }}>{emojis[stageIdx]}</span>
      <div style={{ textAlign: 'left' }}>
        <div style={{ fontSize: 10, opacity: 0.6 }}>Order in progress</div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{String(m).padStart(2,'0')}:{String(s).padStart(2,'0')} elapsed</div>
      </div>
      <span style={{ opacity: 0.6 }}>›</span>
    </button>
  )
}

// ─────────────────────────────────────────────────────────────
//  Main CustomerApp
// ─────────────────────────────────────────────────────────────
export default function CustomerApp({ tableNo }) {
  const {
    sessions, orderItems,
    menu, menuLoading, menuError,
    addOrderItems, setTableBilling, notifications,
  } = useApp()

  const [session,    setSession]    = useState(null)
  const [showIntake, setShowIntake] = useState(false)
  const [view,       setView]       = useState('menu')   // menu | prep
  const [cart,       setCart]       = useState([])
  const [cartOpen,   setCartOpen]   = useState(false)
  const [activeCat,  setActiveCat]  = useState('')
  const [pushMsg,    setPushMsg]    = useState(null)
  const [busyOrder,  setBusyOrder]  = useState(false)
  const catRefs = useRef({})

  // ── Resolve session ─────────────────────────────────────────
  useEffect(() => {
    const existing = sessions[tableNo]
    if (existing && existing.status !== 'closed') {
      setSession(existing)
      setShowIntake(false)
    } else {
      setShowIntake(true)
    }
  }, [sessions, tableNo])

  // ── Set first category as active once menu loads ────────────
  useEffect(() => {
    const cats = Object.keys(menu)
    if (cats.length > 0 && !activeCat) setActiveCat(cats[0])
  }, [menu, activeCat])

  // ── Push notification listener ──────────────────────────────
  useEffect(() => {
    const last = notifications
      .find(n => n.type === 'push' && (n.target_table === tableNo || n.target_table === null))
    if (last && last.id !== pushMsg?.id) setPushMsg(last)
  }, [notifications, tableNo])

  // ── Cart helpers ────────────────────────────────────────────
  const addToCart = useCallback((item) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id)
      if (existing) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c)
      return [...prev, { ...item, qty: 1 }]
    })
  }, [])

  const updateQty = useCallback((id, delta) => {
    setCart(prev =>
      prev
        .map(c => c.id === id ? { ...c, qty: c.qty + delta } : c)
        .filter(c => c.qty > 0)
    )
  }, [])

  const placeOrder = async () => {
    if (!session || cart.length === 0 || busyOrder) return
    setBusyOrder(true)
    try {
      await addOrderItems(session.id, cart.map(ci => ({
        item_name: ci.item_name,
        quantity:  ci.qty,
        rate:      ci.price,
        notes:     '',
      })))
      setCart([])
      setCartOpen(false)
      setView('prep')
    } catch (e) {
      console.error('[placeOrder]', e)
      alert('Order failed — please try again.')
    } finally {
      setBusyOrder(false)
    }
  }

  // ── Derived ─────────────────────────────────────────────────
  const currentItems = session ? (orderItems[session.id] ?? []) : []
  const cartTotal    = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const cartCount    = cart.reduce((s, i) => s + i.qty, 0)
  const categories   = Object.keys(menu)

  // ── Routing ─────────────────────────────────────────────────
  if (showIntake) {
    return <IntakeForm tableNo={tableNo} onSessionCreated={sess => { setSession(sess); setShowIntake(false) }} />
  }

  if (view === 'prep') {
    return (
      <PrepTracker
        items={currentItems}
        session={session}
        tableNo={tableNo}
        onBack={() => setView('menu')}
        onBillRequest={async () => { await setTableBilling(tableNo); setView('menu') }}
      />
    )
  }

  // ── Menu view ────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#FEF9EF', paddingBottom: 100 }}>

      {/* Push banner */}
      {pushMsg && (
        <PushBanner
          message={pushMsg.message}
          onDismiss={() => setPushMsg(null)}
        />
      )}

      {/* Sticky header */}
      <div style={{ background: 'rgba(254,249,239,0.95)', backdropFilter: 'blur(14px)', borderBottom: '1px solid #EDE0C4', padding: '11px 16px', position: 'sticky', top: 0, zIndex: 50, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SwaadWordmark size="sm" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: '#6B7280', fontWeight: 500 }}>Table {tableNo}</span>
          {currentItems.length > 0 && (
            <button
              onClick={() => setView('prep')}
              style={{ background: 'rgba(232,93,4,0.08)', border: '1px solid rgba(232,93,4,0.22)', color: '#E85D04', borderRadius: 8, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Track Order
            </button>
          )}
        </div>
      </div>

      {/* Hero banner */}
      <div style={{ background: 'linear-gradient(135deg,#1A0A00 0%,#2D1200 60%,#1A1A1A 100%)', padding: '26px 20px 22px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 85% 50%,rgba(232,93,4,0.16) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(254,249,239,0.55)', marginBottom: 5 }}>Welcome to</div>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: '#FEF9EF', margin: '0 0 6px', lineHeight: 1.25 }}>
            Swaad Family<br /><em style={{ color: '#E85D04' }}>Restaurant</em>
          </h2>
          <div style={{ fontSize: 12, color: 'rgba(254,249,239,0.5)' }}>
            👤 {session?.customer_name}
          </div>
        </div>
        <div style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', animation: 'float 3.5s ease-in-out infinite' }}>
          <PeacockLogo size={58} />
        </div>
      </div>

      {/* Category tab strip */}
      {!menuLoading && categories.length > 0 && (
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '10px 16px', borderBottom: '1px solid #EDE0C4', scrollbarWidth: 'none', background: '#FEF9EF', position: 'sticky', top: 57, zIndex: 40 }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setActiveCat(cat)
                catRefs.current[cat]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              style={{
                flexShrink: 0, border: '1.5px solid', cursor: 'pointer',
                borderColor: activeCat === cat ? '#E85D04' : '#EDE0C4',
                background:  activeCat === cat ? '#E85D04' : 'transparent',
                color:       activeCat === cat ? '#fff'    : '#1A1A1A',
                borderRadius: 24, padding: '7px 16px', fontSize: 13,
                fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Error state */}
      {menuError && (
        <div style={{ margin: '20px 16px', padding: 16, background: '#FEE2E2', borderRadius: 12, color: '#DC2626', fontSize: 13 }}>
          ⚠️ Menu unavailable: {menuError}
        </div>
      )}

      {/* Menu skeleton */}
      {menuLoading && <MenuSkeleton />}

      {/* Menu items grouped by category */}
      {!menuLoading && categories.map(cat => {
        const items = menu[cat] ?? []
        if (items.length === 0) return null
        return (
          <div key={cat} ref={el => { catRefs.current[cat] = el }}>
            {/* Category heading */}
            <div style={{ padding: '18px 16px 4px', background: 'linear-gradient(to bottom,#F5EDD8,transparent)' }}>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 19, fontWeight: 700, color: '#1A1A1A', margin: 0 }}>
                {cat}
              </h3>
              <SectionDivider />
            </div>

            {/* Item cards */}
            {items.map(item => {
              const cartItem = cart.find(c => c.id === item.id)
              const qty      = cartItem?.qty ?? 0
              return (
                <div
                  key={item.id}
                  style={{
                    margin: '0 16px 12px', padding: 14,
                    background: '#fff', borderRadius: 14,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.055)',
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    opacity: item.is_available ? 1 : 0.48,
                    border: '1px solid rgba(232,93,4,0.07)',
                    position: 'relative',
                    transition: 'box-shadow 0.15s',
                  }}
                >
                  {item.is_popular && (
                    <div style={{ position: 'absolute', top: 10, left: 10, background: '#E85D04', color: '#fff', fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', borderRadius: 4, padding: '2px 7px', textTransform: 'uppercase' }}>
                      Popular
                    </div>
                  )}

                  <div style={{ flex: 1, paddingTop: item.is_popular ? 14 : 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <VegBadge veg={item.is_veg} />
                      <span style={{ fontWeight: 600, fontSize: 14, color: '#1A1A1A' }}>{item.item_name}</span>
                      <SpicyIndicator level={item.spicy_level} />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                      <span style={{ fontWeight: 700, fontSize: 16, color: '#1A1A1A' }}>₹{item.price}</span>

                      {!item.is_available ? (
                        <span style={{ background: '#FEE2E2', color: '#DC2626', fontSize: 11, borderRadius: 6, padding: '4px 10px', fontWeight: 500 }}>Unavailable</span>
                      ) : qty === 0 ? (
                        <button
                          onClick={() => addToCart(item)}
                          style={{ background: 'rgba(232,93,4,0.08)', border: '1.5px dashed #E85D04', color: '#E85D04', borderRadius: 8, width: 32, height: 32, fontSize: 22, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                        >
                          +
                        </button>
                      ) : (
                        <QtyControl qty={qty} onMinus={() => updateQty(item.id, -1)} onPlus={() => updateQty(item.id, +1)} />
                      )}
                    </div>
                  </div>

                  {/* Image placeholder / real image */}
                  <div style={{ width: 80, height: 80, borderRadius: 12, flexShrink: 0, overflow: 'hidden', background: 'linear-gradient(135deg,#F5EDD8,#EDE0C4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>
                    {item.image_url
                      ? <img src={item.image_url} alt={item.item_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : '🍽️'
                    }
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}

      {!menuLoading && <LegalFooter />}

      {/* Floating cart pill */}
      {cartCount > 0 && !cartOpen && (
        <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 100 }}>
          <button
            onClick={() => setCartOpen(true)}
            style={{
              background: 'linear-gradient(135deg,#E85D04,#FF6B1A)',
              border: 'none', borderRadius: 50, color: '#fff',
              padding: '14px 28px', fontSize: 14,
              fontFamily: "'Lexend',sans-serif", fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
              boxShadow: '0 8px 32px rgba(232,93,4,0.42)',
              animation: 'slideUp 0.4s cubic-bezier(.34,1.56,.64,1) both',
            }}
          >
            <span style={{ background: 'rgba(255,255,255,0.22)', borderRadius: 50, width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{cartCount}</span>
            View Cart
            <span style={{ fontWeight: 700 }}>₹{cartTotal.toFixed(0)}</span>
          </button>
        </div>
      )}

      {/* Active order pill (when no cart and order exists) */}
      {currentItems.length > 0 && cartCount === 0 && !cartOpen && (
        <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 100 }}>
          <ActiveOrderPill items={currentItems} onView={() => setView('prep')} />
        </div>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <CartDrawer
          cart={cart}
          onClose={() => setCartOpen(false)}
          onQtyChange={updateQty}
          onPlace={placeOrder}
          total={cartTotal}
        />
      )}
    </div>
  )
}