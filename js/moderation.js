/**
 * DoGoodDaily — Moderation & Content Safety Engine
 * Detects spam, scams, suggestive content, vulgarity, and customizable blocklist terms.
 */

(function () {
  const DEFAULT_BLOCKLIST = [
    // Spam & Scams
    "crypto", "bitcoin", "ethereum", "wallet", "free money", "cashapp", "telegram",
    "whatsapp me", "click here", "dating", "casino", "poker", "viagra", "cialis",
    "onlyfans", "sugar daddy", "sugar mommy", "investment return", "forex",
    // Suggestive & Inappropriate terms
    "horny", "nude", "nudes", "sexy", "porn", "xxx", "hookup", "escort", "nsfw",
    "fetish", "sensual", "erotic", "fuck", "bitch", "asshole", "shit", "dick", "pussy"
  ];

  const BLOCKLIST_STORAGE_KEY = 'dogooddaily_blocklist_v1';
  const MOD_SETTINGS_KEY = 'dogooddaily_mod_settings_v1';

  class ContentModerator {
    constructor() {
      this.customBlocklist = this._loadBlocklist();
      this.settings = this._loadSettings();
    }

    _loadBlocklist() {
      try {
        const stored = localStorage.getItem(BLOCKLIST_STORAGE_KEY);
        if (stored) {
          return JSON.parse(stored);
        }
      } catch (e) {
        console.warn('Could not load custom blocklist', e);
      }
      return [...DEFAULT_BLOCKLIST];
    }

    _loadSettings() {
      try {
        const stored = localStorage.getItem(MOD_SETTINGS_KEY);
        if (stored) {
          return JSON.parse(stored);
        }
      } catch (e) {}
      return {
        autoQuarantine: true, // Auto-hide suspicious posts from public feed
        blockLinks: true,      // Flag posts containing raw links
        minWords: 2
      };
    }

    saveBlocklist(words) {
      this.customBlocklist = Array.from(new Set(words.map(w => w.trim().toLowerCase()).filter(Boolean)));
      try {
        localStorage.setItem(BLOCKLIST_STORAGE_KEY, JSON.stringify(this.customBlocklist));
      } catch (e) {}
    }

    saveSettings(settings) {
      this.settings = { ...this.settings, ...settings };
      try {
        localStorage.setItem(MOD_SETTINGS_KEY, JSON.stringify(this.settings));
      } catch (e) {}
    }

    getBlocklist() {
      return [...this.customBlocklist];
    }

    getSettings() {
      return { ...this.settings };
    }

    /**
     * Scan deed submission for spam, links, or inappropriate keywords
     * @param {string} text - Deed text
     * @param {string} name - Author name
     * @returns {Object} { isFlagged: boolean, isBlocked: boolean, reasons: string[], flaggedWords: string[] }
     */
    scanContent(text, name = '') {
      const fullText = `${name} ${text}`.toLowerCase();
      const reasons = [];
      const flaggedWords = [];

      // 1. Link / URL Detection
      const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.(com|org|net|xyz|ru|to|top|info|biz|link|site|online|live)\b)/gi;
      if (this.settings.blockLinks && urlRegex.test(fullText)) {
        reasons.push('Contains external links or web URLs');
        flaggedWords.push('URL/Link');
      }

      // 2. Keyword Blocklist Check
      for (const word of this.customBlocklist) {
        if (!word) continue;
        // Match word boundaries or substring depending on length
        const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = new RegExp(`\\b${escaped}\\b`, 'i');
        if (pattern.test(fullText) || (word.length > 5 && fullText.includes(word))) {
          if (!flaggedWords.includes(word)) {
            flaggedWords.push(word);
          }
        }
      }

      if (flaggedWords.length > 0) {
        reasons.push(`Contains blocked/suggestive terms: ${flaggedWords.join(', ')}`);
      }

      // 3. Repeated Characters Gibberish Spam (e.g. "aaaaaaa", "asdfasdfasdf")
      const gibberishRegex = /(.)\1{6,}/gi;
      if (gibberishRegex.test(text)) {
        reasons.push('Contains excessive repetitive characters (potential bot spam)');
      }

      // 4. Crypto / Wallet addresses pattern
      const walletRegex = /\b(0x[a-fA-F0-9]{30,}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})\b/;
      if (walletRegex.test(text)) {
        reasons.push('Suspected cryptocurrency address / transfer scam');
      }

      const isFlagged = reasons.length > 0;
      const isBlocked = isFlagged && this.settings.autoQuarantine;

      return {
        isFlagged,
        isBlocked,
        reasons,
        flaggedWords
      };
    }
  }

  // Global Moderator Instance
  window.moderator = new ContentModerator();
})();
