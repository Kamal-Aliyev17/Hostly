/* ============================================================
   RENDERING — hosts, events, trips, impact
   ============================================================ */

function renderHosts() {
  const listEl = document.getElementById('hosts-list');
  const pinsEl = document.getElementById('map-pins');
  const query = (document.getElementById('search-input')?.value || '').toLowerCase().trim();

  const filtered = hostsData.filter(h => {
    if (activeFilters.accepting && !h.accepting) return false;
    if (activeFilters.verified && !h.verified) return false;
    if (activeFilters.privateRoom && !h.privateRoom) return false;
    if (activeFilters.womenHosted && !h.womenHosted) return false;
    if (activeFilters.noPets && !h.noPets) return false;
    if (activeFilters.teaOnly && !h.teaOnly) return false;
    if (query) {
      const text = `${h.title} ${h.hostName} ${h.district} ${h.amenities.join(' ')} ${h.aboutHost} ${h.languages.join(' ')}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });

  const homeWord = currentLang === 'az' ? 'ev' : (filtered.length === 1 ? 'home' : 'homes');
  document.getElementById('hosts-count').innerText = `(${filtered.length} ${homeWord})`;

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="sm:col-span-2 bg-white rounded-2xl p-10 text-center border border-stone-200">
        <p class="font-serif font-bold text-lg text-ink">${t('card.noResults.title')}</p>
        <p class="text-sm text-stone-500 mt-1">${t('card.noResults.subtitle')}</p>
        <button onclick="resetFilters()" class="mt-4 px-4 py-2 bg-pine text-white text-xs font-semibold rounded-lg">${t('card.noResults.reset')}</button>
      </div>`;
    pinsEl.innerHTML = '';
    const lines = document.getElementById('map-pin-lines');
    if (lines) lines.innerHTML = '';
    return;
  }

  listEl.innerHTML = filtered.map(h => {
    const roomType = getHostField(h, 'roomType');
    const title = getHostField(h, 'title');
    const district = getHostField(h, 'district');
    const maxGuests = getHostField(h, 'maxGuests');
    return `
    <article onclick="openProfile(${h.id})"
             onmouseenter="highlightPin(${h.id}, true)"
             onmouseleave="highlightPin(${h.id}, false)"
             class="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md hover:border-pine/40 transition cursor-pointer flex flex-col fade-in">
      <div class="relative h-44 bg-stone-200 overflow-hidden">
        <img src="${h.roomPhoto}" alt="${title}" loading="lazy"
             onerror="this.style.display='none';this.parentElement.classList.add('bg-pine-light');"
             class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
        <span class="absolute top-3 left-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-md text-[11px] font-semibold text-ink shadow-sm">${roomType}</span>
        <span class="absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-sm ${h.accepting ? 'bg-pine text-white' : 'bg-stone-700/80 text-white'}">${h.accepting ? t('card.available') : t('card.occupied')}</span>
        ${h.womenHosted ? `<span class="absolute bottom-3 right-3 bg-white/95 backdrop-blur px-2 py-0.5 rounded-md text-[10px] font-bold text-pine shadow-sm">${t('card.womenHosted')}</span>` : ''}
        <div class="absolute bottom-3 left-3 flex items-center gap-2 bg-white/95 backdrop-blur pr-3 pl-1 py-1 rounded-full shadow-sm">
          <img src="${h.avatar}" alt="${h.hostName}" class="w-6 h-6 rounded-full object-cover">
          <span class="text-xs font-semibold text-ink">${t('card.hostLabel')} ${h.hostName}</span>
          ${h.verified ? `<span class="text-pine text-xs font-bold" title="ID verified">✓</span>` : ''}
        </div>
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between">
        <div>
          <p class="text-[11px] font-semibold text-ochre uppercase tracking-wide">${district}</p>
          <h3 class="font-serif font-bold text-base text-ink mt-0.5 leading-snug group-hover:text-pine transition">${title}</h3>
          <div class="flex flex-wrap gap-1.5 mt-3">
            <span class="px-2 py-0.5 bg-paper text-stone-600 rounded text-[11px] border border-stone-200">${maxGuests}</span>
            <span class="px-2 py-0.5 bg-paper text-stone-600 rounded text-[11px] border border-stone-200">${t('card.speaks')} ${h.languages.join(', ')}</span>
            ${h.teaOnly ? `<span class="px-2 py-0.5 bg-ochre-light text-ochre rounded text-[11px] border border-ochre/20">${t('card.teaOnly')}</span>` : ''}
          </div>
        </div>
        <div class="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
          <span>${t('card.hosted')} ${h.guestsHosted} • ★ ${h.rating}</span>
          <span class="text-stone-400">${t('card.replies')} ${formatResponseTime(h.responseTime)}</span>
        </div>
      </div>
    </article>`;
  }).join('');

  pinsEl.innerHTML = filtered.map(h => `
    <button id="pin-${h.id}"
            class="map-pin ${h.accepting ? 'pin-pulse' : 'is-off'}"
            data-id="${h.id}"
            data-x="${h.coords.x}"
            data-y="${h.coords.y}"
            onclick="openProfile(${h.id})"
            style="left:${h.coords.x}%;top:${h.coords.y}%;"
            aria-label="Open ${h.hostName}'s home">
      <span class="map-pin__dot"></span>
      <span class="map-pin__label">${getPinLabel(h.pinLabel)} • ${h.hostName}</span>
    </button>`).join('');

  if (typeof layoutMapPins === 'function') {
    requestAnimationFrame(() => layoutMapPins());
  }
}

function highlightPin(id, isHover) {
  const pin = document.getElementById(`pin-${id}`);
  if (!pin) return;
  pin.classList.toggle('is-active', isHover);
}

function debouncedRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(renderHosts, 180);
}

function renderEvents() {
  document.getElementById('events-grid').innerHTML = eventsData.map(ev => {
    const pct = Math.min(100, Math.round((ev.joinedCount / ev.maxCount) * 100));
    const full = ev.joinedCount >= ev.maxCount;
    return `
    <div class="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm flex flex-col justify-between fade-in">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="px-2.5 py-1 bg-ochre-light text-ochre text-[11px] font-bold rounded-md">${ev.category}</span>
          <span class="text-xs font-semibold text-stone-500">${ev.date}</span>
        </div>
        <h3 class="font-serif font-bold text-lg text-ink leading-snug">${ev.title}</h3>
        <p class="text-xs text-stone-500 mt-2">📍 ${ev.meetingPoint} · 🚇 ${ev.metro}</p>
        <p class="text-xs text-stone-500 mt-0.5">🧭 ${ev.organizer} · 💰 ${ev.cost}</p>
        ${ev.womenOnly ? `<p class="mt-2 inline-block px-2 py-0.5 bg-pine-light text-pine text-[10px] font-bold rounded">👩 Women-only</p>` : ''}
        <p class="text-sm text-stone-600 mt-3 leading-relaxed">${ev.desc}</p>
      </div>
      <div class="mt-5 pt-4 border-t border-stone-100">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-pine">${ev.joinedCount} of ${ev.maxCount} going</span>
          <span class="text-[10px] text-stone-400">${full ? 'Full' : `${ev.maxCount - ev.joinedCount} spots left`}</span>
        </div>
        <div class="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mb-3">
          <div class="h-full bg-pine rounded-full transition-all" style="width:${pct}%"></div>
        </div>
        <button onclick="toggleJoinEvent(${ev.id})" ${full && !ev.joinedByMe ? 'disabled' : ''}
                class="w-full px-4 py-2 rounded-lg text-xs font-semibold transition ${ev.joinedByMe ? 'bg-pine-light text-pine border border-pine/30' : full ? 'bg-stone-100 text-stone-400 cursor-not-allowed' : 'bg-ink hover:bg-pine text-white'}">
          ${ev.joinedByMe ? '✓ Going' : full ? 'Group full' : 'Join group'}
        </button>
      </div>
    </div>`;
  }).join('');
}

function renderTrips() {
  document.getElementById('trips-list').innerHTML = tripsData.map(t => `
    <div class="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-sm flex flex-col sm:flex-row justify-between gap-5 fade-in">
      <div class="flex items-start gap-4">
        <img src="${t.avatar}" alt="${t.user}" class="w-12 h-12 rounded-full object-cover shrink-0 border border-stone-200">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 bg-pine-light text-pine text-xs font-bold rounded-md">🗺️ ${t.route}</span>
            <span class="text-xs font-semibold text-stone-500">${t.dates}</span>
          </div>
          <div>
            <h3 class="font-bold text-ink text-sm">${t.user}</h3>
            <p class="text-xs text-stone-400">${t.stats}</p>
          </div>
          <p class="text-sm text-stone-700"><strong class="text-ink">Looking for:</strong> ${t.lookingFor}</p>
          <p class="text-xs text-stone-600 bg-paper px-3 py-2 rounded-lg border border-stone-200">
            <strong class="text-pine">Can share:</strong> ${t.canShare}
          </p>
        </div>
      </div>
      <div class="shrink-0 flex sm:flex-col justify-end">
        <button onclick="showToast('Invitation sent to ${t.user.split(' (')[0]}!')"
                class="px-4 py-2.5 rounded-lg bg-pine hover:bg-pine-hover text-white text-xs font-semibold transition whitespace-nowrap">
          Offer a stay
        </button>
      </div>
    </div>`).join('');
}

function renderImpact() {
  animateNumber(document.getElementById('savings-counter'), 7500, '$');
  animateNumber(document.getElementById('impact-saved'), 7500, '$');
  animateNumber(document.getElementById('impact-meals'), 214);
  animateNumber(document.getElementById('impact-tea'), 531);
  animateNumber(document.getElementById('impact-co2'), 1240, '', ' kg');
}