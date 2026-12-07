// js/ui.js
// ============================================================
// UI HELPERS: Toast, Confirm, formato
// ============================================================

let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

// ------------------------------------------------------------
// Confirmación centralizada
// ------------------------------------------------------------
let pendingAction = null;

function showConfirm(message, action) {
  pendingAction = action;
  const textEl = document.getElementById('confirmText');
  if (textEl) textEl.textContent = message || t('confirmMsg');
  const overlay = document.getElementById('confirmOverlay');
  if (overlay) overlay.classList.add('open');
}

function closeConfirm() {
  const overlay = document.getElementById('confirmOverlay');
  if (overlay) overlay.classList.remove('open');
  pendingAction = null;
}

async function executeConfirm() {
  const action = pendingAction;
  closeConfirm();
  if (typeof action === 'function') {
    try { await action(); } catch (e) { console.error(e); }
  }
}

// ------------------------------------------------------------
// Helpers de formato
// ------------------------------------------------------------
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString();
  } catch (e) { return dateStr; }
}

function daysUntil(dateStr) {
  if (!dateStr) return Infinity;
  const d = new Date(dateStr);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.floor((d - today) / 86400000);
}
