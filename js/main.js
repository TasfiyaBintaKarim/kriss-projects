/**
 * ========== MAIN TRACKING PAGE LOGIC ==========
 * Handles kid cards carousel, alert system, and real-time updates
 */

class ShirtTracker {
  constructor() {
    this.tracker = KidTracker;
    this.notifications = new NotificationManager('floatingContainer');
    this.activeKid = null;
    this.currentFilter = 'all';
    this.currentSearch = '';
    this.listening = false;

    this.initializeElements();
    this.attachEventListeners();
    this.initVoice();
    this.render();
  }

  initializeElements() {
    this.grid = document.getElementById('kidsGrid');
    this.searchInput = document.getElementById('search');
    this.searchClear = document.getElementById('searchClear');
    this.backdrop = document.getElementById('modalBackdrop');
    this.voiceBtn = document.getElementById('voiceToggle');
    this.filterBtns = document.querySelectorAll('.filter-btn');
    this.alertSection = document.getElementById('alertSection');
    this.alertKids = document.getElementById('alertKids');
    this.alertCount = document.getElementById('alertCount');
    this.prevBtn = document.getElementById('prevBtn');
    this.nextBtn = document.getElementById('nextBtn');
  }

  attachEventListeners() {
    // Search
    this.searchInput.addEventListener('input', (e) => {
      this.currentSearch = e.target.value;
      this.render();
    });

    this.searchClear.addEventListener('click', () => {
      this.searchInput.value = '';
      this.currentSearch = '';
      this.render();
      this.searchInput.focus();
    });

    // Filters
    this.filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentFilter = btn.dataset.filter;
        this.render();
      });
    });

    // Carousel
    this.prevBtn.addEventListener('click', () => this.scroll(-210));
    this.nextBtn.addEventListener('click', () => this.scroll(210));
    this.grid.addEventListener('scroll', () => this.updateCarouselButtons());
    window.addEventListener('resize', () => this.updateCarouselButtons());

    // Grid clicks
    this.grid.addEventListener('click', (e) => this.handleGridClick(e));

    // Keyboard
    document.addEventListener('keydown', (e) => this.handleKeyboard(e));

    // Voice
    this.voiceBtn.addEventListener('click', () => this.toggleVoice());

    // Modal
    document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
    document.getElementById('addOne').addEventListener('click', () => this.addOne());
    document.getElementById('removeOne').addEventListener('click', () => this.removeOne());
    document.getElementById('markLost').addEventListener('click', () => this.markLost());
    document.getElementById('markFound').addEventListener('click', () => this.markFound());
    document.getElementById('laundryReturned').addEventListener('click', () => this.laundryReturned());

    document.querySelectorAll('[data-set]').forEach(btn => {
      btn.addEventListener('click', (e) => this.quickSet(Number(e.target.dataset.set)));
    });

    // Close modal on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
    });
  }

  initVoice() {
    const supported = VoiceService.init(
      (text) => this.handleVoiceCommand(text),
      (error) => this.notifications.error('🎤 Voice Error', `Error: ${error}`, 3000)
    );

    if (!supported) {
      this.voiceBtn.disabled = true;
      this.voiceBtn.title = 'Voice not supported in this browser';
    }
  }

  // ========== RENDER FUNCTIONS ==========
  render() {
    this.renderGrid();
    this.renderAlert();
  }

  getFilteredKids() {
    return this.tracker.kids.filter(k => {
      const matchesSearch = k.name.toLowerCase().includes(this.currentSearch.toLowerCase());
      if (this.currentFilter === 'low') return matchesSearch && k.total < 3;
      if (this.currentFilter === 'ok') return matchesSearch && k.total >= 3;
      return matchesSearch;
    });
  }

  renderGrid() {
    this.grid.innerHTML = '';
    const filtered = this.getFilteredKids();

    if (filtered.length === 0) {
      this.grid.innerHTML = `<div style="color: #fff; padding: 20px; text-align: center; width: 100%;">No kids found</div>`;
      this.updateCarouselButtons();
      return;
    }

    filtered.forEach((k) => {
      const card = this.createCardElement(k);
      this.grid.appendChild(card);
    });

    this.updateCarouselButtons();
  }

  createCardElement(k) {
    const card = document.createElement('article');
    card.className = 'card';
    if (k.total < 3) card.classList.add('low-stock');
    if (this.activeKid && this.activeKid.id === k.id) card.classList.add('selected');

    card.innerHTML = `
      <div class="kid-header">
        <div class="avatar">${k.name[0]}</div>
        <div class="kid-info">
          <h3 class="kid-name">${k.name}</h3>
          <p class="kid-id">ID: ${k.id}</p>
        </div>
        <div class="shirt-count">
          <p class="count-number">${k.total}</p>
          <p class="count-label">shirts</p>
        </div>
      </div>

      <div class="card-badges">
        <div class="badge status ${k.total < 3 ? 'low' : ''}">
          ${k.total < 3 ? '⚠️ Low' : '✅ OK'}
        </div>
        <div class="badge">${k.colors.red > 0 ? '🔴 Fri' : '⚪ Mon-Thu'}</div>
      </div>

      <div class="card-actions">
        <div class="action-buttons">
          <button class="action-btn" data-action="open" data-id="${k.id}" title="Open details">📖</button>
          <button class="action-btn" data-action="-1" data-id="${k.id}" title="Remove 1">➖</button>
          <button class="action-btn" data-action="+1" data-id="${k.id}" title="Add 1">➕</button>
        </div>
        <span class="timestamp">Just now</span>
      </div>
    `;

    return card;
  }

  renderAlert() {
    const lowKids = this.tracker.kids.filter(k => k.total < 3);

    if (lowKids.length === 0) {
      this.alertSection.style.display = 'none';
      return;
    }

    this.alertSection.style.display = 'block';
    this.alertCount.textContent = lowKids.length;
    this.alertKids.innerHTML = '';

    lowKids.forEach(k => {
      const badge = document.createElement('div');
      badge.className = 'alert-kid';
      badge.innerHTML = `${k.name} (${k.total})`;
      badge.addEventListener('click', () => this.openModal(k.id));
      this.alertKids.appendChild(badge);
    });
  }

  // ========== CAROUSEL FUNCTIONS ==========
  scroll(amount) {
    this.grid.scrollBy({ left: amount, behavior: 'smooth' });
  }

  updateCarouselButtons() {
    this.prevBtn.disabled = this.grid.scrollLeft <= 10;
    this.nextBtn.disabled = this.grid.scrollLeft + this.grid.clientWidth >= this.grid.scrollWidth - 10;

    const items = this.grid.querySelectorAll('.card').length;
    const visibleItems = Math.ceil(this.grid.clientWidth / 210);
    const currentPos = Math.ceil(this.grid.scrollLeft / 210) + 1;
    document.getElementById('scrollPos').textContent = Math.min(currentPos, items);
    document.getElementById('scrollTotal').textContent = items;
  }

  // ========== MODAL FUNCTIONS ==========
  openModal(id) {
    this.activeKid = this.tracker.getKidById(id);
    if (!this.activeKid) return;

    document.getElementById('modalName').textContent = this.activeKid.name;
    document.getElementById('modalSubtitle').textContent = `ID: ${this.activeKid.id}`;
    document.getElementById('modalTotal').textContent = this.activeKid.total;

    this.renderColors();
    this.renderLogs();

    this.backdrop.classList.add('show');
    this.renderGrid();
  }

  closeModal() {
    this.activeKid = null;
    this.backdrop.classList.remove('show');
    this.renderGrid();
  }

  renderColors() {
    const colorList = document.getElementById('colorList');
    colorList.innerHTML = '';

    ['white', 'red'].forEach(c => {
      const badge = document.createElement('div');
      badge.className = 'color-badge';
      const bgColor = c === 'white' ? '#fff' : '#ef4444';
      const textColor = c === 'white' ? '#000' : '#fff';
      badge.style.background = bgColor;
      badge.style.color = textColor;
      badge.textContent = `${c}: ${this.activeKid.colors[c] || 0}`;
      colorList.appendChild(badge);
    });
  }

  renderLogs() {
    const logList = document.getElementById('logList');
    logList.innerHTML = '';

    const recent = [...this.activeKid.logs].reverse().slice(0, 10);

    if (recent.length === 0) {
      logList.innerHTML = '<li style="color: var(--muted); text-align: center; padding: 12px 0;">No activity</li>';
      return;
    }

    recent.forEach(log => {
      const li = document.createElement('li');
      li.className = 'log-item';
      const time = new Date(log.ts).toLocaleTimeString();
      li.innerHTML = `
        <span class="log-time">${time}</span>
        <span>${log.msg}</span>
      `;
      logList.appendChild(li);
    });
  }

  // ========== INVENTORY ACTIONS ==========
  addOne() {
    if (!this.activeKid) return;
    this.tracker.updateKid(this.activeKid.id, 1, 'ui');
    document.getElementById('modalTotal').textContent = this.activeKid.total;
    this.renderLogs();
    this.render();
    this.notifications.success('✅ Added', `Added to ${this.activeKid.name}`, 2500);
  }

  removeOne() {
    if (!this.activeKid) return;
    this.tracker.updateKid(this.activeKid.id, -1, 'ui');
    document.getElementById('modalTotal').textContent = this.activeKid.total;
    this.renderLogs();
    this.render();
    this.notifications.error('⚠️ Removed', `Removed from ${this.activeKid.name}`, 2500);
  }

  markLost() {
    if (!this.activeKid) return;
    this.tracker.updateKid(this.activeKid.id, -1, 'lost');
    this.renderLogs();
    this.render();
    this.notifications.error('❌ Lost', `Marked as lost`, 2500);
  }

  markFound() {
    if (!this.activeKid) return;
    this.tracker.updateKid(this.activeKid.id, 1, 'found');
    this.renderLogs();
    this.render();
    this.notifications.success('🔍 Found', `Found!`, 2500);
  }

  quickSet(value) {
    if (!this.activeKid) return;
    this.tracker.setKid(this.activeKid.id, value, 'quick-set');
    this.activeKid.total = value;
    document.getElementById('modalTotal').textContent = value;
    this.renderLogs();
    this.render();
    this.notifications.info('🔧 Set', `Set to ${value} shirts`, 2500);
  }

  laundryReturned() {
    let count = 0;
    this.tracker.kids.forEach(k => {
      if (k.total < 3) {
        this.tracker.setKid(k.id, 3, 'laundry');
        k.total = 3;
        count++;
      }
    });
    this.render();
    this.closeModal();
    this.notifications.success('🧺 Laundry', `Updated ${count} kids`, 3000);
  }

  // ========== EVENT HANDLERS ==========
  handleGridClick(e) {
    const btn = e.target.closest('button');
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    const kid = this.tracker.getKidById(id);

    if (action === 'open') {
      this.openModal(id);
    } else if (action === '+1') {
      this.tracker.updateKid(id, 1, 'manual');
      this.render();
      this.notifications.success('➕ Added', `Added to ${kid.name}`, 2500);
    } else if (action === '-1') {
      this.tracker.updateKid(id, -1, 'manual');
      this.render();
      this.notifications.error('➖ Removed', `Removed from ${kid.name}`, 2500);
    }
  }

  handleKeyboard(e) {
    if (e.key === 'Escape') this.closeModal();
    if (e.key === 'ArrowLeft') this.prevBtn.click();
    if (e.key === 'ArrowRight') this.nextBtn.click();
    if (e.key === '+' || e.key === '=') {
      if (this.activeKid) this.addOne();
    }
    if (e.key === '-') {
      if (this.activeKid) this.removeOne();
    }
  }

  toggleVoice() {
    if (this.listening) {
      VoiceService.stop();
      this.listening = false;
      this.voiceBtn.classList.remove('listening');
      this.voiceBtn.textContent = '🎙️ Speak';
    } else {
      const started = VoiceService.start();
      if (started) {
        this.listening = true;
        this.voiceBtn.classList.add('listening');
        this.voiceBtn.textContent = '🎙️ Listening...';
      }
    }
  }

  // ========== VOICE COMMANDS ==========
  handleVoiceCommand(text) {
    const lower = text.toLowerCase();

    // Query: How many shirts
    if (lower.match(/how many|what.*shirts|inventory/i)) {
      const name = this.extractName(lower);
      if (name) {
        const k = this.tracker.getKidByName(name);
        if (k) {
          const msg = `${k.name} has ${k.total} shirts.`;
          VoiceService.speak(msg);
          this.notifications.info('📊 Info', msg, 3500);
          return;
        }
      }
      const stats = this.tracker.getStats();
      const msg = `Total kids: ${stats.totalKids}. Total shirts: ${stats.total}.`;
      VoiceService.speak(msg);
      this.notifications.info('📊 Overview', msg, 3500);
      return;
    }

    // Add one
    if (lower.match(/add|plus|increase/i)) {
      const name = this.extractName(lower);
      if (name) {
        const k = this.tracker.getKidByName(name);
        if (k) {
          this.tracker.updateKid(k.id, 1, 'voice');
          const m = `Added 1 to ${k.name}. Now ${k.total} shirts.`;
          VoiceService.speak(m);
          this.notifications.success('✅ Added', m, 3000);
          this.render();
          return;
        }
      }
    }

    // Remove/Lost
    if (lower.match(/remove|minus|lost|decrease/i)) {
      const name = this.extractName(lower);
      if (name) {
        const k = this.tracker.getKidByName(name);
        if (k) {
          this.tracker.updateKid(k.id, -1, 'voice');
          const m = `Removed 1 from ${k.name}. Now ${k.total} shirts.`;
          VoiceService.speak(m);
          this.notifications.error('⚠️ Removed', m, 3000);
          this.render();
          return;
        }
      }
    }

    // List low stock
    if (lower.match(/low|list.*low|which.*low/i)) {
      const low = this.tracker.kids.filter(k => k.total < 3).map(k => k.name);
      const m = low.length ? `Low stock: ${low.join(', ')}` : 'All kids have plenty!';
      VoiceService.speak(m);
      this.notifications.info('📋 Low Stock', m, low.length > 0 ? 'alert' : 'success', 4000);
      return;
    }

    // Set command
    const setMatch = lower.match(/set\s+(\w+)\s+to\s+(\d+)/);
    if (setMatch) {
      const k = this.tracker.getKidByName(setMatch[1]);
      if (k) {
        this.tracker.setKid(k.id, Number(setMatch[2]), 'voice-set');
        const m = `${k.name} set to ${setMatch[2]} shirts`;
        VoiceService.speak(m);
        this.notifications.info('🔧 Updated', m, 3000);
        this.render();
        return;
      }
    }

    // Fallback
    const fallback = 'Try: add one to Aisha, or how many shirts does Mia have.';
    VoiceService.speak(fallback);
    this.notifications.error('❓ Not Understood', fallback, 4000);
  }

  extractName(phrase) {
    for (const name of this.tracker.names) {
      if (phrase.includes(name.toLowerCase())) return name;
    }
    return null;
  }
}

// ========== INITIALIZE ON DOCUMENT READY ==========
document.addEventListener('DOMContentLoaded', () => {
  KidTracker.init();
  new ShirtTracker();
});
