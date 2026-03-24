// ─────────────────────────────────────────────────────────────
//  src/pages/PrepTracker.jsx
//  Live prep screen — 5-stage tracker, count-up timer,
//  Chef Hat animation, bill request CTA.
// ─────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react'
import { ChefHatAnimation, LegalFooter } from '../components/Elements'

// Ordered stages
const STAGES = [
  { id: 'received', label: 'Order Received',      icon: '📋', color: '#6B7280' },
  { id: 'prepping', label: 'Ingredients Prepped', icon: '🔪', color: '#F59E0B' },
  { id: 'cooking',  label: 'On the Fire',         icon: '🔥', color: '#EF4444' },
  { id: 'plating',  label: 'Plating Up',          icon: '🍽️', color: '#8B5CF6' },
  { id: 'ready',    label: 'Ready to Serve!',     icon: '✅', color: '#10B981' },
]
const STAGE_IDS = STAGES.map(s => s.id)

export default function PrepTracker({ items, session, tableNo, onBack, onBillRequest }) {
  const [elapsed,  setElapsed]  = useState(0)
  const [stageIdx, setStageIdx] = useState(0)
  const [billDone, setBillDone] = useState(false)
  const [busyBill, setBusyBill] = useState(false)

  // ── Count-up timer ──────────────────────────────────────────
  useEffect(() => {
    // Start from the session's creation timestamp if available
    const base = session?.created_at ? new Date(session.created_at).getTime() : Date.now()
    const tick = () => setElapsed(Math.floor((Date.now() - base) / 1000))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [session])

  // ── Derive stage from live item statuses ────────────────────
  useEffect(() => {
    if (items.length === 0) return
    const maxIdx = items.reduce((m, item) => {
      const idx = STAGE_IDS.indexOf(item.status)
      return idx > m ? idx : m
    }, 0)
    setStageIdx(maxIdx)
  }, [items])

  const mins     = Math.floor(elapsed / 60)
  const secs     = elapsed % 60
  const pct      = Math.round(((stageIdx + 1) / STAGES.length) * 100)
  const allReady = items.length > 0 && items.every(i => i.status === 'ready')

  const handleBillRequest = async () => {
    if (busyBill) return
    setBusyBill(true)
    try {
      await onBillRequest()
      setBillDone(true)
    } catch (e) {
      console.error('[bill request]', e)
    } finally {
      setBusyBill(false)
    }
  }

  const statusColor = { received: '#9CA3AF', prepping: '#F59E0B', cooking: '#EF4444', plating: '#8B5CF6', ready: '#10B981' }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 150, overflowY: 'auto' }}>
      {/* Dark textured background */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        background: 'linear-gradient(160deg,#1A0A00 0%,#2D1200 45%,#1A1A1A 100%)',
        overflow: 'hidden',
      }}>
        {/* Pattern overlay */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(45deg,transparent,transparent 40px,rgba(232,93,4,0.025) 40px,rgba(232,93,4,0.025) 80px)', animation: 'pulse 5s ease-in-out infinite' }} />
        {/* Radial glow */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 55% at 50% 85%,rgba(232,93,4,0.11) 0%,transparent 70%)' }} />
      </div>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', paddingBottom: 40 }}>

        {/* Nav */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px' }}>
          <button
            onClick={onBack}
            style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}
          >
            ← Menu
          </button>
          <span style={{ color: 'rgba(254,249,239,0.6)', fontSize: 12, fontWeight: 500 }}>Table {tableNo}</span>
        </div>

        {/* Chef hat */}
        <div style={{ textAlign: 'center', padding: '18px 0 10px' }}>
          <ChefHatAnimation />
          <h2 style={{ fontFamily: "'Playfair Display',serif", color: '#FEF9EF', fontSize: 25, fontWeight: 700, marginTop: 14, marginBottom: 4 }}>
            {allReady ? '🎉 Your Food is Ready!' : 'Crafting Your Meal'}
          </h2>
          <p style={{ color: 'rgba(254,249,239,0.58)', fontSize: 13, margin: 0 }}>
            {allReady ? 'Bon appétit!' : STAGES[stageIdx]?.label}
          </p>
        </div>

        {/* Timer */}
        <div style={{ textAlign: 'center', margin: '18px 0' }}>
          <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(8px)', borderRadius: 18, padding: '12px 30px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontFamily: "'Lexend',sans-serif", color: '#FEF9EF', fontSize: 34, fontWeight: 700, letterSpacing: '0.06em' }}>
              {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
            </span>
          </div>
          <p style={{ color: 'rgba(254,249,239,0.42)', fontSize: 11, marginTop: 6 }}>elapsed since order</p>
        </div>

        {/* Progress bar */}
        <div style={{ margin: '0 24px 26px' }}>
          <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 8, height: 11, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 8,
              width: `${pct}%`,
              background: 'linear-gradient(90deg,#E85D04,#FF8A3A)',
              transition: 'width 0.9s ease',
              boxShadow: '0 0 12px rgba(232,93,4,0.5)',
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
            <span style={{ fontSize: 10, color: 'rgba(254,249,239,0.4)' }}>Received</span>
            <span style={{ fontSize: 11, color: '#E85D04', fontWeight: 700 }}>{pct}%</span>
            <span style={{ fontSize: 10, color: 'rgba(254,249,239,0.4)' }}>Ready</span>
          </div>
        </div>

        {/* Stage indicators */}
        <div style={{ margin: '0 24px 26px', background: 'rgba(255,255,255,0.05)', borderRadius: 18, padding: '18px 20px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.07)' }}>
          {STAGES.map((stage, i) => {
            const isDone   = i < stageIdx
            const isActive = i === stageIdx
            const isPending = i > stageIdx
            return (
              <div key={stage.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: i < STAGES.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                {/* Dot */}
                <div style={{
                  width: 13, height: 13, borderRadius: '50%', flexShrink: 0, transition: 'all 0.4s',
                  background: isDone ? '#10B981' : isActive ? '#E85D04' : 'rgba(255,255,255,0.15)',
                  boxShadow: isDone ? '0 0 0 3px rgba(16,185,129,0.2)' : isActive ? '0 0 0 5px rgba(232,93,4,0.25)' : 'none',
                  animation: isActive ? 'pulse 1.8s ease-in-out infinite' : 'none',
                }} />

                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 14, fontWeight: isActive ? 600 : 400, color: isPending ? 'rgba(254,249,239,0.35)' : '#FEF9EF', transition: 'color 0.4s' }}>
                    {stage.icon} {stage.label}
                  </span>
                </div>

                {isDone   && <span style={{ fontSize: 15, color: '#10B981' }}>✓</span>}
                {isActive && <span style={{ fontSize: 10, fontWeight: 700, color: '#E85D04', animation: 'pulse 1.5s ease-in-out infinite' }}>IN PROGRESS</span>}
              </div>
            )
          })}
        </div>

        {/* Per-item status chips */}
        {items.length > 0 && (
          <div style={{ margin: '0 24px 26px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(254,249,239,0.5)', marginBottom: 10 }}>Your Items</div>
            {items.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 10, marginBottom: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: '#FEF9EF', fontSize: 13 }}>{item.item_name} × {item.quantity}</span>
                <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, color: statusColor[item.status] ?? '#9CA3AF', background: 'rgba(255,255,255,0.06)' }}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Bill request CTA */}
        {allReady && !billDone && (
          <div style={{ margin: '0 24px 24px', background: 'rgba(254,249,239,0.88)', backdropFilter: 'blur(14px)', border: '1px solid rgba(232,93,4,0.14)', borderRadius: 18, padding: 22, textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Enjoy your meal!</div>
            <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 18 }}>When you're done, request the bill below</div>
            <button
              onClick={handleBillRequest}
              disabled={busyBill}
              style={{ background: 'linear-gradient(135deg,#E85D04,#FF6B1A)', color: '#fff', border: 'none', borderRadius: 12, padding: '12px 32px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' }}
            >
              {busyBill ? 'Requesting…' : 'Request Bill 🧾'}
            </button>
          </div>
        )}

        {billDone && (
          <div style={{ margin: '0 24px 24px', background: 'rgba(254,249,239,0.88)', backdropFilter: 'blur(14px)', border: '1px solid rgba(45,155,90,0.25)', borderRadius: 18, padding: 22, textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700 }}>Bill Requested!</div>
            <div style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>Our team will be with you shortly.</div>
          </div>
        )}

        <LegalFooter style={{ background: 'transparent', borderTop: '1px solid rgba(255,255,255,0.07)', color: 'rgba(254,249,239,0.35)' }} />
      </div>
    </div>
  )
}