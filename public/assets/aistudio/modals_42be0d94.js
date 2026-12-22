/* ============================================================
   MODALS — profile, request flow, host status, safety report
   ============================================================ */

function openProfile(id) {
  const h = hostsData.find(x => x.id === id);
  if (!h) return;
  currentHostForRequest = h;

  const title = getHostField(h, 'title');
  const district = getHostField(h, 'district');
  const roomType = getHostField(h, 'roomType');
  const maxGuests = getHostField(h, 'maxGuests');
  const amenities = getHostField(h, 'amenities');
  const homeRules = getHostField(h, 'homeRules');
  const aboutHost = getHostField(h, 'aboutHost');
  const localTips = getHostField(h, 'localTips');
  const reviews = getHostField(h, 'reviews');

  document.getElementById('profile-modal-content').innerHTML = `
    <div class="relative h-56 sm:h-64 bg-stone-200">
      <img src="${h.roomPhoto}" alt="${title}" class="w-full h-full object-cover">
      <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
      <div class="absolute bottom-4 left-6 right-6 text-white">
        <span class="px-2.5 py-1 bg-pine rounded-md text-xs font-semibold">${roomType} • ${maxGuests}</span>
        ${h.womenHosted ? `<span class="px-2.5 py-1 bg-white/90 text-pine rounded-md text-xs font-semibold ml-1">${t('card.womenHosted')}</span>` : ''}
        <h2 class="font-serif text-2xl font-bold mt-2">${title}</h2>
        <p class="text-xs text-white/85 mt-0.5">📍 ${district}, ${currentLang === 'az' ? 'Bakı' : 'Baku'}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12">
      <div class="md:col-span-4 bg-paper p-5 border-b md:border-b-0 md:border-r border-stone-200 flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-3">
            <img src="${h.avatar}" alt="${h.hostName}" class="w-12 h-12 rounded-full object-cover border border-stone-300">
            <div>
              <h3 class="font-bold text-ink text-sm">${t('profile.hostPrefix')} ${h.hostName}</h3>
              <p class="text-xs text-pine font-semibold">${h.verified ? t('profile.verified') : t('profile.activeMember')}</p>
            </div>
          </div>

          <div class="mt-3 flex flex-wrap gap-1">
            ${h.verification.map(v => `<span class="px-2 py-0.5 bg-white border border-stone-200 rounded text-[10px] font-semibold text-stone-600">✓ ${getVerification(v)}</span>`).join('')}
          </div>

          <div class="mt-4 space-y-2 text-xs">
            <div class="flex justify-between py-1.5 border-b border-stone-200"><span class="text-stone-500">${t('profile.guestsHosted')}</span><span class="font-bold text-ink">${h.guestsHosted}</span></div>
            <div class="flex justify-between py-1.5 border-b border-stone-200"><span class="text-stone-500">${t('profile.countriesVisited')}</span><span class="font-bold text-ink">${h.countriesVisited}</span></div>
            <div class="flex justify-between py-1.5 border-b border-stone-200"><span class="text-stone-500">${t('profile.languages')}</span><span class="font-semibold text-ink">${h.languages.join(', ')}</span></div>
            <div class="flex justify-between py-1.5 border-b border-stone-200"><span class="text-stone-500">${t('profile.responseRate')}</span><span class="font-semibold text-pine">${h.responseRate}%</span></div>
            <div class="flex justify-between py-1.5"><span class="text-stone-500">${t('profile.responseTime')}</span><span class="font-semibold text-pine">${h.responseTime}</span></div>
          </div>

          <div class="mt-4 grid grid-cols-3 gap-1.5 text-center">
            <div class="bg-white border border-stone-200 rounded-lg p-2"><p class="font-bold text-ink text-sm">${h.safetyScore}</p><p class="text-[9px] text-stone-400 uppercase tracking-wide">${t('profile.safety')}</p></div>
            <div class="bg-white border border-stone-200 rounded-lg p-2"><p class="font-bold text-ink text-sm">${h.cleanlinessScore}</p><p class="text-[9px] text-stone-400 uppercase tracking-wide">${t('profile.clean')}</p></div>
            <div class="bg-white border border-stone-200 rounded-lg p-2"><p class="font-bold text-ink text-sm">${h.communicationScore}</p><p class="text-[9px] text-stone-400 uppercase tracking-wide">${t('profile.comms')}</p></div>
          </div>
        </div>

        <div class="mt-5 space-y-2">
          <button onclick="openRequestModal()" ${!h.accepting ? 'disabled' : ''}
                  class="w-full py-2.5 rounded-xl font-semibold text-xs transition ${h.accepting ? 'bg-pine hover:bg-pine-hover text-white' : 'bg-stone-200 text-stone-400 cursor-not-allowed'}">
            ${h.accepting ? t('profile.requestStay') : t('profile.unavailable')}
          </button>
          <button onclick="showToast('Message thread with ${h.hostName} opened')"
                  class="w-full py-2 rounded-xl font-medium text-xs border border-stone-300 bg-white hover:bg-stone-50 text-ink transition">
            ${t('profile.askHome')}
          </button>
          <button onclick="openModal('safety-modal')"
                  class="w-full py-2 rounded-xl font-medium text-[11px] text-danger hover:bg-danger/5 transition">
            ${t('profile.safetyInfo')}
          </button>
        </div>
      </div>

      <div class="md:col-span-8 p-6 max-h-[60vh] overflow-y-auto space-y-6">
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">${t('profile.amenities')}</h4>
          <div class="grid grid-cols-2 gap-2">
            ${amenities.map(a => `<div class="px-3 py-2 bg-paper rounded-lg text-xs font-medium text-ink border border-stone-200">✓ ${a}</div>`).join('')}
          </div>
        </div>

        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">${t('profile.houseRules')}</h4>
          <p class="text-sm text-stone-700 bg-ochre-light/60 border border-ochre/20 p-3.5 rounded-xl">${homeRules}</p>
        </div>

        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">${t('profile.aboutHost')}</h4>
          <p class="text-sm text-stone-700 leading-relaxed">${aboutHost}</p>
        </div>

        <div class="bg-pine-light border border-pine/20 rounded-xl p-3.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-pine mb-1">${t('profile.localTips')} ${h.hostName}</h4>
          <p class="text-sm text-ink">${localTips}</p>
        </div>

        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">${t('profile.reviews')} (★ ${h.rating})</h4>
          <div class="space-y-3">
            ${reviews.map(r => `
              <div class="p-3.5 rounded-xl border border-stone-200 bg-paper/60">
                <div class="flex justify-between text-xs mb-1">
                  <strong class="text-ink">${r.author}</strong>
                  <span class="text-stone-400">${r.date}</span>
                </div>
                <p class="text-sm text-stone-600">${r.text}</p>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
  document.getElementById('profile-modal').classList.remove('hidden');
}

function openRequestModal() {
  if (!currentHostForRequest) return;
  document.getElementById('req-place-title').innerText = getHostField(currentHostForRequest, 'title');
  document.getElementById('req-host-name').innerText = currentHostForRequest.hostName;
  setRequestStep(1);
  document.getElementById('request-modal').classList.remove('hidden');
}

function setRequestStep(step) {
  requestStep = step;
  [1, 2, 3].forEach(s => {
    document.getElementById(`req-step-${s}`).classList.toggle('hidden', s !== step);
    const dot = document.getElementById(`step-dot-${s}`);
    if (s <= step) {
      dot.classList.add('bg-pine', 'text-white');
      dot.classList.remove('bg-stone-200', 'text-stone-500');
    } else {
      dot.classList.remove('bg-pine', 'text-white');
      dot.classList.add('bg-stone-200', 'text-stone-500');
    }
  });
  [1, 2].forEach(s => {
    const line = document.getElementById(`step-line-${s}`);
    if (s < step) {
      line.classList.add('bg-pine');
      line.classList.remove('bg-stone-200');
    } else {
      line.classList.remove('bg-pine');
      line.classList.add('bg-stone-200');
    }
  });
}

function submitStayRequest(e) {
  e.preventDefault();
  const hostName = currentHostForRequest?.hostName || 'your host';
  const responseTime = currentHostForRequest?.responseTime || '2 hrs';
  closeModal('request-modal');
  closeModal('profile-modal');
  const msg = document.getElementById('req-message');
  if (msg) msg.value = '';
  showToast(`Stay request sent to ${hostName}. You'll hear back in about ${responseTime}.`);
}

function toggleHostingStatus() {
  isHosting = !isHosting;
  const btn = document.getElementById('host-status-btn');
  if (isHosting) {
    btn.className = 'hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-pine-light text-pine border border-pine/20 transition';
    btn.innerHTML = `<span class="w-2 h-2 rounded-full bg-pine"></span><span>${t('hostStatus.open')}</span>`;
    showToast(currentLang === 'az'
      ? 'Qonaqpərvərliyə açıqsınız. Səyahətçilər bu tarixləri indi sorğulaya bilər.'
      : 'You are open to hosting. Travelers can now request these dates.');
  } else {
    btn.className = 'hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 text-stone-500 border border-stone-200 transition';
    btn.innerHTML = `<span class="w-2 h-2 rounded-full bg-stone-400"></span><span>${t('hostStatus.paused')}</span>`;
    showToast(currentLang === 'az'
      ? 'Qonaqpərvərlik dayandırıldı. Elanınız axtarışdan gizlədildi.'
      : 'Hosting paused. Your listing is hidden from search.');
  }
}

/* ===== SAFETY REPORT FORM ===== */
function toggleReportForm() {
  const wrap = document.getElementById('report-form-wrap');
  if (!wrap) return;
  wrap.classList.toggle('hidden');
  if (!wrap.classList.contains('hidden')) {
    const text = document.getElementById('report-text');
    if (text) setTimeout(() => text.focus(), 50);
  }
}

function submitSafetyReport() {
  const categoryEl = document.getElementById('report-category');
  const textEl = document.getElementById('report-text');
  const contactEl = document.getElementById('report-contact');

  const text = (textEl?.value || '').trim();
  if (text.length < 8) {
    showToast(currentLang === 'az'
      ? 'Göndərməzdən əvvəl problemi təsvir edin (ən azı bir neçə söz).'
      : 'Please describe the issue (at least a few words) before submitting.');
    if (textEl) textEl.focus();
    return;
  }

  const refId = 'WH-' + Math.floor(1000 + Math.random() * 9000);
  const category = categoryEl?.value || 'Other';

  console.log('[Safety Report]', {
    refId, category, text,
    contact: (contactEl?.value || '').trim(),
    createdAt: new Date().toISOString()
  });

  if (textEl) textEl.value = '';
  if (contactEl) contactEl.value = '';
  const wrap = document.getElementById('report-form-wrap');
  if (wrap) wrap.classList.add('hidden');

  showToast(currentLang === 'az'
    ? `Hesabat ${refId} 24/7 Təhlükəsizlik Masasına (DİN Turizm Polisi əlaqələndirməsi) göndərildi. 1 saat ərzində cavab veririk.`
    : `Report ${refId} sent to the 24/7 Safety Desk (MIA Tourism Police liaison). We respond within 1 hour.`);
}