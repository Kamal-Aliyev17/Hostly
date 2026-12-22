/* ============================================================
   MAP enhancements — parallax, balanced pin layout, zoom
   ============================================================ */
(function () {
  let zoom = 1;
  let raf = null;

  function shell() { return document.getElementById('map-shell'); }
  function viewport() { return document.getElementById('map-viewport'); }
  function parallax() { return document.getElementById('map-parallax'); }
  function pinsLayer() { return document.getElementById('map-pins'); }
  function linesSvg() { return document.getElementById('map-pin-lines'); }

  // Coastline profile of the Caspian Sea (svgY -> inland right boundary svgX)
  // Matches the shoreline curve inside #baku-map (viewBox 0 0 400 500)
  const COAST_POINTS = [
    [0, 378],
    [70, 354],
    [130, 334],
    [200, 312],
    [280, 292],
    [360, 276],
    [430, 268],
    [500, 274]
  ];

  function getCoastSvgX(svgY) {
    if (svgY <= COAST_POINTS[0][0]) return COAST_POINTS[0][1];
    const last = COAST_POINTS[COAST_POINTS.length - 1];
    if (svgY >= last[0]) return last[1];
    for (let i = 0; i < COAST_POINTS.length - 1; i++) {
      const [y0, x0] = COAST_POINTS[i];
      const [y1, x1] = COAST_POINTS[i + 1];
      if (svgY >= y0 && svgY <= y1) {
        const t = (svgY - y0) / (y1 - y0);
        return x0 + (x1 - x0) * t;
      }
    }
    return 290;
  }

  function getOverlayBoxes(sh) {
    const shRect = sh.getBoundingClientRect();
    const pad = 10;
    const boxes = [];
    Array.from(sh.children).forEach(child => {
      if (child.id === 'map-viewport') return;
      const r = child.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      boxes.push({
        left: r.left - shRect.left - pad,
        top: r.top - shRect.top - pad,
        right: r.right - shRect.left + pad,
        bottom: r.bottom - shRect.top + pad
      });
    });
    return boxes;
  }

  function layoutMapPins() {
    const sh = shell();
    const ls = linesSvg();
    if (ls) ls.innerHTML = '';
    if (!sh) return;

    const W = sh.clientWidth;
    const H = sh.clientHeight;
    if (W < 40 || H < 40) return;

    const pins = Array.from(document.querySelectorAll('#map-pins .map-pin'));
    if (pins.length === 0) return;

    // SVG preserveAspectRatio="xMidYMid slice" mapping
    const svgScale = Math.max(W / 400, H / 500);
    const svgOffX = (W - 400 * svgScale) / 2;
    const svgOffY = (H - 500 * svgScale) / 2;
    const maxLandPxAtY = (py) => {
      const svgY = (py - svgOffY) / svgScale;
      const coastX = getCoastSvgX(svgY);
      return svgOffX + coastX * svgScale - 8;
    };

    const overlays = getOverlayBoxes(sh);
    const edgePadX = 14;
    const edgePadY = 14;
    const gapX = 16;
    const gapY = 14;

    const nodes = pins.map(el => {
      const bx = (parseFloat(el.dataset.x) || 50) / 100 * W;
      const by = (parseFloat(el.dataset.y) || 50) / 100 * H;
      const w = el.offsetWidth || 96;
      const h = el.offsetHeight || 26;
      return { el, bx, by, x: bx, y: by, hw: w / 2, hh: h / 2 };
    });

    function clampNode(n) {
      const minX = edgePadX + n.hw;
      const maxX = Math.max(minX, Math.min(W - edgePadX - n.hw, maxLandPxAtY(n.y) - n.hw));
      const minY = edgePadY + n.hh;
      const maxY = Math.max(minY, H - edgePadY - n.hh);
      n.x = Math.max(minX, Math.min(maxX, n.x));
      n.y = Math.max(minY, Math.min(maxY, n.y));
    }

    function pushOutOfOverlays(n) {
      for (const box of overlays) {
        const left = n.x - n.hw;
        const right = n.x + n.hw;
        const top = n.y - n.hh;
        const bottom = n.y + n.hh;
        if (right > box.left && left < box.right && bottom > box.top && top < box.bottom) {
          const pushLeft = right - box.left;
          const pushRight = box.right - left;
          const pushUp = bottom - box.top;
          const pushDown = box.bottom - top;
          const minPush = Math.min(pushLeft, pushRight, pushUp, pushDown);
          if (minPush === pushLeft) n.x -= pushLeft;
          else if (minPush === pushRight) n.x += pushRight;
          else if (minPush === pushUp) n.y -= pushUp;
          else n.y += pushDown;
        }
      }
    }

    // Iterative gentle relaxation to eliminate overlaps while staying near scenic coordinates
    for (let iter = 0; iter < 36; iter++) {
      let moved = false;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDx = a.hw + b.hw + gapX;
          const minDy = a.hh + b.hh + gapY;
          const overlapX = minDx - Math.abs(dx);
          const overlapY = minDy - Math.abs(dy);

          if (overlapX > 0 && overlapY > 0) {
            moved = true;
            if (overlapY <= overlapX) {
              const shift = (overlapY / 2) + 0.5;
              const dir = dy === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dy);
              a.y -= dir * shift;
              b.y += dir * shift;
            } else {
              const shift = (overlapX / 2) + 0.5;
              const dir = dx === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dx);
              a.x -= dir * shift;
              b.x += dir * shift;
            }
          }
        }
      }

      for (const n of nodes) {
        const px = n.x;
        const py = n.y;
        pushOutOfOverlays(n);
        clampNode(n);
        if (Math.abs(n.x - px) > 0.25 || Math.abs(n.y - py) > 0.25) {
          moved = true;
        }
      }

      if (!moved) break;
    }

    nodes.forEach(n => {
      const dx = Math.round(n.x - n.bx);
      const dy = Math.round(n.y - n.by);
      n.el.style.setProperty('--dx', `${dx}px`);
      n.el.style.setProperty('--dy', `${dy}px`);
    });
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
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(layoutMapPins));
    }
  }

  window.layoutMapPins = layoutMapPins;
  window.zoomMap = zoomMap;
  window.resetMapView = resetMapView;
  window.initMapEnhancements = initMap;

  window.addEventListener('resize', () => {
    clearTimeout(window.__mapResizeT);
    window.__mapResizeT = setTimeout(layoutMapPins, 120);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initMap, 60));
  } else {
    setTimeout(initMap, 60);
  }
})();
