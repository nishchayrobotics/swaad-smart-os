// ─────────────────────────────────────────────────────────────
//  src/services/supabase.js
//  Real Supabase client.  Fill in your project credentials below.
//  Never commit real keys — move them to a .env file:
//    VITE_SUPABASE_URL=https://xxxx.supabase.co
//    VITE_SUPABASE_ANON_KEY=eyJ...
// ─────────────────────────────────────────────────────────────
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL      = import.meta.env.VITE_SUPABASE_URL      ?? 'YOUR_SUPABASE_URL'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: { params: { eventsPerSecond: 10 } },
})

// ─────────────────────────────────────────────────────────────
//  Expected database schema (Supabase / Postgres)
//
//  menu_items
//    id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
//    category    text NOT NULL
//    item_name   text NOT NULL
//    price       numeric(10,2) NOT NULL
//    is_veg      boolean DEFAULT true
//    spicy_level smallint DEFAULT 0        -- 0-3
//    is_popular  boolean DEFAULT false
//    is_available boolean DEFAULT true
//    image_url   text
//    created_at  timestamptz DEFAULT now()
//
//  sessions
//    id             uuid PRIMARY KEY DEFAULT gen_random_uuid()
//    table_no       integer NOT NULL UNIQUE
//    status         text DEFAULT 'occupied'  -- occupied | billing | closed
//    customer_name  text NOT NULL
//    phone          text NOT NULL
//    members        text[]
//    created_at     timestamptz DEFAULT now()
//
//  order_items
//    id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
//    session_id  uuid REFERENCES sessions(id) ON DELETE CASCADE
//    item_name   text NOT NULL
//    quantity    integer DEFAULT 1
//    rate        numeric(10,2) NOT NULL
//    status      text DEFAULT 'received'  -- received|prepping|cooking|plating|ready
//    notes       text DEFAULT ''
//    created_at  timestamptz DEFAULT now()
//
//  notifications
//    id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
//    message     text NOT NULL
//    type        text DEFAULT 'info'       -- info|order|billing|alert|push
//    target_table integer                  -- null = broadcast
//    created_at  timestamptz DEFAULT now()
// ─────────────────────────────────────────────────────────────