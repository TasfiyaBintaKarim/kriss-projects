/**
 * ========== SYSTEM ARCHITECTURE DIAGRAM ==========
 * 
 * USER INTERFACE LAYER
 * ════════════════════════════════════════════════════════════════
 * 
 *  ┌─────────────────────────────────────────────────────────────┐
 *  │                      index.html (Main)                      │
 *  │                                                             │
 *  │  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐  │
 *  │  │  Kids Carousel   │  Low Stock Alert  │  Detail Modal    │  │
 *  │  │  (20 cards)      │  (< 3 shirts)     │  (edit/view)     │  │
 *  │  └──────────────┘  └─────────────┘  └──────────────────┘  │
 *  │                                                             │
 *  │  🎙️ Voice Commands  🔍 Search/Filter  ⌨️ Keyboard Nav   │
 *  └─────────────────────────────────────────────────────────────┘
 *
 *  ┌─────────────────────────────────────────────────────────────┐
 *  │              dashboard.html (Analytics)                     │
 *  │                                                             │
 *  │  ┌────────────────────┐  ┌───────────────────────────┐    │
 *  │  │  Stats Cards (6)   │  │  Charts (5 types):        │    │
 *  │  │  • Total Shirts    │  │  • Pie: Status            │    │
 *  │  │  • Low Stock       │  │  • Bar: Distribution      │    │
 *  │  │  • Good Stock      │  │  • Horizontal: Top Kids   │    │
 *  │  │  • Average         │  │  • Doughnut: Breakdown    │    │
 *  │  │  • Range           │  │  • Radar: Low Stock       │    │
 *  │  │  • Total Kids      │  └───────────────────────────┘    │
 *  │  └────────────────────┘                                    │
 *  │                                                             │
 *  │  ┌──────────────────┐  ┌──────────────────────────┐       │
 *  │  │ Inventory Table  │  │  Activity Log Table      │       │
 *  │  │ (with edit/reset)│  │  (latest 20 actions)    │       │
 *  │  └──────────────────┘  └──────────────────────────┘       │
 *  │                                                             │
 *  │  🔄 Refresh  📥 Export CSV  ⚠️ Reset                      │
 *  └─────────────────────────────────────────────────────────────┘
 *
 * ════════════════════════════════════════════════════════════════
 * 
 * JAVASCRIPT LAYER (Module Architecture)
 * ════════════════════════════════════════════════════════════════
 * 
 *  ┌────────────────────────────────────────────────────────────┐
 *  │                    utils.js (Core)                        │
 *  │                                                            │
 *  │  ┌──────────────────────────────────────────────────────┐ │
 *  │  │  KidTracker (Data Model & State)                      │ │
 *  │  │  • kids[] - Array of 20 kids                         │ │
 *  │  │  • getKidById(id)                                    │ │
 *  │  │  • updateKid(id, delta, reason)                     │ │
 *  │  │  • setKid(id, value, reason)                        │ │
 *  │  │  • getStats() → {total, low, ok, avg, min, max}    │ │
 *  │  │  • getDistribution() → {0:x, 1:y, 2:z...}          │ │
 *  │  │  • exportCSV() → CSV string                         │ │
 *  │  │  • LocalStorage persistence                         │ │
 *  │  └──────────────────────────────────────────────────────┘ │
 *  │                                                            │
 *  │  ┌──────────────────────────────────────────────────────┐ │
 *  │  │  VoiceService (Web Speech API Wrapper)               │ │
 *  │  │  • init(onResult, onError)                           │ │
 *  │  │  • start() / stop()                                  │ │
 *  │  │  • speak(text) - TTS                                 │ │
 *  │  └──────────────────────────────────────────────────────┘ │
 *  │                                                            │
 *  │  ┌──────────────────────────────────────────────────────┐ │
 *  │  │  NotificationManager (Toast/Alert System)            │ │
 *  │  │  • show(title, msg, type, duration)                 │ │
 *  │  │  • success() / error() / info()                      │ │
 *  │  │  • Auto-dismiss with animations                      │ │
 *  │  └──────────────────────────────────────────────────────┘ │
 *  └────────────────────────────────────────────────────────────┘
 *
 *  ┌────────────────────────────────────────────────────────────┐
 *  │                  main.js (Main Page)                      │
 *  │                                                            │
 *  │  ShirtTracker Class                                        │
 *  │  ├── Event Listeners (30+)                                │
 *  │  ├── Rendering Functions                                  │
 *  │  │   ├── renderGrid() - Kid cards                         │
 *  │  │   ├── renderAlert() - Low stock box                   │
 *  │  │   ├── renderColors() - Modal colors                   │
 *  │  │   └── renderLogs() - Activity log                     │
 *  │  ├── Carousel Functions                                   │
 *  │  │   ├── scroll(amount)                                  │
 *  │  │   └── updateCarouselButtons()                         │
 *  │  ├── Modal Functions                                      │
 *  │  │   ├── openModal(id)                                   │
 *  │  │   └── closeModal()                                    │
 *  │  ├── Inventory Actions                                    │
 *  │  │   ├── addOne() / removeOne()                          │
 *  │  │   ├── markLost() / markFound()                        │
 *  │  │   ├── quickSet(value)                                 │
 *  │  │   └── laundryReturned()                               │
 *  │  ├── Voice Commands                                       │
 *  │  │   ├── handleVoiceCommand(text)                        │
 *  │  │   └── extractName(phrase)                             │
 *  │  └── Event Handlers                                       │
 *  │      ├── handleGridClick()                               │
 *  │      ├── handleKeyboard()                                │
 *  │      └── toggleVoice()                                   │
 *  └────────────────────────────────────────────────────────────┘
 *
 *  ┌────────────────────────────────────────────────────────────┐
 *  │              dashboard.js (Analytics Page)                │
 *  │                                                            │
 *  │  InventoryDashboard Class                                  │
 *  │  ├── Rendering Functions                                  │
 *  │  │   ├── renderStats() - 6 stat cards                    │
 *  │  │   ├── renderCharts() - All 5 charts                   │
 *  │  │   └── renderTables() - Inventory + Activity           │
 *  │  ├── Chart Functions (Chart.js)                          │
 *  │  │   ├── renderStatusPieChart()                          │
 *  │  │   ├── renderDistributionChart()                       │
 *  │  │   ├── renderKidsInventoryChart()                      │
 *  │  │   ├── renderStatusDoughnutChart()                     │
 *  │  │   └── renderLowStockRadarChart()                      │
 *  │  ├── Table Functions                                      │
 *  │  │   ├── renderInventoryTable()                          │
 *  │  │   └── renderActivityTable()                           │
 *  │  └── Action Functions                                     │
 *  │      ├── handleTableAction()                             │
 *  │      ├── exportData() → CSV download                     │
 *  │      ├── confirmReset()                                  │
 *  │      └── refresh()                                       │
 *  └────────────────────────────────────────────────────────────┘
 *
 * ════════════════════════════════════════════════════════════════
 * 
 * DATA FLOW
 * ════════════════════════════════════════════════════════════════
 * 
 *  User Action → Event Listener → Main Class Method
 *              ↓
 *          KidTracker.updateKid() → Update kids[] array
 *              ↓
 *          KidTracker.saveToStorage() → localStorage
 *              ↓
 *          renderGrid() / renderAlert() / renderCharts()
 *              ↓
 *          DOM Update → NotificationManager.show()
 *              ↓
 *          User sees result with animation
 *
 * ════════════════════════════════════════════════════════════════
 * 
 * FEATURE HIGHLIGHTS
 * ════════════════════════════════════════════════════════════════
 * 
 * MAIN PAGE (index.html):
 * ✅ 20 Kid cards in carousel
 * ✅ Red alert box for low stock (<3 shirts)
 * ✅ Search by name
 * ✅ Filter (All / Low Stock / OK)
 * ✅ Quick actions (+1, -1, Open)
 * ✅ Detail modal with:
 *    - Total shirt count
 *    - Color breakdown (white/red)
 *    - Add/Remove buttons
 *    - Mark lost/found
 *    - Quick set buttons (5, 3, 0)
 *    - Activity log (10 recent)
 *    - Laundry return batch
 * ✅ Voice commands:
 *    - Add/remove shirts
 *    - Query inventory
 *    - List low stock
 * ✅ Keyboard shortcuts:
 *    - Arrows: Navigate carousel
 *    - +/-: Add/remove
 *    - Esc: Close modal
 *
 * DASHBOARD PAGE (dashboard.html):
 * ✅ 6 statistics cards
 * ✅ 5 interactive charts (Chart.js):
 *    - Pie: Status distribution
 *    - Bar: Count distribution
 *    - Horizontal Bar: Top kids
 *    - Doughnut: Status breakdown
 *    - Radar: Low stock analysis
 * ✅ Full inventory table with edit/reset
 * ✅ Activity log (latest 20)
 * ✅ Export to CSV
 * ✅ Reset all data
 * ✅ Responsive grid layout
 *
 * ════════════════════════════════════════════════════════════════
 * 
 * FILE SIZES (Approximate):
 * • utils.js:       ~4 KB  (Core utilities)
 * • main.js:        ~12 KB (Main page logic)
 * • dashboard.js:   ~8 KB  (Dashboard analytics)
 * • index.html:     ~25 KB (With inline CSS)
 * • dashboard.html: ~18 KB (With inline CSS)
 * ────────────────────────────
 * Total:           ~67 KB (Very lightweight!)
 *
 * ════════════════════════════════════════════════════════════════
 */

// This is the system architecture reference
// All code is documented above with the folder structure
