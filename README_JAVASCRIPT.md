# 📊 Kindergarten Shirt Tracker - JavaScript Architecture

## 📁 Project Structure

```
kriss-projects/
├── index.html              # Main tracking page (kids cards, carousel, alerts)
├── dashboard.html          # Analytics & statistics dashboard
└── js/
    ├── utils.js           # Shared data management & utilities
    ├── main.js            # Main page JavaScript logic
    └── dashboard.js       # Dashboard charts & analytics
```

---

## 📄 Files Overview

### 1. **js/utils.js** (Shared Module)
**Purpose:** Core data management, persistence, and utilities used by both pages.

**Key Classes/Objects:**
- `KidTracker` - Data model and state management
  - `init()` - Initialize with localStorage or default data
  - `getKidById(id)` - Get kid by ID
  - `getKidByName(name)` - Get kid by name
  - `updateKid(id, delta, reason)` - Update shirt count
  - `setKid(id, value, reason)` - Set shirt count
  - `getStats()` - Get overall statistics
  - `getDistribution()` - Get inventory distribution
  - `exportCSV()` - Export data as CSV
  - `reset()` - Reset all data

- `VoiceService` - Web Speech API wrapper
  - `init(onResult, onError)` - Initialize voice recognition
  - `start()` - Start listening
  - `stop()` - Stop listening
  - `speak(text)` - Text-to-speech output

- `NotificationManager` - Floating notification system
  - `show(title, message, type, duration)` - Show notification
  - `success(title, message, duration)` - Success notification
  - `error(title, message, duration)` - Error notification
  - `info(title, message, duration)` - Info notification

---

### 2. **js/main.js** (Main Page Logic)
**Purpose:** Tracking page functionality - kid cards, carousel, alerts, voice commands.

**Key Class:**
`ShirtTracker`
- **Rendering:**
  - `renderGrid()` - Display kid cards
  - `renderAlert()` - Display low stock alert
  - `createCardElement(kid)` - Create single card
  - `renderColors()` - Display color badges in modal
  - `renderLogs()` - Display activity log in modal

- **Carousel:**
  - `scroll(amount)` - Scroll carousel
  - `updateCarouselButtons()` - Update prev/next button states

- **Modal Operations:**
  - `openModal(id)` - Open kid detail modal
  - `closeModal()` - Close modal

- **Inventory Actions:**
  - `addOne()` - Add 1 shirt
  - `removeOne()` - Remove 1 shirt
  - `markLost()` - Mark shirt as lost
  - `markFound()` - Mark shirt as found
  - `quickSet(value)` - Quick set to specific value
  - `laundryReturned()` - Batch update from laundry

- **Voice Commands:**
  - `handleVoiceCommand(text)` - Process voice input
  - `extractName(phrase)` - Extract kid name from text

- **Event Handlers:**
  - `handleGridClick(e)` - Card button clicks
  - `handleKeyboard(e)` - Keyboard shortcuts
  - `toggleVoice()` - Voice button toggle

---

### 3. **js/dashboard.js** (Dashboard Analytics)
**Purpose:** Advanced analytics, charts, statistics, and data tables.

**Key Class:**
`InventoryDashboard`
- **Rendering:**
  - `renderStats()` - Display 6 key statistics cards
  - `renderCharts()` - Initialize all charts
  - `renderTables()` - Display inventory & activity tables

- **Charts:**
  - `renderStatusPieChart()` - Low vs Good stock pie chart
  - `renderDistributionChart()` - Histogram of shirt counts
  - `renderKidsInventoryChart()` - Horizontal bar chart of top 10 kids
  - `renderStatusDoughnutChart()` - Status breakdown doughnut
  - `renderLowStockRadarChart()` - Radar chart for low stock kids

- **Tables:**
  - `renderInventoryTable()` - Full inventory table with actions
  - `renderActivityTable()` - Recent activity log

- **Actions:**
  - `handleTableAction(e)` - Table button actions
  - `exportData()` - Download CSV
  - `confirmReset()` - Reset all data
  - `refresh()` - Refresh dashboard

---

### 4. **index.html** (Main Tracking Page)
**Features:**
- Kid cards carousel with smooth scrolling
- ⚠️ **Low Stock Alert System** - Red alert box showing kids with < 3 shirts
- Search & filter (All Kids, Low Stock, OK)
- Voice commands
- Detail modal for each kid
- Real-time inventory tracking
- Activity logs
- Keyboard shortcuts (Arrows, +/-, Esc)

**Navigation:**
- Links to dashboard.html

---

### 5. **dashboard.html** (Analytics Dashboard)
**Features:**
- **6 Statistics Cards:**
  - Total Shirts
  - Low Stock Count
  - Good Stock Count
  - Average per Kid
  - Min-Max Range
  - Total Kids

- **5 Interactive Charts:**
  1. **Status Pie Chart** - Low vs Good distribution
  2. **Distribution Bar Chart** - How many kids have 0-5 shirts
  3. **Top Kids Inventory Chart** - Top 10 kids comparison
  4. **Status Doughnut Chart** - Percentage breakdown
  5. **Low Stock Radar Chart** - Low stock kids analysis

- **Data Tables:**
  - Full inventory table with edit/reset buttons
  - Activity log (latest 20 actions)

- **Action Buttons:**
  - 🔄 Refresh - Reload data
  - 📥 Export CSV - Download inventory data
  - ⚠️ Reset - Reset all kids to 5 shirts

---

## 🚀 How to Use

### Starting the Application:
1. Open **index.html** in a web browser
2. Click "📊 Dashboard" to view analytics
3. Click "📋 Tracking" to return to main page

### Main Page (index.html):
- **Add/Remove Shirts:** Click ➕/➖ buttons on cards or use keyboard +/-
- **View Details:** Click 📖 to open modal
- **Search:** Use search bar to filter kids
- **Voice Commands:**
  - "Add one to [Name]"
  - "Remove one from [Name]"
  - "How many shirts does [Name] have"
  - "List kids with low shirts"

### Dashboard Page (dashboard.html):
- View comprehensive statistics
- Analyze inventory trends with charts
- Export data as CSV
- Reset inventory to defaults
- Track activity history

---

## 📊 Data Persistence
All data is automatically saved to **localStorage** under key: `shirtTrackerData`
- Survives page refreshes
- Persists across browser sessions
- Can be exported as CSV

---

## 🎨 Design Features
- **Dark Theme:** Navy background (#000068) with powder blue accents (#B0E0E6)
- **Smooth Animations:** Slide-in, fade-out, hover effects
- **Responsive Design:** Works on desktop, tablet, mobile
- **Alert System:** Visual indicators for low stock
- **Real-time Updates:** All changes instant across pages

---

## 📱 Browser Requirements
- Modern browser with Web Speech API support (Chrome, Edge, Safari 14.1+)
- JavaScript enabled
- Chart.js loaded via CDN for dashboard

---

## 🔧 Installation Notes
1. Place all files in the same directory
2. Ensure `js/` folder contains utils.js, main.js, dashboard.js
3. Chart.js is loaded from CDN (no local installation needed)
4. Works offline after first load (includes localStorage)

---

## 💡 Key Improvements from v1
✅ Separated JavaScript into modular files
✅ Shared utility functions across pages
✅ Professional chart library (Chart.js)
✅ Dedicated analytics dashboard
✅ Advanced statistics and reporting
✅ CSV export functionality
✅ Better code organization
✅ Easier to maintain and extend

---

**Created:** November 21, 2025
**Version:** 2.0 (JavaScript Architecture)
