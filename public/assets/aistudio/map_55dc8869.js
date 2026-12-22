/* ============================================================
   MAP enhancements — parallax, pin spreading, zoom
   ============================================================ */
(function () {
  let zoom = 1;
  let raf = null;

  function shell() { return document.getElementById('map-shell'); }
  function viewport() { return document.getElementById('map-viewport'); }
  function parallax() { return document.getElementById('map-parallax'); }
  function pinsLayer() { return document.getElementById('map-pins'); }
  function linesSvg() { return document.getElementById('map-pin-lines'); }

    function layoutMapPins() {
    const pins = Array.from(document.querySelectorAll('#map-pins .map-pin'));
    pins.forEach(p => {
      // Фиксируем каждый пин ровно на его географических % координатах — без выталкивания за края
      p.style.setProperty('--dx', '0px');
      p.style.setProperty('--dy', '0px');
    });
    const ls = linesSvg();
    if (ls) ls.innerHTML = '';
  }
  function applyParallax(nx, ny) {
    const p = parallax();
    const pl = pinsLayer();
    const ln = linesSvg();
    if (p) p.style.transform = `translate3d(${nx * -10}px, ${ny * -10}px, 0) scale(1.035)`;
    if (pl) pl.style.transform = `translate3d(${nx * 6}px, ${ny * 6}px, 0)`;
    if (ln) ln.style.transform = `translate3d(${nx * 6}px, ${ny * 6}px, 0)`;
  }

  function bindParallax() {
    const sh = shell();
    if (!sh || sh.dataset.parallaxBound) return;
    sh.dataset.parallaxBound = '1';
    sh.addEventListener('mousemove', (e) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = sh.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        applyParallax(nx, ny);
      });
    });
    sh.addEventListener('mouseleave', () => {
      if (raf) cancelAnimationFrame(raf);
      applyParallax(0, 0);
    });
  }
    
  function updateZoom() {
    const vp = viewport();
    if (vp) vp.style.transform = `scale(${zoom})`;
    // Обратный масштаб для самих пинов, чтобы имена оставались читаемыми и не исчезали
    const pins = document.querySelectorAll('#map-pins .map-pin');
    const inv = (1 / zoom).toFixed(3);
    pins.forEach(p => {
      p.style.setProperty('--pin-scale', inv);
    });
  }

  function zoomMap(factor) {
    zoom = Math.max(0.8, Math.min(1.8, zoom * factor));
    updateZoom();
  }

  function resetMapView() {
    zoom = 1;
    updateZoom();
    applyParallax(0, 0);
  }

  function initMap() {
    bindParallax();
    layoutMapPins();
  }

  window.layoutMapPins = layoutMapPins;
  window.zoomMap = zoomMap;
  window.resetMapView = resetMapView;
  window.initMapEnhancements = initMap;

  window.addEventListener('resize', () => {
    clearTimeout(window.__mapResizeT);
    window.__mapResizeT = setTimeout(layoutMapPins, 150);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initMap, 60));
  } else {
    setTimeout(initMap, 60);
  }
})();