/**
 * DoGoodDaily — Admin Control Center Controller
 * Manages moderation, spam filtering, blocklists, and deed CRUD
 */

(function () {
  const SESSION_AUTH_KEY = 'dogooddaily_admin_session_auth';

  // DOM Elements
  const authGate = document.getElementById('authGate');
  const authForm = document.getElementById('authForm');
  const adminPinInput = document.getElementById('adminPinInput');
  const togglePinVisBtn = document.getElementById('togglePinVisBtn');
  const authError = document.getElementById('authError');
  const adminApp = document.getElementById('adminApp');
  const logoutBtn = document.getElementById('logoutBtn');

  // KPI Elements
  const kpiTotal = document.getElementById('kpiTotal');
  const kpiLive = document.getElementById('kpiLive');
  const kpiFlagged = document.getElementById('kpiFlagged');
  const kpiHidden = document.getElementById('kpiHidden');

  // Tabs & Lists
  const tabBtns = document.querySelectorAll('.tab-btn');
  const deedsTabContent = document.getElementById('deedsTabContent');
  const settingsTabContent = document.getElementById('settingsTabContent');
  const adminDeedsList = document.getElementById('adminDeedsList');
  const adminEmptyState = document.getElementById('adminEmptyState');
  const adminSearch = document.getElementById('adminSearch');
  const adminCategoryFilter = document.getElementById('adminCategoryFilter');

  // Tab Count Badges
  const tabCountAll = document.getElementById('tabCountAll');
  const tabCountFlagged = document.getElementById('tabCountFlagged');
  const tabCountHidden = document.getElementById('tabCountHidden');

  // Bulk Actions
  const bulkDeleteFlaggedBtn = document.getElementById('bulkDeleteFlaggedBtn');
  const exportDataBtn = document.getElementById('exportDataBtn');
  const rescanBtn = document.getElementById('rescanBtn');

  // Settings Elements
  const blocklistChips = document.getElementById('blocklistChips');
  const addKeywordForm = document.getElementById('addKeywordForm');
  const newKeywordInput = document.getElementById('newKeywordInput');
  const resetBlocklistBtn = document.getElementById('resetBlocklistBtn');
  const autoQuarantineToggle = document.getElementById('autoQuarantineToggle');
  const blockLinksToggle = document.getElementById('blockLinksToggle');
  const changePinForm = document.getElementById('changePinForm');
  const newPinInput = document.getElementById('newPinInput');

  // Edit Modal
  const editDeedModal = document.getElementById('editDeedModal');
  const editDeedForm = document.getElementById('editDeedForm');
  const editDeedId = document.getElementById('editDeedId');
  const editDeedAuthor = document.getElementById('editDeedAuthor');
  const editDeedText = document.getElementById('editDeedText');
  const closeEditModalBtn = document.getElementById('closeEditModalBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  // State
  let currentTab = 'all'; // 'all' | 'flagged' | 'hidden' | 'settings'
  let allDeeds = [];

  // =========================================================================
  // Authentication Flow
  // =========================================================================
  function checkAuth() {
    const isAuthed = sessionStorage.getItem(SESSION_AUTH_KEY) === 'true';
    if (isAuthed) {
      authGate.style.display = 'none';
      adminApp.style.display = 'block';
      initDashboard();
    } else {
      authGate.style.display = 'flex';
      adminApp.style.display = 'none';
      adminPinInput.focus();
    }
  }

  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const pin = adminPinInput.value.trim();
    if (window.db.verifyPin(pin)) {
      sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
      authError.style.display = 'none';
      authGate.style.display = 'none';
      adminApp.style.display = 'block';
      showToast('Welcome to the Control Center 🛡️');
      initDashboard();
    } else {
      authError.style.display = 'block';
      adminPinInput.classList.add('is-invalid');
      adminPinInput.focus();
    }
  });

  togglePinVisBtn.addEventListener('click', () => {
    const isPassword = adminPinInput.type === 'password';
    adminPinInput.type = isPassword ? 'text' : 'password';
    togglePinVisBtn.textContent = isPassword ? '🙈' : '👁️';
  });

  logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_AUTH_KEY);
    checkAuth();
  });

  // =========================================================================
  // Dashboard Initialization
  // =========================================================================
  async function initDashboard() {
    await loadData();
    renderBlocklist();
    loadSettingsUI();
    setupEventListeners();
  }

  async function loadData() {
    allDeeds = await window.db.getAdminDeeds();
    updateKPIs();
    renderDeeds();
  }

  function updateKPIs() {
    const total = allDeeds.length;
    const live = allDeeds.filter(d => !d.hidden).length;
    const flagged = allDeeds.filter(d => d.isFlagged).length;
    const hidden = allDeeds.filter(d => d.hidden).length;

    kpiTotal.textContent = total;
    kpiLive.textContent = live;
    kpiFlagged.textContent = flagged;
    kpiHidden.textContent = hidden;

    tabCountAll.textContent = total;
    tabCountFlagged.textContent = flagged;
    tabCountHidden.textContent = hidden;
  }

  // =========================================================================
  // Deeds Moderation View
  // =========================================================================
  function getFilteredDeeds() {
    const query = adminSearch.value.trim().toLowerCase();
    const cat = adminCategoryFilter.value;

    return allDeeds.filter((deed) => {
      // Tab filter
      if (currentTab === 'flagged' && !deed.isFlagged) return false;
      if (currentTab === 'hidden' && !deed.hidden) return false;

      // Category filter
      if (cat !== 'ALL' && deed.category !== cat) return false;

      // Search query
      if (query) {
        const full = `${deed.name} ${deed.description} ${deed.country} ${(deed.flagReasons || []).join(' ')}`.toLowerCase();
        if (!full.includes(query)) return false;
      }

      return true;
    });
  }

  function renderDeeds() {
    if (currentTab === 'settings') return;

    const filtered = getFilteredDeeds();
    adminDeedsList.innerHTML = '';

    if (filtered.length === 0) {
      adminEmptyState.style.display = 'block';
      return;
    }

    adminEmptyState.style.display = 'none';

    filtered.forEach((deed) => {
      const row = createAdminDeedRow(deed);
      adminDeedsList.appendChild(row);
    });
  }

  function createAdminDeedRow(deed) {
    const card = document.createElement('div');
    card.className = `admin-deed-row ${deed.hidden ? 'row-hidden' : ''} ${deed.isFlagged ? 'row-flagged' : ''}`;
    card.setAttribute('data-id', deed.id);

    const timeAgo = formatTime(deed.timestamp);
    const flagBadges = (deed.flagReasons || []).map(r => `<span class="badge badge-warning" title="${escapeHtml(r)}">⚠️ ${escapeHtml(r)}</span>`).join(' ');

    card.innerHTML = `
      <div class="admin-row-main">
        <div class="admin-row-meta">
          <div class="meta-left">
            <span class="author-tag">👤 <strong>${escapeHtml(deed.name)}</strong></span>
            <span class="country-tag">${deed.countryFlag || '🌍'} ${escapeHtml(deed.country)}</span>
            <span class="category-tag">🏷️ ${escapeHtml(deed.category)}</span>
            <span class="time-tag">🕒 ${timeAgo}</span>
          </div>
          <div class="meta-right">
            ${deed.hidden ? '<span class="badge badge-danger">🚫 Hidden from Feed</span>' : '<span class="badge badge-success">✅ Live on Feed</span>'}
            ${flagBadges}
          </div>
        </div>

        <div class="admin-row-content">
          ${escapeHtml(deed.description)}
        </div>
      </div>

      <div class="admin-row-actions">
        <button type="button" class="btn-action ${deed.hidden ? 'btn-unhide' : 'btn-hide'}" data-action="toggle-hide" title="${deed.hidden ? 'Show on Public Feed' : 'Hide from Public Feed'}">
          ${deed.hidden ? '👁️ Unhide' : '🙈 Hide'}
        </button>
        <button type="button" class="btn-action btn-edit" data-action="edit" title="Edit or redact text">
          ✏️ Edit
        </button>
        <button type="button" class="btn-action btn-delete" data-action="delete" title="Permanently delete entry">
          🗑️ Delete
        </button>
      </div>
    `;

    // Action button listeners
    card.querySelector('[data-action="toggle-hide"]').addEventListener('click', () => handleToggleHide(deed.id, !deed.hidden));
    card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditModal(deed));
    card.querySelector('[data-action="delete"]').addEventListener('click', () => handleDelete(deed.id, deed.name));

    return card;
  }

  // =========================================================================
  // Moderation Actions
  // =========================================================================
  async function handleToggleHide(id, shouldHide) {
    await window.db.toggleHideDeed(id, shouldHide);
    showToast(shouldHide ? 'Deed hidden from public feed 🚫' : 'Deed restored to public feed ✅');
    await loadData();
  }

  async function handleDelete(id, name) {
    if (confirm(`Are you sure you want to permanently delete this deed from "${name}"?`)) {
      await window.db.deleteDeed(id);
      showToast('Deed permanently removed 🗑️');
      await loadData();
    }
  }

  async function handleBulkDeleteFlagged() {
    const flaggedCount = allDeeds.filter(d => d.isFlagged).length;
    if (flaggedCount === 0) {
      showToast('No flagged spam entries found! ✨');
      return;
    }

    if (confirm(`Delete all ${flaggedCount} flagged spam and suggestive deeds permanently?`)) {
      const removed = await window.db.deleteFlaggedDeeds();
      showToast(`Removed ${removed} flagged spam entries! 🧹`);
      await loadData();
    }
  }

  function handleExportJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(allDeeds, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `dogooddaily_export_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchor.click();
    dlAnchor.remove();
    showToast('Export file downloaded! 📥');
  }

  async function handleRescan() {
    let reflagged = 0;
    allDeeds.forEach(deed => {
      const check = window.moderator.scanContent(deed.description, deed.name);
      deed.isFlagged = check.isFlagged;
      deed.flagReasons = check.reasons;
      if (check.isBlocked && !deed.hidden) {
        deed.hidden = true;
        reflagged++;
      }
    });

    try {
      localStorage.setItem(window.db.STORAGE_KEY, JSON.stringify(allDeeds));
    } catch (e) {}

    showToast(`Filter re-scan complete. ${reflagged} items updated.`);
    await loadData();
  }

  // =========================================================================
  // Edit Deed Modal
  // =========================================================================
  function openEditModal(deed) {
    editDeedId.value = deed.id;
    editDeedAuthor.value = deed.name;
    editDeedText.value = deed.description;
    editDeedModal.showModal();
  }

  function closeEditModal() {
    editDeedModal.close();
  }

  editDeedForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = editDeedId.value;
    const author = editDeedAuthor.value;
    const text = editDeedText.value;

    await window.db.updateDeedText(id, text, author);
    closeEditModal();
    showToast('Deed updated and re-verified ✅');
    await loadData();
  });

  closeEditModalBtn.addEventListener('click', closeEditModal);
  cancelEditBtn.addEventListener('click', closeEditModal);

  // =========================================================================
  // Blocklist & Safety Settings
  // =========================================================================
  function renderBlocklist() {
    const words = window.moderator.getBlocklist();
    blocklistChips.innerHTML = '';

    words.forEach(word => {
      const chip = document.createElement('span');
      chip.className = 'blocklist-chip';
      chip.innerHTML = `${escapeHtml(word)} <button type="button" class="chip-remove-btn" title="Remove keyword">✕</button>`;
      chip.querySelector('.chip-remove-btn').addEventListener('click', () => {
        const updated = words.filter(w => w !== word);
        window.moderator.saveBlocklist(updated);
        renderBlocklist();
        showToast(`Removed "${word}" from blocklist.`);
      });
      blocklistChips.appendChild(chip);
    });
  }

  addKeywordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newWord = newKeywordInput.value.trim().toLowerCase();
    if (!newWord) return;

    const words = window.moderator.getBlocklist();
    if (words.includes(newWord)) {
      showToast('Word is already in blocklist!', 'error');
      return;
    }

    words.push(newWord);
    window.moderator.saveBlocklist(words);
    newKeywordInput.value = '';
    renderBlocklist();
    showToast(`Added "${newWord}" to blocklist! 🚫`);
  });

  resetBlocklistBtn.addEventListener('click', () => {
    if (confirm('Reset blocklist to standard default spam & suggestive rules?')) {
      localStorage.removeItem('dogooddaily_blocklist_v1');
      window.moderator.customBlocklist = window.moderator._loadBlocklist();
      renderBlocklist();
      showToast('Blocklist reset to defaults.');
    }
  });

  function loadSettingsUI() {
    const settings = window.moderator.getSettings();
    autoQuarantineToggle.checked = settings.autoQuarantine;
    blockLinksToggle.checked = settings.blockLinks;

    autoQuarantineToggle.addEventListener('change', () => {
      window.moderator.saveSettings({ autoQuarantine: autoQuarantineToggle.checked });
      showToast('Auto-quarantine setting updated.');
    });

    blockLinksToggle.addEventListener('change', () => {
      window.moderator.saveSettings({ blockLinks: blockLinksToggle.checked });
      showToast('Link filter setting updated.');
    });
  }

  changePinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newPin = newPinInput.value.trim();
    if (window.db.setAdminPin(newPin)) {
      newPinInput.value = '';
      showToast('Admin passcode successfully updated! 🔑');
    } else {
      showToast('Passcode must be at least 4 characters.', 'error');
    }
  });

  // =========================================================================
  // Tab Navigation & Event Listeners
  // =========================================================================
  function setupEventListeners() {
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTab = btn.dataset.tab;

        if (currentTab === 'settings') {
          deedsTabContent.style.display = 'none';
          settingsTabContent.style.display = 'block';
        } else {
          deedsTabContent.style.display = 'block';
          settingsTabContent.style.display = 'none';
          renderDeeds();
        }
      });
    });

    adminSearch.addEventListener('input', renderDeeds);
    adminCategoryFilter.addEventListener('change', renderDeeds);
    bulkDeleteFlaggedBtn.addEventListener('click', handleBulkDeleteFlagged);
    exportDataBtn.addEventListener('click', handleExportJSON);
    rescanBtn.addEventListener('click', handleRescan);
  }

  // =========================================================================
  // Helpers
  // =========================================================================
  function formatTime(timestamp) {
    const d = new Date(timestamp);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : 'toast-error'}`;
    toast.textContent = message;
    document.getElementById('toastContainer').appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Check auth on load
  checkAuth();
})();
