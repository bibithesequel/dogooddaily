/**
 * DoGoodDaily — Database Layer
 * Ultra-lightweight pluggable persistence (LocalStorage + optional Cloud sync)
 */

class DeedDatabase {
  constructor() {
    this.STORAGE_KEY = 'dogooddaily_deeds_v1';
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
   * Get all deeds sorted chronologically (newest first)
   */
  async getAllDeeds() {
    const deeds = this._getStore();
    return [...deeds].sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Get total deeds count
   */
  async getTotalCount() {
    const deeds = this._getStore();
    return deeds.length;
  }

  /**
   * Add a new deed entry
   * @param {Object} deedData - { name, country, countryFlag, category, description }
   */
  async addDeed(deedData) {
    const newDeed = {
      id: 'deed-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6),
      name: deedData.name.trim() || 'Anonymous Friend',
      country: deedData.country || 'Worldwide',
      countryFlag: deedData.countryFlag || '🌍',
      category: deedData.category || 'Kindness',
      description: deedData.description.trim(),
      timestamp: Date.now(),
      reactions: { love: 1, highfive: 0, star: 0 },
      isLocalNew: true
    };

    const deeds = this._getStore();
    deeds.unshift(newDeed);
    this._saveStore(deeds);
    return newDeed;
  }

  /**
   * Increment a reaction on a deed
   * @param {string} deedId 
   * @param {string} reactionType ('love' | 'highfive' | 'star')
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
}

// Global instance
window.db = new DeedDatabase();
