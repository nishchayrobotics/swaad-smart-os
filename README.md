# 🦚 Swaad Smart-OS

**A Production-grade Digital Menu & Restaurant Management Ecosystem.** *Built for Swaad Family Restaurant.*

Swaad Smart-OS is a full-stack, real-time solution designed to modernize the dining experience. It replaces traditional paper menus with a high-performance, QR-linked web application that facilitates seamless synchronization between customers, the kitchen, and management.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Supabase](https://img.shields.io/badge/Supabase-181818?style=for-the-badge&logo=supabase&logoColor=3ECF8E)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

---

## ⚡ Core Capabilities

### 👤 Customer Experience
- **QR-Driven Access:** Instant menu loading via table-specific parameters (e.g., `?t=12`).
- **Real-Time Group Sync:** Multiple users at the same table share a live cart state via WebSockets.
- **Interactive Prep Tracker:** A visual, stage-based cooking progress monitor with custom CSS animations.

### 👔 Management Command Center
- **Live Table Grid:** A real-time overview of 30+ tables showing occupancy, billing status, and customer names.
- **Inventory Control:** Instant "Global Toggle" for menu item availability.
- **Push Notification System:** Direct-to-table messaging for order updates and restaurant alerts.
- **Master Reset:** One-click session clearing for efficient table turnover.

---

## 🛠️ Tech Stack

- **Frontend:** React 18 (Context API + Hooks)
- **Database & Realtime:** Supabase (PostgreSQL + Realtime Engine)
- **Build Tooling:** Vite 5
- **Design:** Custom "Peacock" brand identity with motion-heavy UI/UX.

---

## 🏗️ Architecture & Philosophy

The system follows a **"Brain-First"** architecture, centralizing all business logic and database subscriptions within a global provider. This ensures a single source of truth across all devices, minimal latency, and high state consistency.

1. **State Management:** Real-time listeners for `sessions`, `order_items`, and `notifications`.
2. **Persistence:** Direct integration with Supabase for zero-mock data production environments.
3. **Animations:** Proprietary `@keyframes` library for fluid "Swaad" brand transitions.

---

## 🚀 Future Roadmap (Project NEUROS)
- [ ] **Phase 2:** Automated API handshake with Petpooja POS.
- [ ] **Phase 3:** AI-driven personalized recommendations based on regional preferences.
- [ ] **Phase 4:** Augmented Reality (AR) interactive dish previews.

---

## 🛡️ License
**Proprietary Software.** Built and maintained by Nishchay Choudha for Swaad Family Restaurant. All rights reserved.

---