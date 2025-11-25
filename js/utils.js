/**
 * ========== SHARED UTILITIES & DATA MANAGEMENT ==========
 * Handles data persistence, shared state, and utility functions
 */

const KidTracker = {
  names: [
    'Aisha', 'Rafi', 'Hannah', 'Noah', 'Mia', 'Arif', 'Lina', 'Omar', 'Sara', 'Ibrahim',
    'Kawsar', 'Tina', 'Zayan', 'Nusrat', 'Evan', 'Rahim', 'Laila', 'Adam', 'Sofia', 'Rashed'
  ],

  kids: [],

  // Initialize with random data
  init() {
    const saved = this.loadFromStorage();
    if (saved && saved.length > 0) {
      this.kids = saved;
    } else {
      this.kids = this.names.map((name, i) => ({
        id: i + 1,
        name,
        total: Math.floor(Math.random() * 4) + 1,
        colors: { white: Math.floor(Math.random() * 3) + 1, red: Math.floor(Math.random() * 2) },
        logs: [{ ts: Date.now(), msg: 'Initialized' }]
      }));
      this.saveToStorage();
    }
  },

  // LocalStorage persistence
  saveToStorage() {
    localStorage.setItem('shirtTrackerData', JSON.stringify(this.kids));
  },

  loadFromStorage() {
    const data = localStorage.getItem('shirtTrackerData');
    return data ? JSON.parse(data) : null;
  },

  // Find kid by ID
  getKidById(id) {
    return this.kids.find(k => k.id === id);
  },

  // Find kid by name
  getKidByName(name) {
    return this.kids.find(k => k.name.toLowerCase() === name.toLowerCase());
  },

  // Update kid inventory
  updateKid(id, delta, reason = '') {
    const kid = this.getKidById(id);
    if (!kid) return false;

    kid.total = Math.max(0, kid.total + delta);
    this.logAction(kid, `${delta > 0 ? '+' : ''}${delta} (${reason})`);
    this.saveToStorage();
    return true;
  },

  // Set kid inventory to specific value
  setKid(id, value, reason = '') {
    const kid = this.getKidById(id);
    if (!kid) return false;

    kid.total = Math.max(0, value);
    this.logAction(kid, `set to ${value} (${reason})`);
    this.saveToStorage();
    return true;
  },

  // Log action for a kid
  logAction(kid, msg) {
    kid.logs.push({ ts: Date.now(), msg });
  },

  // Get statistics
  getStats() {
    const total = this.kids.reduce((sum, k) => sum + k.total, 0);
    const lowStock = this.kids.filter(k => k.total < 3).length;
    const okStock = this.kids.length - lowStock;

    return {
      total,
      lowStock,
      okStock,
      totalKids: this.kids.length,
      average: (total / this.kids.length).toFixed(2),
      min: Math.min(...this.kids.map(k => k.total)),
      max: Math.max(...this.kids.map(k => k.total))
    };
  },

  // Get inventory by status
  getByStatus(status) {
    if (status === 'low') return this.kids.filter(k => k.total < 3);
    if (status === 'ok') return this.kids.filter(k => k.total >= 3);
    return this.kids;
  },

  // Get inventory distribution
  getDistribution() {
    const distribution = {};
    this.kids.forEach(k => {
      const count = k.total;
      distribution[count] = (distribution[count] || 0) + 1;
    });
    return distribution;
  },

  // Export data as CSV
  exportCSV() {
    let csv = 'ID,Name,Total Shirts,White,Red,Status\n';
    this.kids.forEach(k => {
      const status = k.total < 3 ? 'LOW' : 'OK';
      csv += `${k.id},"${k.name}",${k.total},${k.colors.white},${k.colors.red},${status}\n`;
    });
    return csv;
  },

  // Reset all data
  reset() {
    this.kids = this.names.map((name, i) => ({
      id: i + 1,
      name,
      total: 5,
      colors: { white: 4, red: 1 },
      logs: [{ ts: Date.now(), msg: 'Reset' }]
    }));
    this.saveToStorage();
  }
};

// ========== VOICE UTILITIES ==========
const VoiceService = {
  recognition: null,
  isListening: false,

  init(onResult, onError) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return false;

    this.recognition = new SR();
    this.recognition.lang = 'en-US';
    this.recognition.interimResults = false;
    this.recognition.maxAlternatives = 1;

    this.recognition.onresult = (e) => {
      const text = e.results[0][0].transcript.trim();
      onResult(text);
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.onerror = (e) => {
      onError(e.error);
    };

    return true;
  },

  start() {
    if (!this.recognition) return false;
    this.isListening = true;
    this.recognition.start();
    return true;
  },

  stop() {
    if (this.recognition) {
      this.isListening = false;
      this.recognition.stop();
    }
  },

  speak(text) {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
};

// ========== NOTIFICATION SYSTEM ==========
class NotificationManager {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  show(title, message, type = 'info', duration = 4000) {
    const box = document.createElement('div');
    box.className = `floating-box ${type}`;
    box.innerHTML = `<h4>${title}</h4><p>${message}</p>`;

    this.container.appendChild(box);

    if (duration > 0) {
      setTimeout(() => {
        if (box.parentNode) {
          box.classList.add('removing');
          setTimeout(() => box.remove(), 300);
        }
      }, duration);
    }

    return box;
  }

  success(title, message, duration = 2500) {
    return this.show(title, message, 'success', duration);
  }

  error(title, message, duration = 3000) {
    return this.show(title, message, 'alert', duration);
  }

  info(title, message, duration = 3500) {
    return this.show(title, message, 'info', duration);
  }
}

// ========== EXPORT FOR USE IN OTHER MODULES ==========
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KidTracker, VoiceService, NotificationManager };
}
