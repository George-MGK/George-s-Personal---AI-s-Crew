/* Core App Router, Global Floating Settings Toggle (Language, Portal Switch, Light/Dark Theme),
   Modal Manager & Bootstrap */
window.AICrew = window.AICrew || {};

(function (ns) {
  ns.render = function () {
    document.documentElement.setAttribute('data-theme', ns.state.settings.theme);
    const app = document.getElementById('app');
    if (!app) return;

    if (ns.state.view === 'student') {
      app.innerHTML = ns.renderStudentPortal();
    } else if (ns.state.view === 'admin') {
      app.innerHTML = ns.renderAdminPortal();
    } else {
      app.innerHTML = ns.renderHome();
    }

    ns.renderOverlays();
  };

  ns.renderOverlays = function () {
    const root = document.getElementById('globalOverlays');
    if (!root) return;

    const s = ns.state.settings;
    const isOpen = s.settingsOpen;

    const settingsHtml = `
      <div class="floating-settings-anchor">
        <button class="btn btn-glass btn-icon" style="border-radius:999px;width:42px;height:42px;backdrop-filter:blur(22px)" title="${ns.t('settings')}" onclick="window.AICrew.toggleSettings()">
          ${ns.icon('settings', 19)}
        </button>

        ${
          isOpen
            ? `
          <div class="glass-card glass-card-strong settings-popover">
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm flex items-center gap-2">${ns.icon('settings', 15)} ${ns.t('settings')}</span>
              <button class="btn btn-glass btn-icon" style="width:28px;height:28px" onclick="window.AICrew.toggleSettings()">${ns.icon('x', 14)}</button>
            </div>

            <div class="field">
              <label>${ns.icon('globe', 13)} ${ns.t('language')}</label>
              <div class="segmented" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr)">
                <button class="${s.language === 'en' ? 'active' : ''}" style="justify-content:center;padding:6px 4px;font-size:0.76rem" onclick="window.AICrew.setLanguage('en')">EN</button>
                <button class="${s.language === 'ml' ? 'active' : ''}" style="justify-content:center;padding:6px 4px;font-size:0.76rem" onclick="window.AICrew.setLanguage('ml')">മല</button>
                <button class="${s.language === 'hi' ? 'active' : ''}" style="justify-content:center;padding:6px 4px;font-size:0.76rem" onclick="window.AICrew.setLanguage('hi')">हि</button>
              </div>
            </div>

            <div class="field">
              <label>${ns.t('theme')}</label>
              <div class="segmented" style="width:100%;display:grid;grid-template-columns:repeat(2,1fr)">
                <button class="${s.theme === 'dark' ? 'active' : ''}" style="justify-content:center" onclick="window.AICrew.setTheme('dark')">${ns.icon('moon', 14)} ${ns.t('dark')}</button>
                <button class="${s.theme === 'light' ? 'active' : ''}" style="justify-content:center" onclick="window.AICrew.setTheme('light')">${ns.icon('sun', 14)} ${ns.t('light')}</button>
              </div>
            </div>

            <div class="field">
              <label>${ns.t('portalSwitch')}</label>
              <div class="flex flex-col gap-2">
                <button class="btn btn-glass btn-sm w-full" style="justify-content:flex-start" onclick="window.AICrew.quickSwitchPortal('home')">${ns.icon('home', 14)} Home Page</button>
                <button class="btn btn-glass btn-sm w-full" style="justify-content:flex-start" onclick="window.AICrew.quickSwitchPortal('student')">${ns.icon('user', 14)} ${ns.t('studentPortal')} (Sign In)</button>
                <button class="btn btn-glass btn-sm w-full" style="justify-content:flex-start" onclick="window.AICrew.quickSwitchPortal('admin')">${ns.icon('shield', 14)} ${ns.t('adminPortal')} (Sign In)</button>
              </div>
            </div>
          </div>
        `
            : ''
        }
      </div>
    `;

    // Walter AI is available on both Student & Admin portals (and accessible from Home too!)
    const walterHtml = ns.state.view !== 'home' ? ns.renderWalter() : '';
    root.innerHTML = settingsHtml + walterHtml;
  };

  ns.toggleSettings = function () {
    ns.state.settings.settingsOpen = !ns.state.settings.settingsOpen;
    ns.renderOverlays();
  };

  ns.setLanguage = function (lang) {
    ns.state.settings.language = lang;
    ns.saveState();
    ns.render();
    ns.toast(lang === 'ml' ? 'ഭാഷ: മലയാളം' : lang === 'hi' ? 'भाषा: हिंदी' : 'Language: English', 'globe');
  };

  ns.setTheme = function (theme) {
    ns.state.settings.theme = theme;
    ns.saveState();
    document.documentElement.setAttribute('data-theme', theme);
    ns.renderOverlays();
    ns.toast(`Switched to ${theme === 'dark' ? 'Dark' : 'Light'} Liquid Glass theme`, theme === 'dark' ? 'moon' : 'sun');
  };

  ns.quickSwitchPortal = function (target) {
    ns.state.settings.settingsOpen = false;
    if (target === 'home') {
      ns.state.view = 'home';
      ns.state.activeUser = null;
    } else if (target === 'student') {
      if (ns.state.activeUser && ns.state.activeUser.role === 'student') {
        ns.state.view = 'student';
      } else {
        ns.state.view = 'home';
        ns.state.ui.homeMode = 'signin';
        ns.toast('Please sign in with your Student credentials.', 'shield');
      }
    } else if (target === 'admin') {
      if (ns.state.activeUser && ns.state.activeUser.role === 'admin') {
        ns.state.view = 'admin';
      } else {
        ns.state.view = 'home';
        ns.state.ui.homeMode = 'admin';
        ns.toast('Please sign in with Admin credentials.', 'shield');
      }
    }
    ns.state.ui.walterMessages = [];
    ns.saveState();
    ns.render();
  };

  ns.logout = function () {
    ns.state.view = 'home';
    ns.state.activeUser = null;
    ns.state.settings.walterOpen = false;
    ns.state.ui.walterMessages = [];
    ns.saveState();
    ns.render();
    ns.toast('Signed out safely.', 'logout');
  };

  ns.openModal = function (innerHtml) {
    const root = document.getElementById('modalRoot');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target === this) window.AICrew.closeModal()">
        <div class="modal-panel glass-card glass-card-strong" role="dialog" aria-modal="true">
          ${innerHtml}
        </div>
      </div>
    `;
  };

  ns.closeModal = function () {
    const root = document.getElementById('modalRoot');
    if (root) root.innerHTML = '';
  };

  // Live clock ticker for Home Page
  function startClock() {
    setInterval(() => {
      const tEl = document.getElementById('liveClockTime');
      const dEl = document.getElementById('liveClockDate');
      if (tEl && dEl) {
        const now = new Date();
        tEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        dEl.textContent = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      }
    }, 1000);
  }

  // Bootstrap
  document.addEventListener('DOMContentLoaded', () => {
    ns.init3DBackground();
    ns.render();
    startClock();
  });
})(window.AICrew);
