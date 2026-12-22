/* ============================================================
   THEME — light / dark (инжектирует полный dark CSS сам)
   ============================================================ */
(function () {
  const STORAGE_KEY = 'wayhost-theme';
  const STYLE_ID = 'wayhost-dark-css';

  const DARK_CSS = `
/* ===== Base ===== */
html.dark {
  color-scheme: dark;
  background-color: #0F1512;
}
html.dark body {
  background-color: #0F1512 !important;
  color: #E8EDE9 !important;
}
html.dark input[type="date"] { color-scheme: dark; }

/* ===== Surfaces ===== */
html.dark .bg-paper { background-color: #121A16 !important; }
html.dark [class~="bg-paper/60"] { background-color: rgba(18, 26, 22, .6) !important; }
html.dark .bg-white { background-color: #16201C !important; }
html.dark [class~="bg-white/95"] { background-color: rgba(18, 26, 22, .95) !important; }
html.dark [class~="bg-white/90"] { background-color: rgba(18, 26, 22, .90) !important; }
html.dark [class~="bg-white/10"] { background-color: rgba(255, 255, 255, .06) !important; }
html.dark [class~="bg-white/5"] { background-color: rgba(255, 255, 255, .04) !important; }
html.dark .bg-stone-50 { background-color: #141D19 !important; }
html.dark .bg-stone-100 { background-color: #1E2A24 !important; }
html.dark .bg-stone-200 { background-color: #24332C !important; }
html.dark .bg-stone-400 { background-color: #7E9188 !important; }
html.dark [class~="bg-stone-700/80"] { background-color: rgba(43, 58, 51, .85) !important; }
html.dark .bg-stone-800 { background-color: #24332C !important; }
html.dark .bg-pine { background-color: #1F6957 !important; }
html.dark .bg-pine-light { background-color: #173029 !important; }
html.dark .bg-ochre-light { background-color: #2C2115 !important; }
html.dark [class~="bg-ochre-light/60"] { background-color: rgba(44, 33, 21, .6) !important; }
html.dark [class~="bg-ochre/10"] { background-color: rgba(224, 164, 92, .12) !important; }
html.dark .bg-danger { background-color: #B42318 !important; }
html.dark [class~="bg-danger/10"] { background-color: rgba(240, 113, 103, .12) !important; }
html.dark .bg-ink { background-color: #24332C !important; }
html.dark [class~="bg-black/60"] { background-color: rgba(0, 0, 0, .72) !important; }
html.dark [class~="bg-black/50"] { background-color: rgba(0, 0, 0, .65) !important; }

/* ===== Text ===== */
html.dark .text-ink { color: #E8EDE9 !important; }
html.dark .text-stone-300 { color: #3E4E46 !important; }
html.dark .text-stone-400 { color: #7E9188 !important; }
html.dark .text-stone-500 { color: #94A69D !important; }
html.dark .text-stone-600 { color: #A9B9B0 !important; }
html.dark .text-stone-700 { color: #C2CFC8 !important; }
html.dark .text-stone-800 { color: #D5E0DA !important; }
html.dark .text-pine { color: #6FCFB2 !important; }
html.dark .text-ochre { color: #E0A45C !important; }
html.dark .text-danger { color: #F07167 !important; }

/* ===== Borders ===== */
html.dark .border-stone-100 { border-color: #1F2B25 !important; }
html.dark .border-stone-200 { border-color: #2A3A33 !important; }
html.dark .border-stone-300 { border-color: #3A4C44 !important; }
html.dark [class~="border-pine/20"] { border-color: rgba(111, 207, 178, .25) !important; }
html.dark [class~="border-pine/30"] { border-color: rgba(111, 207, 178, .35) !important; }
html.dark [class~="border-ochre/20"] { border-color: rgba(224, 164, 92, .28) !important; }
html.dark [class~="border-danger/20"] { border-color: rgba(240, 113, 103, .30) !important; }
html.dark [class~="border-white/10"] { border-color: #2A3A33 !important; }

/* ===== Hovers ===== */
html.dark [class~="hover:bg-stone-50"]:hover { background-color: #1A2620 !important; }
html.dark [class~="hover:bg-stone-100"]:hover { background-color: #1E2A24 !important; }
html.dark [class~="hover:bg-stone-200"]:hover { background-color: #24332C !important; }
html.dark [class~="hover:bg-stone-800"]:hover { background-color: #2A3A33 !important; }
html.dark [class~="hover:bg-pine"]:hover { background-color: #2A8068 !important; }
html.dark [class~="hover:bg-pine-hover"]:hover { background-color: #2A8068 !important; }
html.dark [class~="hover:bg-ochre/10"]:hover { background-color: rgba(224, 164, 92, .15) !important; }
html.dark [class~="hover:bg-danger/5"]:hover { background-color: rgba(240, 113, 103, .10) !important; }
html.dark [class~="hover:bg-danger/15"]:hover { background-color: rgba(240, 113, 103, .18) !important; }
html.dark [class~="hover:bg-danger/90"]:hover { background-color: rgba(200, 55, 45, .9) !important; }
html.dark [class~="hover:border-stone-300"]:hover { border-color: #4A5F55 !important; }
html.dark [class~="hover:border-pine/40"]:hover { border-color: rgba(111, 207, 178, .45) !important; }
html.dark [class~="hover:text-ink"]:hover { color: #FFFFFF !important; }

/* ===== Inputs ===== */
html.dark input:not(.bg-transparent),
html.dark select,
html.dark textarea {
  background-color: #121A16 !important;
  color: #E8EDE9 !important;
  border-color: #2A3A33 !important;
}
html.dark input::placeholder,
html.dark textarea::placeholder,
html.dark [class~="placeholder-stone-400"]::placeholder {
  color: #6F8078 !important;
}
html.dark .accent-pine { accent-color: #6FCFB2; }
html.dark .focus-ring:focus-visible { outline-color: #6FCFB2; }

/* ===== Map ===== */
html.dark .map-canvas {
  background-color: #101915 !important;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, .04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, .04) 1px, transparent 1px),
    radial-gradient(#243A31 1px, transparent 1px) !important;
}
html.dark .map-canvas [fill="#B8D4DA"] { fill: #163038 !important; }
html.dark .map-canvas [fill="#D6E5E0"] { fill: #1A2E2A !important; }
html.dark .map-canvas [fill="#EDE5D2"] { fill: #26231A !important; }
html.dark .map-canvas [stroke="#C4B89A"] { stroke: #4A4330 !important; }
html.dark .map-canvas [fill="#6B5B3E"] { fill: #B8A87E !important; }
html.dark .map-canvas [fill="#4E7F8A"] { fill: #6FA8B5 !important; }
html.dark .map-canvas [fill="#4A8A6E"] { fill: #6FCFB2 !important; }
html.dark .map-canvas [fill="#1B5E4F"] { fill: #6FCFB2 !important; }
html.dark .map-canvas [fill="#C47B2B"] { fill: #E0A45C !important; }
html.dark .map-canvas [fill="#8A5A1E"] { fill: #E0A45C !important; }
html.dark .map-canvas [stroke="#7FB3A0"] { stroke: #3A6B57 !important; }

html.dark .pin-pulse { animation: pulseDark 2s infinite !important; }
@keyframes pulseDark {
  0%, 100% { box-shadow: 0 0 0 0 rgba(111, 207, 178, .35); }
  50%      { box-shadow: 0 0 0 7px rgba(111, 207, 178, 0); }
}
`;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = DARK_CSS;
    document.head.appendChild(style);
  }

  function getSaved() {
    try { return localStorage.getItem(STORAGE_KEY) || 'light'; }
    catch (e) { return 'light'; }
  }

  function setIcon(theme) {
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    try { localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light'); } catch (e) {}
    setIcon(isDark ? 'dark' : 'light');
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    applyTheme(isDark ? 'light' : 'dark');
  }

  function ensureButton() {
    const existing = document.getElementById('theme-btn');
    if (existing) {
      existing.onclick = null;
      if (!existing.dataset.themeBound) {
        existing.addEventListener('click', toggleTheme);
        existing.dataset.themeBound = '1';
      }
      return;
    }

    const langBtn = document.getElementById('lang-btn');
    const fallback = document.querySelector('header .flex.items-center.gap-2');
    const anchor = langBtn || fallback;
    if (!anchor || !anchor.parentNode) return;

    const btn = document.createElement('button');
    btn.id = 'theme-btn';
    btn.type = 'button';
    btn.title = 'Toggle dark / light theme';
    btn.setAttribute('aria-label', 'Toggle dark / light theme');
    btn.className = 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200 hover:bg-stone-200 transition';
    btn.innerHTML = '<span id="theme-icon">🌙</span>';
    btn.addEventListener('click', toggleTheme);
    btn.dataset.themeBound = '1';

    if (langBtn) langBtn.parentNode.insertBefore(btn, langBtn);
    else anchor.appendChild(btn);
  }

  function init() {
    injectStyles();
    ensureButton();
    applyTheme(getSaved());
  }

  window.toggleTheme = toggleTheme;
  window.applyTheme = applyTheme;

  init();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  }
})();