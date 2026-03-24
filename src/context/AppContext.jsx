// ─────────────────────────────────────────────────────────────
//  src/context/AppContext.jsx
//  Global state: sessions, orderItems, notifications, menu.
//  All reads and writes go through real Supabase.
// ─────────────────────────────────────────────────────────────
import {
  createContext, useContext, useState,
  useEffect, useCallback, useRef,
} from 'react'
import { supabase } from '../services/supabase'

const AppCtx = createContext(null)

// ── Tiny TTL helper ─────────────────────────────────────────
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000
const withinTTL = (iso) => Date.now() - new Date(iso).getTime() < THREE_DAYS_MS

// ─────────────────────────────────────────────────────────────
export function AppProvider({ children }) {

  // ── State ─────────────────────────────────────────────────
  const [sessions,       setSessions]       = useState({})    // { tableNo: session }
  const [orderItems,     setOrderItems]     = useState({})    // { sessionId: [items] }
  const [notifications,  setNotifications]  = useState([])
  const [menu,           setMenu]           = useState({})    // { category: [items] }
  const [menuLoading,    setMenuLoading]    = useState(true)
  const [menuError,      setMenuError]      = useState(null)

  // Guard against state updates after unmount
  const mounted = useRef(true)
  useEffect(() => () => { mounted.current = false }, [])

  // ── 1. Fetch menu from Supabase ────────────────────────────
  const fetchMenu = useCallback(async () => {
    setMenuLoading(true)
    setMenuError(null)
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('id, category, item_name, price, is_veg, spicy_level, is_popular, is_available, image_url')
        .order('category', { ascending: true })
        .order('item_name', { ascending: true })

      if (error) throw error

      // Group by category
      const grouped = {}
      ;(data ?? []).forEach(item => {
        if (!grouped[item.category]) grouped[item.category] = []
        grouped[item.category].push(item)
      })
      if (mounted.current) {
        setMenu(grouped)
        setMenuLoading(false)
      }
    } catch (err) {
      console.error('[fetchMenu]', err.message)
      if (mounted.current) {
        setMenuError(err.message)
        setMenuLoading(false)
      }
    }
  }, [])

  // ── 2. Bootstrap sessions + order_items on mount ──────────
  useEffect(() => {
    fetchMenu()

    const init = async () => {
      // Active sessions only
      const { data: sessData, error: sessErr } = await supabase
        .from('sessions')
        .select('*')
        .neq('status', 'closed')

      if (!sessErr && mounted.current) {
        const map = {}
        ;(sessData ?? []).forEach(s => { map[s.table_no] = s })
        setSessions(map)

        // Fetch order_items for those sessions
        const sessionIds = (sessData ?? []).map(s => s.id)
        if (sessionIds.length > 0) {
          const { data: orderData } = await supabase
            .from('order_items')
            .select('*')
            .in('session_id', sessionIds)
            .order('created_at', { ascending: true })

          if (mounted.current) {
            const omap = {}
            ;(orderData ?? []).forEach(item => {
              if (!omap[item.session_id]) omap[item.session_id] = []
              omap[item.session_id].push(item)
            })
            setOrderItems(omap)
          }
        }
      }

      // Notifications within 3-day TTL
      const { data: notifData } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100)

      if (mounted.current) {
        setNotifications((notifData ?? []).filter(n => withinTTL(n.created_at)))
      }
    }

    init()
  }, [fetchMenu])

  // ── 3. Realtime subscriptions ──────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel('swaad-global-rt')

      // sessions changes
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sessions' },
        ({ eventType, new: n, old: o }) => {
          if (!mounted.current) return
          if (eventType === 'INSERT' || eventType === 'UPDATE') {
            setSessions(prev =>
              n.status === 'closed'
                ? Object.fromEntries(Object.entries(prev).filter(([k]) => +k !== n.table_no))
                : { ...prev, [n.table_no]: n }
            )
          }
          if (eventType === 'DELETE') {
            setSessions(prev =>
              Object.fromEntries(Object.entries(prev).filter(([k]) => +k !== o.table_no))
            )
          }
        }
      )

      // order_items changes
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'order_items' },
        ({ eventType, new: n, old: o }) => {
          if (!mounted.current) return
          if (eventType === 'INSERT') {
            setOrderItems(prev => ({
              ...prev,
              [n.session_id]: [...(prev[n.session_id] ?? []), n],
            }))
          }
          if (eventType === 'UPDATE') {
            setOrderItems(prev => ({
              ...prev,
              [n.session_id]: (prev[n.session_id] ?? []).map(i => i.id === n.id ? n : i),
            }))
          }
          if (eventType === 'DELETE') {
            setOrderItems(prev => ({
              ...prev,
              [o.session_id]: (prev[o.session_id] ?? []).filter(i => i.id !== o.id),
            }))
          }
        }
      )

      // notifications
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        ({ new: n }) => {
          if (mounted.current && withinTTL(n.created_at)) {
            setNotifications(prev => [n, ...prev])
          }
        }
      )

      // menu availability toggle
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'menu_items' },
        ({ new: n }) => {
          if (!mounted.current) return
          setMenu(prev => {
            const cat = prev[n.category]
            if (!cat) return prev
            return {
              ...prev,
              [n.category]: cat.map(i => i.id === n.id ? { ...i, ...n } : i),
            }
          })
        }
      )

      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  // ── 4. Actions ─────────────────────────────────────────────

  /** Create a new dining session for a table */
  const createSession = useCallback(async (tableNo, customerName, phone) => {
    const payload = {
      table_no:      tableNo,
      status:        'occupied',
      customer_name: customerName,
      phone,
      members:       [customerName],
    }

    const { data, error } = await supabase
      .from('sessions')
      .insert(payload)
      .select()
      .single()

    if (error) throw error

    // Realtime will pick this up — also update optimistically
    if (mounted.current) {
      setSessions(prev => ({ ...prev, [tableNo]: data }))
      _addNotification(`Table ${tableNo} opened — ${customerName}`, 'order')
    }
    return data
  }, [])

  /** Append items to an existing session's order */
  const addOrderItems = useCallback(async (sessionId, items) => {
    const rows = items.map(i => ({
      session_id: sessionId,
      item_name:  i.item_name,
      quantity:   i.quantity,
      rate:       i.rate,
      status:     'received',
      notes:      i.notes ?? '',
    }))

    const { data, error } = await supabase
      .from('order_items')
      .insert(rows)
      .select()

    if (error) throw error

    // Optimistic (Realtime may lag slightly)
    if (mounted.current) {
      setOrderItems(prev => ({
        ...prev,
        [sessionId]: [...(prev[sessionId] ?? []), ...(data ?? [])],
      }))
    }
    return data
  }, [])

  /** Set a session to billing status */
  const setTableBilling = useCallback(async (tableNo) => {
    const session = sessions[tableNo]
    if (!session) return

    const { error } = await supabase
      .from('sessions')
      .update({ status: 'billing' })
      .eq('id', session.id)

    if (error) throw error

    if (mounted.current) {
      setSessions(prev => ({ ...prev, [tableNo]: { ...prev[tableNo], status: 'billing' } }))
      _addNotification(`Table ${tableNo} requested the bill`, 'billing')
    }
  }, [sessions])

  /** Master Close — marks session closed, removes from grid */
  const closeTable = useCallback(async (tableNo) => {
    const session = sessions[tableNo]
    if (!session) return

    const { error } = await supabase
      .from('sessions')
      .update({ status: 'closed' })
      .eq('id', session.id)

    if (error) throw error

    if (mounted.current) {
      setSessions(prev =>
        Object.fromEntries(Object.entries(prev).filter(([k]) => +k !== tableNo))
      )
      setOrderItems(prev => {
        const next = { ...prev }
        delete next[session.id]
        return next
      })
      _addNotification(`Table ${tableNo} closed`, 'info')
    }
  }, [sessions])

  /** Toggle is_available on a menu item */
  const toggleMenuAvail = useCallback(async (itemId, currentValue) => {
    const { error } = await supabase
      .from('menu_items')
      .update({ is_available: !currentValue })
      .eq('id', itemId)

    if (error) throw error
    // Realtime UPDATE will update local state
  }, [])

  /** Send a push notification to a specific table or all */
  const pushNotification = useCallback(async (message, targetTable = null) => {
    const payload = { message, type: 'push', target_table: targetTable }
    const { error } = await supabase.from('notifications').insert(payload)
    if (error) throw error
  }, [])

  /** Internal — add notification without awaiting (fire-and-forget) */
  const _addNotification = (message, type) => {
    supabase.from('notifications').insert({ message, type }).then(({ error }) => {
      if (error) console.warn('[notification insert]', error.message)
    })
  }

  // ── Context value ──────────────────────────────────────────
  return (
    <AppCtx.Provider value={{
      // State
      sessions,
      orderItems,
      notifications,
      menu,
      menuLoading,
      menuError,
      // Actions
      fetchMenu,
      createSession,
      addOrderItems,
      setTableBilling,
      closeTable,
      toggleMenuAvail,
      pushNotification,
    }}>
      {children}
    </AppCtx.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}