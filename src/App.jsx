// ─────────────────────────────────────────────────────────────
//  src/App.jsx
//  URL-based router:
//    ?view=manager  → ManagerDashboard
//    ?t=N           → CustomerApp (table N)
//    (default)      → Welcome screen
//
//  All animation keyframes live here so they're globally
//  available to every component.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'
import { AppProvider }      from './context/AppContext'
import CustomerApp          from './pages/CustomerApp'
import ManagerDashboard     from './pages/ManagerDashboard'
import { PeacockLogo, SwaadWordmark } from './components/Elements'

// ── Global animation styles ───────────────────────────────────
const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html { scroll-behavior: smooth; }

  body {
    font-family: 'Lexend', sans-serif;
    background: #FEF9EF;
    color: #1A1A1A;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  /* ── Scrollbars ── */
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(232,93,4,0.25); border-radius: 4px; }

  /* ── CSS Variables ── */
  :root {
    --or: #E85D04;
    --or2: #FF6B1A;
    --ch: #1A1A1A;
    --cream: #FEF9EF;
    --cream2: #F5EDD8;
    --cream3: #EDE0C4;
    --teal: #0096C7;
    --green: #2D9B5A;
    --red: #D62828;
    --r: 16px;
    --rs: 10px;
  }

  /* ── Keyframes ── */
  @keyframes fadeIn  { from { opacity:0 }                  to { opacity:1 } }
  @keyframes fadeUp  { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
  @keyframes slideUp { from { transform:translateY(100%) } to { transform:translateY(0) } }
  @keyframes slideDown { from { transform:translateY(-100%); opacity:0 } to { transform:translateY(0); opacity:1 } }
  @keyframes float   { 0%,100% { transform:translateY(0)  } 50% { transform:translateY(-7px) } }
  @keyframes spin    { to { transform:rotate(360deg) } }
  @keyframes pulse   { 0%,100% { opacity:1 }            50% { opacity:0.42 } }
  @keyframes wiggle  { 0%,100% { transform:rotate(-4deg) } 50% { transform:rotate(4deg) } }
  @keyframes shimmer { from { background-position:-800px 0 } to { background-position:800px 0 } }

  /* Chef hat steam */
  @keyframes steam-a { 0%{opacity:0;transform:translateY(0) scaleX(1)} 40%{opacity:.75} 100%{opacity:0;transform:translateY(-26px) scaleX(1.5)} }
  @keyframes steam-b { 0%{opacity:0;transform:translateY(0) scaleX(1)} 40%{opacity:.65} 100%{opacity:0;transform:translateY(-20px) scaleX(1.4)} }
  @keyframes steam-c { 0%{opacity:0;transform:translateY(0) scaleX(1)} 40%{opacity:.75} 100%{opacity:0;transform:translateY(-26px) scaleX(1.5)} }

  /* Animation delays for steams */
  @keyframes steam-a { animation-delay: 0s; }
  @keyframes steam-b { animation-delay: 0.7s; }
  @keyframes steam-c { animation-delay: 1.4s; }

  /* ── Toggle switch ── */
  .toggle { position:relative; display:inline-block; width:42px; height:24px; }
  .toggle input { opacity:0; width:0; height:0; }
  .toggle-slider { position:absolute; cursor:pointer; inset:0; background:#ccc; border-radius:24px; transition:.3s; }
  .toggle-slider::before { content:''; position:absolute; width:18px; height:18px; left:3px; bottom:3px; background:#fff; border-radius:50%; transition:.3s; }
  input:checked + .toggle-slider { background: #E85D04; }
  input:checked + .toggle-slider::before { transform: translateX(18px); }
`

function GlobalStyles() {
  return <style dangerouslySetInnerHTML={{ __html: GLOBAL_CSS }} />
}

// ── Welcome / landing screen ──────────────────────────────────
function WelcomeScreen({ onGoCustomer, onGoManager }) {
  const [tableInput, setTableInput] = useState('')

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg,#1A0A00 0%,#2D1200 50%,#1A1A1A 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: 24, position: 'relative', overflow: 'hidden',
    }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 65% 55% at 50% 78%,rgba(232,93,4,0.14),transparent)', pointerEvents: 'none' }} />

      {/* Logo */}
      <div style={{ animation: 'float 3.5s ease-in-out infinite', marginBottom: 22, position: 'relative' }}>
        <PeacockLogo size={76} />
      </div>

      {/* Title */}
      <h1 style={{ fontFamily: "'Playfair Display',serif", color: '#FEF9EF', fontSize: 38, fontWeight: 700, textAlign: 'center', lineHeight: 1.2, margin: '0 0 8px', animation: 'fadeUp 0.5s ease both' }}>
        Swaad <em style={{ color: '#E85D04' }}>Smart-OS</em>
      </h1>
      <p style={{ color: 'rgba(254,249,239,0.45)', fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', margin: '0 0 40px', animation: 'fadeUp 0.5s 0.1s ease both' }}>
        Restaurant Management Ecosystem
      </p>

      {/* Card */}
      <div style={{
        background: 'rgba(254,249,239,0.9)', backdropFilter: 'blur(18px)',
        border: '1px solid rgba(232,93,4,0.14)', borderRadius: 20,
        padding: 28, width: '100%', maxWidth: 380,
        animation: 'fadeUp 0.5s 0.15s ease both',
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#4B5563', textAlign: 'center', marginBottom: 16 }}>Quick Access</div>

        {/* Customer entry */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input
            placeholder="Table number (e.g. 5)"
            value={tableInput}
            onChange={e => setTableInput(e.target.value.replace(/\D/g, ''))}
            onKeyDown={e => e.key === 'Enter' && tableInput && onGoCustomer(parseInt(tableInput, 10))}
            style={{ flex: 1, background: '#fff', border: '1.5px solid #EDE0C4', borderRadius: 10, padding: '11px 13px', fontFamily: "'Lexend',sans-serif", fontSize: 14, outline: 'none' }}
          />
          <button
            onClick={() => tableInput && onGoCustomer(parseInt(tableInput, 10))}
            style={{ background: 'linear-gradient(135deg,#E85D04,#FF6B1A)', color: '#fff', border: 'none', borderRadius: 10, padding: '11px 20px', fontFamily: "'Lexend',sans-serif", fontSize: 14, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}
          >
            Enter →
          </button>
        </div>

        <div style={{ textAlign: 'center', color: '#9CA3AF', fontSize: 12, marginBottom: 12 }}>— or —</div>

        <button
          onClick={onGoManager}
          style={{ width: '100%', background: 'transparent', border: '1.5px solid #E85D04', color: '#E85D04', borderRadius: 10, padding: 12, fontFamily: "'Lexend',sans-serif", fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
        >
          🖥 Manager Dashboard
        </button>
      </div>

      {/* Hint */}
      <div style={{ marginTop: 22, fontSize: 11, color: 'rgba(254,249,239,0.22)', textAlign: 'center', lineHeight: 1.8, animation: 'fadeUp 0.5s 0.25s ease both' }}>
        Customer: <code style={{ color: 'rgba(254,249,239,0.4)' }}>?t=5</code>
        &nbsp;·&nbsp;
        Manager: <code style={{ color: 'rgba(254,249,239,0.4)' }}>?view=manager</code>
      </div>
    </div>
  )
}

// ── Root App ──────────────────────────────────────────────────
export default function App() {
  // Read URL params once on load
  const params   = new URLSearchParams(window.location.search)
  const urlTable = params.get('t')
  const urlView  = params.get('view')

  const initialRoute =
    urlView === 'manager' ? 'manager'
    : urlTable            ? 'customer'
    :                       'welcome'

  const [route,   setRoute]   = useState(initialRoute)
  const [tableNo, setTableNo] = useState(urlTable ? parseInt(urlTable, 10) : null)

  const goCustomer = (t) => { setTableNo(t); setRoute('customer') }
  const goManager  = ()  => setRoute('manager')
  const goWelcome  = ()  => setRoute('welcome')

  return (
    <>
      <GlobalStyles />
      <AppProvider>
        {route === 'welcome'  && <WelcomeScreen onGoCustomer={goCustomer} onGoManager={goManager} />}
        {route === 'customer' && tableNo && <CustomerApp tableNo={tableNo} />}
        {route === 'manager'  && <ManagerDashboard onExit={goWelcome} />}
      </AppProvider>
    </>
  )
}