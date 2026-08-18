/**
 * DoGoodDaily — Main Application Controller
 * Handles UI interactions, public feed rendering, reactions, search & submission
 */

(function () {
  // DOM Elements
  const deedForm = document.getElementById('deedForm');
  const userNameInput = document.getElementById('userName');
  const userCountrySelect = document.getElementById('userCountry');
  const deedDescInput = document.getElementById('deedDescription');
  const charCount = document.getElementById('charCount');
  const nameError = document.getElementById('nameError');
  const descError = document.getElementById('descError');
  const anonToggleBtn = document.getElementById('anonToggleBtn');
  const categoryChips = document.getElementById('categoryChips');
  const selectedCategoryInput = document.getElementById('selectedCategory');
  const totalDeedsCountEl = document.getElementById('totalDeedsCount');
  const deedsFeed = document.getElementById('deedsFeed');
  const emptyFeedState = document.getElementById('emptyFeedState');
  const feedSearch = document.getElementById('feedSearch');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const feedFilterCategory = document.getElementById('feedFilterCategory');
  const inspireMeBtn = document.getElementById('inspireMeBtn');
  const nextPromptBtn = document.getElementById('nextPromptBtn');
  const promptText = document.getElementById('promptText');
  const toastContainer = document.getElementById('toastContainer');
  const submitBtn = document.getElementById('submitBtn');

  // State
  let currentPromptIndex = 0;
  let allDeeds = [];
  let userReactions = new Set(); // Local session memory of reacted items

  // =========================================================================
  // Initialization
  // =========================================================================
  async function init() {
    populateCountries();
    setupEventListeners();
    await loadDeeds();
    updatePrompt();

    // Subscribe to DB changes
    window.db.subscribe(async () => {
      await loadDeeds();
    });

    // Auto update relative timestamps every minute
    setInterval(updateTimestamps, 60000);
  }

  // Populate Countries Dropdown
  function populateCountries() {
    COUNTRIES_LIST.forEach((country) => {
      const opt = document.createElement('option');
      opt.value = country.name;
      opt.setAttribute('data-flag', country.flag);
      opt.textContent = `${country.flag} ${country.name}`;
      userCountrySelect.appendChild(opt);
    });
  }

  // =========================================================================
  // Feed Loading & Rendering
  // =========================================================================
  async function loadDeeds() {
    allDeeds = await window.db.getPublicDeeds();
    updateTotalCounter(allDeeds.length);
    renderFeed();
  }

  function updateTotalCounter(count) {
    totalDeedsCountEl.textContent = Number(count).toLocaleString();
    totalDeedsCountEl.classList.remove('pulse');
    void totalDeedsCountEl.offsetWidth; // Trigger reflow
    totalDeedsCountEl.classList.add('pulse');
  }

  function getFilteredDeeds() {
    const query = feedSearch.value.trim().toLowerCase();
    const cat = feedFilterCategory.value;

    return allDeeds.filter((deed) => {
      const matchesCategory = cat === 'ALL' || deed.category === cat;
      const matchesSearch =
        !query ||
        deed.name.toLowerCase().includes(query) ||
        deed.description.toLowerCase().includes(query) ||
        deed.country.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }

  function renderFeed() {
    const filtered = getFilteredDeeds();
    deedsFeed.innerHTML = '';

    if (filtered.length === 0) {
      emptyFeedState.style.display = 'block';
      return;
    }

    emptyFeedState.style.display = 'none';

    filtered.forEach((deed) => {
      const card = createDeedCard(deed);
      deedsFeed.appendChild(card);
    });
  }

  function createDeedCard(deed) {
    const card = document.createElement('article');
    card.className = `deed-card ${deed.isLocalNew ? 'is-new' : ''}`;
    card.setAttribute('data-id', deed.id);

    const initials = getInitials(deed.name);
    const avatarBg = getAvatarColor(deed.name);
    const timeAgo = formatTimeAgo(deed.timestamp);

    const loveCount = deed.reactions?.love || 0;
    const highfiveCount = deed.reactions?.highfive || 0;
    const starCount = deed.reactions?.star || 0;

    const hasLoved = userReactions.has(`${deed.id}-love`);
    const hasHighfived = userReactions.has(`${deed.id}-highfive`);
    const hasStarred = userReactions.has(`${deed.id}-star`);

    card.innerHTML = `
      <div class="deed-card-header">
        <div class="deed-author-info">
          <div class="avatar-badge" style="background-color: ${avatarBg}">${initials}</div>
          <div class="deed-meta-wrap">
            <div class="deed-author-name">
              ${escapeHtml(deed.name)}
              <span class="country-pill" title="${escapeHtml(deed.country)}">
                ${deed.countryFlag || '🌍'} ${escapeHtml(deed.country)}
              </span>
            </div>
            <time class="deed-timestamp" datetime="${new Date(deed.timestamp).toISOString()}" data-time="${deed.timestamp}">
              ${timeAgo}
            </time>
          </div>
        </div>
        <span class="deed-category-badge">${escapeHtml(deed.category)}</span>
      </div>

      <div class="deed-content">${escapeHtml(deed.description)}</div>

      <div class="deed-card-footer">
        <div class="reaction-group">
          <button type="button" class="btn-reaction ${hasLoved ? 'reacted' : ''}" data-reaction="love" title="Send Love">
            <span>❤️</span>
            <span class="reaction-count">${loveCount}</span>
          </button>
          <button type="button" class="btn-reaction ${hasHighfived ? 'reacted' : ''}" data-reaction="highfive" title="High Five!">
            <span>🙌</span>
            <span class="reaction-count">${highfiveCount}</span>
          </button>
          <button type="button" class="btn-reaction ${hasStarred ? 'reacted' : ''}" data-reaction="star" title="Inspired!">
            <span>🌟</span>
            <span class="reaction-count">${starCount}</span>
          </button>
        </div>
      </div>
    `;

    // Attach reaction listeners
    card.querySelectorAll('.btn-reaction').forEach((btn) => {
      btn.addEventListener('click', () => handleReaction(deed.id, btn.dataset.reaction, btn));
    });

    return card;
  }

  // =========================================================================
  // Reaction Handler
  // =========================================================================
  async function handleReaction(deedId, type, btnEl) {
    const reactionKey = `${deedId}-${type}`;
    if (userReactions.has(reactionKey)) {
      showToast('You already cheered for this deed! 🌟');
      return;
    }

    userReactions.add(reactionKey);
    btnEl.classList.add('reacted');
    
    // Increment count visually
    const countEl = btnEl.querySelector('.reaction-count');
    const current = parseInt(countEl.textContent, 10) || 0;
    countEl.textContent = current + 1;

    // Persist
    await window.db.addReaction(deedId, type);
    showToast('Kindness celebrated! 🙌');
  }

  // =========================================================================
  // Form Submission & Validation
  // =========================================================================
  async function handleFormSubmit(e) {
    e.preventDefault();

    const name = userNameInput.value.trim();
    const desc = deedDescInput.value.trim();
    const country = userCountrySelect.value;
    const category = selectedCategoryInput.value || 'Kindness';

    let isValid = true;

    if (!name) {
      userNameInput.classList.add('is-invalid');
      nameError.classList.add('show');
      isValid = false;
    } else {
      userNameInput.classList.remove('is-invalid');
      nameError.classList.remove('show');
    }

    if (!desc) {
      deedDescInput.classList.add('is-invalid');
      descError.classList.add('show');
      isValid = false;
    } else {
      deedDescInput.classList.remove('is-invalid');
      descError.classList.remove('show');
    }

    if (!isValid) return;

    // Find country flag
    let countryFlag = '🌍';
    if (country) {
      const found = COUNTRIES_LIST.find((c) => c.name === country);
      if (found) countryFlag = found.flag;
    }

    // Submit deed
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="btn-text">Publishing...</span> <span>✨</span>`;

    try {
      const newDeed = await window.db.addDeed({
        name,
        country: country || 'Worldwide',
        countryFlag,
        category,
        description: desc
      });

      if (newDeed.hidden) {
        showToast('Thank you! Your submission has been received and queued for review 🛡️', 'info');
      } else {
        // Confetti burst from submit button location
        const rect = submitBtn.getBoundingClientRect();
        window.launchConfetti(rect.left + rect.width / 2, rect.top);
        showToast('🎉 Your good deed has been logged for the world to see!');
      }

      // Reset form
      deedForm.reset();
      charCount.textContent = '0';
      selectedCategoryInput.value = 'Kindness';
      document.querySelectorAll('#categoryChips .chip').forEach((c, idx) => {
        c.classList.toggle('active', idx === 0);
      });

      // Scroll to feed top smoothly if on mobile
      if (window.innerWidth < 960) {
        document.querySelector('.feed-section').scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      showToast('Error saving deed. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span class="btn-text">Share to the World</span> <span class="btn-icon">🚀</span>`;
    }
  }

  // =========================================================================
  // UI Helpers & Prompts
  // =========================================================================
  function updatePrompt() {
    promptText.textContent = KINDNESS_PROMPTS[currentPromptIndex];
  }

  function nextPrompt() {
    currentPromptIndex = (currentPromptIndex + 1) % KINDNESS_PROMPTS.length;
    promptText.style.opacity = '0';
    setTimeout(() => {
      updatePrompt();
      promptText.style.opacity = '1';
    }, 150);
  }

  function applyPromptToForm() {
    deedDescInput.value = KINDNESS_PROMPTS[currentPromptIndex];
    charCount.textContent = deedDescInput.value.length;
    deedDescInput.focus();
    deedDescInput.classList.remove('is-invalid');
    descError.classList.remove('show');
    showToast('💡 Prompt added to your deed! Feel free to edit.');
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : type === 'info' ? 'toast-info' : 'toast-error'}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  function formatTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 45) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString();
  }

  function updateTimestamps() {
    document.querySelectorAll('.deed-timestamp').forEach((el) => {
      const time = parseInt(el.getAttribute('data-time'), 10);
      if (time) {
        el.textContent = formatTimeAgo(time);
      }
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================
  function setupEventListeners() {
    // Form submit
    deedForm.addEventListener('submit', handleFormSubmit);

    // Character counter
    deedDescInput.addEventListener('input', () => {
      charCount.textContent = deedDescInput.value.length;
      if (deedDescInput.value.trim()) {
        deedDescInput.classList.remove('is-invalid');
        descError.classList.remove('show');
      }
    });

    userNameInput.addEventListener('input', () => {
      if (userNameInput.value.trim()) {
        userNameInput.classList.remove('is-invalid');
        nameError.classList.remove('show');
      }
    });

    // Stay Anonymous button
    anonToggleBtn.addEventListener('click', () => {
      userNameInput.value = 'Anonymous Friend';
      userNameInput.classList.remove('is-invalid');
      nameError.classList.remove('show');
    });

    // Category chips
    categoryChips.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      categoryChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      selectedCategoryInput.value = btn.dataset.category;
    });

    // Search & Filter
    feedSearch.addEventListener('input', () => {
      clearSearchBtn.style.display = feedSearch.value ? 'block' : 'none';
      renderFeed();
    });

    clearSearchBtn.addEventListener('click', () => {
      feedSearch.value = '';
      clearSearchBtn.style.display = 'none';
      renderFeed();
      feedSearch.focus();
    });

    feedFilterCategory.addEventListener('change', renderFeed);

    // Kindness Prompts
    nextPromptBtn.addEventListener('click', nextPrompt);
    inspireMeBtn.addEventListener('click', applyPromptToForm);
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
