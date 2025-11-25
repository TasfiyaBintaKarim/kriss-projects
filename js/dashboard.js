/**
 * ========== INVENTORY DASHBOARD PAGE ==========
 * Advanced charts, statistics, trends, and analytics
 * Requires: Chart.js library
 */

class InventoryDashboard {
  constructor() {
    this.tracker = KidTracker;
    this.notifications = new NotificationManager('floatingContainer');
    this.charts = {};

    this.initializeElements();
    this.attachEventListeners();
    this.render();
  }

  initializeElements() {
    this.statsContainer = document.getElementById('dashboardStats');
    this.refreshBtn = document.getElementById('refreshBtn');
    this.exportBtn = document.getElementById('exportBtn');
    this.resetBtn = document.getElementById('resetBtn');
  }

  attachEventListeners() {
    if (this.refreshBtn) {
      this.refreshBtn.addEventListener('click', () => this.refresh());
    }
    if (this.exportBtn) {
      this.exportBtn.addEventListener('click', () => this.exportData());
    }
    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => this.confirmReset());
    }
  }

  // ========== MAIN RENDER ==========
  render() {
    this.renderStats();
    this.renderCharts();
    this.renderTables();
  }

  refresh() {
    this.tracker.init();
    this.render();
    this.notifications.success('🔄 Refreshed', 'Dashboard updated', 2000);
  }

  // ========== STATISTICS SECTION ==========
  renderStats() {
    const stats = this.tracker.getStats();

    this.statsContainer.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon">👕</div>
        <div class="stat-content">
          <div class="stat-label">Total Shirts</div>
          <div class="stat-value">${stats.total}</div>
          <div class="stat-meta">Across all kids</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">⚠️</div>
        <div class="stat-content">
          <div class="stat-label">Low Stock</div>
          <div class="stat-value" style="color: #ef4444;">${stats.lowStock}</div>
          <div class="stat-meta">${stats.lowStock > 0 ? 'Kids < 3 shirts' : 'All good!'}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-content">
          <div class="stat-label">Good Stock</div>
          <div class="stat-value" style="color: #10b981;">${stats.okStock}</div>
          <div class="stat-meta">Kids ≥ 3 shirts</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-label">Average</div>
          <div class="stat-value">${stats.average}</div>
          <div class="stat-meta">Per kid</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">📈</div>
        <div class="stat-content">
          <div class="stat-label">Range</div>
          <div class="stat-value">${stats.min}-${stats.max}</div>
          <div class="stat-meta">Min to Max</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-content">
          <div class="stat-label">Total Kids</div>
          <div class="stat-value">${stats.totalKids}</div>
          <div class="stat-meta">In system</div>
        </div>
      </div>
    `;
  }

  // ========== CHARTS SECTION ==========
  renderCharts() {
    // 1. Inventory Status Pie Chart
    this.renderStatusPieChart();

    // 2. Distribution Bar Chart
    this.renderDistributionChart();

    // 3. Top Kids Line Chart
    this.renderKidsInventoryChart();

    // 4. Status Breakdown Doughnut Chart
    this.renderStatusDoughnutChart();

    // 5. Low Stock Radar Chart
    this.renderLowStockRadarChart();
  }

  renderStatusPieChart() {
    const ctx = document.getElementById('statusPieChart');
    if (!ctx) return;

    const stats = this.tracker.getStats();

    if (this.charts.statusPie) this.charts.statusPie.destroy();

    this.charts.statusPie = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Low Stock', 'Good Stock'],
        datasets: [{
          data: [stats.lowStock, stats.okStock],
          backgroundColor: ['#ef4444', '#10b981'],
          borderColor: ['#dc2626', '#059669'],
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 15, font: { size: 13, weight: 'bold' } }
          },
          tooltip: {
            callbacks: {
              label: (context) => `${context.label}: ${context.parsed} kids`
            }
          }
        }
      }
    });
  }

  renderDistributionChart() {
    const ctx = document.getElementById('distributionChart');
    if (!ctx) return;

    const distribution = this.tracker.getDistribution();
    const labels = Object.keys(distribution).sort((a, b) => a - b);
    const data = labels.map(l => distribution[l]);

    if (this.charts.distribution) this.charts.distribution.destroy();

    this.charts.distribution = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels.map(l => `${l} shirts`),
        datasets: [{
          label: 'Number of Kids',
          data,
          backgroundColor: '#2563eb',
          borderColor: '#1d4ed8',
          borderWidth: 2,
          borderRadius: 8,
          hoverBackgroundColor: '#1d4ed8'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        indexAxis: 'x',
        plugins: {
          legend: {
            display: true,
            labels: { font: { size: 12, weight: 'bold' } }
          },
          tooltip: {
            callbacks: {
              label: (context) => `${context.parsed.y} kids have ${context.label}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: Math.max(...data) + 2,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }

  renderKidsInventoryChart() {
    const ctx = document.getElementById('kidsInventoryChart');
    if (!ctx) return;

    const topKids = [...this.tracker.kids]
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    if (this.charts.kidsInventory) this.charts.kidsInventory.destroy();

    this.charts.kidsInventory = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: topKids.map(k => k.name),
        datasets: [{
          label: 'Shirts Count',
          data: topKids.map(k => k.total),
          backgroundColor: topKids.map(k => k.total < 3 ? '#ef4444' : '#10b981'),
          borderColor: topKids.map(k => k.total < 3 ? '#dc2626' : '#059669'),
          borderWidth: 2,
          borderRadius: 6,
          hoverBackgroundColor: '#2563eb'
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${context.parsed.x} shirts`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 5,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }

  renderStatusDoughnutChart() {
    const ctx = document.getElementById('statusDoughnutChart');
    if (!ctx) return;

    const stats = this.tracker.getStats();
    const lowCount = stats.lowStock;
    const okCount = stats.okStock;

    if (this.charts.statusDoughnut) this.charts.statusDoughnut.destroy();

    this.charts.statusDoughnut = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['⚠️ Low (< 3)', '✅ Good (≥ 3)'],
        datasets: [{
          data: [lowCount, okCount],
          backgroundColor: ['rgba(239, 68, 68, 0.8)', 'rgba(16, 185, 129, 0.8)'],
          borderColor: ['#dc2626', '#059669'],
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'right',
            labels: { padding: 20, font: { size: 12, weight: 'bold' } }
          }
        }
      }
    });
  }

  renderLowStockRadarChart() {
    const ctx = document.getElementById('lowStockRadarChart');
    if (!ctx) return;

    const lowKids = this.tracker.kids.filter(k => k.total < 3).slice(0, 6);

    if (lowKids.length === 0) {
      ctx.style.display = 'none';
      return;
    }

    ctx.style.display = 'block';

    if (this.charts.radar) this.charts.radar.destroy();

    this.charts.radar = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: lowKids.map(k => k.name),
        datasets: [{
          label: 'Current Inventory',
          data: lowKids.map(k => k.total),
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          borderColor: '#ef4444',
          borderWidth: 2,
          pointBackgroundColor: '#ef4444',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          hoverPointRadius: 7
        }, {
          label: 'Min Threshold (3)',
          data: Array(lowKids.length).fill(3),
          borderColor: '#fbbf24',
          borderWidth: 2,
          borderDash: [5, 5],
          fill: false,
          pointRadius: 0,
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'bottom' }
        },
        scales: {
          r: {
            beginAtZero: true,
            max: 5
          }
        }
      }
    });
  }

  // ========== TABLES SECTION ==========
  renderTables() {
    this.renderInventoryTable();
    this.renderActivityTable();
  }

  renderInventoryTable() {
    const container = document.getElementById('inventoryTable');
    if (!container) return;

    const sorted = [...this.tracker.kids].sort((a, b) => a.total - b.total);

    let html = `
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Total Shirts</th>
            <th>White</th>
            <th>Red</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
    `;

    sorted.forEach(k => {
      const status = k.total < 3 ? '<span class="badge-alert">⚠️ Low</span>' : '<span class="badge-ok">✅ OK</span>';
      html += `
        <tr class="${k.total < 3 ? 'row-alert' : ''}">
          <td><strong>${k.id}</strong></td>
          <td><strong>${k.name}</strong></td>
          <td class="center"><strong>${k.total}</strong></td>
          <td class="center">${k.colors.white}</td>
          <td class="center">${k.colors.red}</td>
          <td class="center">${status}</td>
          <td class="center">
            <button class="table-btn" data-id="${k.id}" data-action="edit" title="Edit">✏️</button>
            <button class="table-btn" data-id="${k.id}" data-action="reset" title="Reset">🔄</button>
          </td>
        </tr>
      `;
    });

    html += `
        </tbody>
      </table>
    `;

    container.innerHTML = html;

    // Attach table button listeners
    container.querySelectorAll('.table-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.handleTableAction(e));
    });
  }

  renderActivityTable() {
    const container = document.getElementById('activityTable');
    if (!container) return;

    const allLogs = [];
    this.tracker.kids.forEach(k => {
      k.logs.forEach(log => {
        allLogs.push({ kid: k.name, ...log });
      });
    });

    const sorted = allLogs.sort((a, b) => b.ts - a.ts).slice(0, 20);

    let html = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Kid</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
    `;

    sorted.forEach(log => {
      const time = new Date(log.ts).toLocaleString();
      html += `
        <tr>
          <td><small>${time}</small></td>
          <td><strong>${log.kid}</strong></td>
          <td>${log.msg}</td>
        </tr>
      `;
    });

    html += `
        </tbody>
      </table>
    `;

    container.innerHTML = html;
  }

  handleTableAction(e) {
    const btn = e.target;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    const kid = this.tracker.getKidById(id);

    if (action === 'reset') {
      this.tracker.setKid(id, 5, 'dashboard-reset');
      kid.total = 5;
      this.render();
      this.notifications.info('🔄 Reset', `${kid.name} reset to 5 shirts`, 2500);
    } else if (action === 'edit') {
      this.notifications.info('📝 Edit', `Edit feature coming soon for ${kid.name}`, 3000);
    }
  }

  // ========== EXPORT & RESET ==========
  exportData() {
    const csv = this.tracker.exportCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    this.notifications.success('📥 Exported', 'CSV file downloaded', 2500);
  }

  confirmReset() {
    if (confirm('⚠️ Reset all data? This will set all kids to 5 shirts.\n\nThis action cannot be undone!')) {
      this.tracker.reset();
      this.render();
      this.notifications.success('✨ Reset', 'All data has been reset', 3000);
    }
  }
}

// ========== INITIALIZE ON DOCUMENT READY ==========
document.addEventListener('DOMContentLoaded', () => {
  // Check if Chart.js is loaded
  if (typeof Chart === 'undefined') {
    console.error('Chart.js is required but not loaded!');
    alert('Error: Chart.js library not found. Please include it in your HTML.');
    return;
  }

  KidTracker.init();
  new InventoryDashboard();
});
