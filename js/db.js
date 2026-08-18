/**
 * DoGoodDaily — Database Layer (Updated with Admin & Moderation Operations)
 * Ultra-lightweight pluggable persistence (LocalStorage + optional Cloud sync)
 */

class DeedDatabase {
  constructor() {
    this.STORAGE_KEY = 'dogooddaily_deeds_v1';
    this.PIN_STORAGE_KEY = 'dogooddaily_admin_pin_v1';
    this.DEFAULT_PIN = 'dogoodadmin';
    this.listeners = [];
    this._init();
  }

  _init() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) {
        // Seed initial friendly global deeds
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(INITIAL_SEEDS));
      }
      const pin = localStorage.getItem(this.PIN_STORAGE_KEY);
      if (!pin) {
        localStorage.setItem(this.PIN_STORAGE_KEY, this.DEFAULT_PIN);
      }
    } catch (e) {
      console.warn('LocalStorage unavailable, falling back to memory store', e);
      this._memoryStore = [...INITIAL_SEEDS];
    }
  }

  _getStore() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : (this._memoryStore || []);
    } catch (e) {
      return this._memoryStore || [];
    }
  }

  _saveStore(deeds) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(deeds));
    } catch (e) {
      this._memoryStore = deeds;
    }
    this._notify(deeds);
  }

  _notify(deeds) {
    this.listeners.forEach(cb => {
      try { cb(deeds); } catch (err) { console.error(err); }
    });
  }

  /**
   * Subscribe to real-time database changes
   */
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  /**
   * Get public deeds (excluding hidden/quarantined deeds) sorted newest first
   */
  async getPublicDeeds() {
    const deeds = this._getStore();
    return deeds
      .filter(d => !d.hidden)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Get all deeds (for Admin Control view)
   */
  async getAdminDeeds() {
    const deeds = this._getStore();
    return [...deeds].sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Get total count of public deeds
   */
  async getTotalCount() {
    const deeds = this._getStore();
    return deeds.filter(d => !d.hidden).length;
  }

  /**
   * Add a new deed entry
   */
  async addDeed(deedData) {
    // Run automated moderation scan
    let modResult = { isFlagged: false, isBlocked: false, reasons: [] };
    if (window.moderator) {
      modResult = window.moderator.scanContent(deedData.description, deedData.name);
    }

    const newDeed = {
      id: 'deed-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6),
      name: deedData.name.trim() || 'Anonymous Friend',
      country: deedData.country || 'Worldwide',
      countryFlag: deedData.countryFlag || '🌍',
      category: deedData.category || 'Kindness',
      description: deedData.description.trim(),
      timestamp: Date.now(),
      reactions: { love: 1, highfive: 0, star: 0 },
      isFlagged: modResult.isFlagged,
      flagReasons: modResult.reasons,
      hidden: modResult.isBlocked, // Hidden from public feed if auto-quarantined
      isLocalNew: true
    };

    const deeds = this._getStore();
    deeds.unshift(newDeed);
    this._saveStore(deeds);
    return newDeed;
  }

  /**
   * Increment a reaction on a deed
   */
  async addReaction(deedId, reactionType) {
    const deeds = this._getStore();
    const deed = deeds.find(d => d.id === deedId);
    if (deed) {
      if (!deed.reactions) {
        deed.reactions = { love: 0, highfive: 0, star: 0 };
      }
      deed.reactions[reactionType] = (deed.reactions[reactionType] || 0) + 1;
      this._saveStore(deeds);
      return deed.reactions[reactionType];
    }
    return 0;
  }

  // =========================================================================
  // Admin Moderation Methods
  // =========================================================================

  /**
   * Delete deed permanently
   */
  async deleteDeed(deedId) {
    let deeds = this._getStore();
    deeds = deeds.filter(d => d.id !== deedId);
    this._saveStore(deeds);
    return true;
  }

  /**
   * Delete all flagged/spam deeds in one click
   */
  async deleteFlaggedDeeds() {
    let deeds = this._getStore();
    const initialCount = deeds.length;
    deeds = deeds.filter(d => !d.isFlagged && !d.hidden);
    this._saveStore(deeds);
    return initialCount - deeds.length;
  }

  /**
   * Toggle hide status of a deed
   */
  async toggleHideDeed(deedId, shouldHide) {
    const deeds = this._getStore();
    const deed = deeds.find(d => d.id === deedId);
    if (deed) {
      deed.hidden = typeof shouldHide === 'boolean' ? shouldHide : !deed.hidden;
      this._saveStore(deeds);
      return deed.hidden;
    }
    return false;
  }

  /**
   * Update or redact deed content
   */
  async updateDeedText(deedId, newDescription, newName) {
    const deeds = this._getStore();
    const deed = deeds.find(d => d.id === deedId);
    if (deed) {
      if (typeof newDescription === 'string') deed.description = newDescription.trim();
      if (typeof newName === 'string') deed.name = newName.trim();
      // Re-scan with moderator
      if (window.moderator) {
        const check = window.moderator.scanContent(deed.description, deed.name);
        deed.isFlagged = check.isFlagged;
        deed.flagReasons = check.reasons;
      }
      this._saveStore(deeds);
      return deed;
    }
    return null;
  }

  /**
   * Verify Admin PIN
   */
  verifyPin(inputPin) {
    const currentPin = localStorage.getItem(this.PIN_STORAGE_KEY) || this.DEFAULT_PIN;
    return inputPin === currentPin;
  }

  /**
   * Update Admin PIN
   */
  setAdminPin(newPin) {
    if (!newPin || newPin.length < 4) return false;
    localStorage.setItem(this.PIN_STORAGE_KEY, newPin);
    return true;
  }
}

// Global instance
window.db = new DeedDatabase();
