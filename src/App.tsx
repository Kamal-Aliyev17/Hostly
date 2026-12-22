import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { INITIAL_EVENTS, INITIAL_HOSTS, INITIAL_TRIPS, type Host, type TripPost, type WalkEvent } from './data/hostlyData';
import { translate, type Lang } from './data/i18n';
import { AuthProvider, useAuth, type AuthUser, type UserRole } from './context/AuthContext';
import { Header, type ActiveView } from './components/Header';
import { EventsView, HostsView, TripsView, type ActiveFilters, type FilterKey } from './components/Views';
import { HostModal, InfoModal, ProfileModal, RequestModal, SafetyModal, ToolkitModal, type InfoModalType } from './components/Modals';
import { AuthModal, type AuthTab } from './components/AuthModal';
import { AddListingModal } from './components/AddListingModal';
import { PostTripModal, SendTipModal, type TipMessage } from './components/TripModals';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover } from './motion';

const DEFAULT_FILTERS: ActiveFilters = {
  accepting: false,
  verified: false,
  privateRoom: false,
  womenHosted: false,
  noPets: false,
  teaOnly: false,
};

const LEGACY_CUSTOM_HOSTS_KEY = 'hostly-custom-hosts';
const LEGACY_CUSTOM_TRIPS_KEY = 'hostly-custom-trips';
const CUSTOM_HOSTS_KEY = 'hostly-custom-hosts_v2';
const CUSTOM_TRIPS_KEY = 'hostly-custom-trips_v2';

function loadCustomHosts(): Host[] {
  try {
    localStorage.removeItem(LEGACY_CUSTOM_HOSTS_KEY);
    const raw = localStorage.getItem(CUSTOM_HOSTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Host[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadCustomTrips(): TripPost[] {
  try {
    localStorage.removeItem(LEGACY_CUSTOM_TRIPS_KEY);
    const raw = localStorage.getItem(CUSTOM_TRIPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TripPost[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

type PendingAction = 'requestStay' | 'addListing' | null;

function AppContent() {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const { user, switchRole } = useAuth();

  const [activeView, setActiveView] = useState<ActiveView>('hosts');
  const [lang, setLang] = useState<Lang>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('wayhost-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [customHosts, setCustomHosts] = useState<Host[]>(loadCustomHosts);
  const [customTrips, setCustomTrips] = useState<TripPost[]>(loadCustomTrips);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>(DEFAULT_FILTERS);
  const [isHosting, setIsHosting] = useState(true);
  const [events, setEvents] = useState<WalkEvent[]>(INITIAL_EVENTS);
  const [highlightedHostId, setHighlightedHostId] = useState<number | null>(null);

  // Modals state
  const [selectedHostId, setSelectedHostId] = useState<number | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [addListingOpen, setAddListingOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [tipTargetTrip, setTipTargetTrip] = useState<TripPost | null>(null);
  const [sentTipsByTrip, setSentTipsByTrip] = useState<Record<string, TipMessage[]>>({});
  const [postTripOpen, setPostTripOpen] = useState(false);
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    tab: AuthTab;
    role: UserRole;
    reason: string | null;
  }>({
    open: false,
    tab: 'login',
    role: 'guest',
    reason: null,
  });
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  // Toast state
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Live activity ticker
  const [activityStep, setActivityStep] = useState<0 | 1 | 2>(0);

  const t = (k: string) => translate(lang, k);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), msg });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  // Persist custom listings & trips in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_HOSTS_KEY, JSON.stringify(customHosts));
    } catch {
      // ignore storage quota errors
    }
  }, [customHosts]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_TRIPS_KEY, JSON.stringify(customTrips));
    } catch {
      // ignore storage quota errors
    }
  }, [customTrips]);

  // Sync dark theme class with <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem('wayhost-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Live activity simulation
  useEffect(() => {
    const t1 = setTimeout(() => setActivityStep(1), 5000);
    const t2 = setTimeout(() => setActivityStep(2), 11000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Global Escape handler for modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (authModal.open) {
        setAuthModal((prev) => ({ ...prev, open: false }));
        setPendingAction(null);
      } else if (tipTargetTrip) {
        setTipTargetTrip(null);
      } else if (postTripOpen) {
        setPostTripOpen(false);
      } else if (infoModal) {
        setInfoModal(null);
      } else if (addListingOpen) {
        setAddListingOpen(false);
      } else if (safetyOpen) {
        setSafetyOpen(false);
      } else if (requestOpen) {
        setRequestOpen(false);
      } else if (selectedHostId !== null) {
        setSelectedHostId(null);
      } else if (toolkitOpen) {
        setToolkitOpen(false);
      } else if (hostModalOpen) {
        setHostModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModal.open, tipTargetTrip, postTripOpen, infoModal, addListingOpen, safetyOpen, requestOpen, selectedHostId, toolkitOpen, hostModalOpen]);

  const allHosts = useMemo(() => [...customHosts, ...INITIAL_HOSTS], [customHosts]);
  const allTrips = useMemo(() => [...customTrips, ...INITIAL_TRIPS], [customTrips]);
  const sentTipCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [tripId, msgs] of Object.entries(sentTipsByTrip)) {
      counts[tripId] = msgs.length;
    }
    return counts;
  }, [sentTipsByTrip]);

  const liveActivityText = useMemo(() => {
    if (activityStep === 1) {
      return lang === 'az' ? 'Aysel Sahildə 2 yeni tarix açdı' : 'Aysel just opened 2 dates in Sahil';
    }
    if (activityStep === 2) {
      return lang === 'az' ? '4 ev sahibi hazırda aktivdir' : '4 hosts active now';
    }
    return lang === 'az' ? '3 ev sahibi hazırda aktivdir' : '3 hosts active now';
  }, [activityStep, lang]);

  const filteredHosts = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return allHosts
      .filter((h) => {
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
      })
      .sort((a, b) => Number(b.accepting) - Number(a.accepting));
  }, [allHosts, activeFilters, searchQuery]);

  const selectedHost = useMemo(
    () => allHosts.find((h) => h.id === selectedHostId) ?? null,
    [allHosts, selectedHostId]
  );

  const openAuthModal = useCallback(
    (tab: AuthTab = 'login', role: UserRole = 'guest', reason: string | null = null) => {
      setAuthModal({ open: true, tab, role, reason });
    },
    []
  );

  const handleOpenRequestStay = () => {
    if (!user) {
      setPendingAction('requestStay');
      openAuthModal('login', 'guest', t('auth.promptBooking'));
      return;
    }
    setRequestOpen(true);
  };

  const handleOpenAddListing = () => {
    if (!user) {
      setPendingAction('addListing');
      openAuthModal('signup', 'host', t('auth.promptAddListing'));
      return;
    }
    if (user.role !== 'host') {
      switchRole('host');
      showToast(
        lang === 'az'
          ? 'Ev sahibi rejimi aktivləşdirildi!'
          : 'Switched to Host mode!'
      );
    }
    setAddListingOpen(true);
  };

  const handleAuthSuccess = (loggedInUser: AuthUser) => {
    setAuthModal((prev) => ({ ...prev, open: false }));
    const first = loggedInUser.fullName.trim().split(/\s+/)[0] || loggedInUser.fullName;
    showToast(
      lang === 'az'
        ? `Xoş gəldiniz, ${first}! Pasport təsdiqlənib.`
        : `Welcome, ${first}! Passport verified.`
    );

    if (pendingAction === 'requestStay' && selectedHostId !== null) {
      setRequestOpen(true);
    } else if (pendingAction === 'addListing') {
      if (loggedInUser.role === 'host') {
        setAddListingOpen(true);
      } else {
        showToast(
          lang === 'az'
            ? 'Ev əlavə etmək üçün profil menyusundan Ev sahibi rejiminə keçin.'
            : 'Switch to Host mode in your profile menu to add a stay.'
        );
      }
    }
    setPendingAction(null);
  };

  const handleCreateHost = (newHost: Host) => {
    setCustomHosts((prev) => [newHost, ...prev]);
    setAddListingOpen(false);
    setActiveView('hosts');
    setActiveFilters(DEFAULT_FILTERS);
    setSearchQuery('');
    showToast(t('addStay.successToast'));
  };

  const toggleFilter = (key: FilterKey) => {
    setActiveFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetFilters = () => {
    setActiveFilters(DEFAULT_FILTERS);
    setSearchQuery('');
  };

  const toggleHostingStatus = () => {
    setIsHosting((prev) => {
      const next = !prev;
      showToast(
        next
          ? lang === 'az'
            ? 'Qonaqpərvərliyə açıqsınız. Səyahətçilər bu tarixləri indi sorğulaya bilər.'
            : 'You are open to hosting. Travelers can now request these dates.'
          : lang === 'az'
            ? 'Qonaqpərvərlik dayandırıldı. Elanınız axtarışdan gizlədildi.'
            : 'Hosting paused. Your listing is hidden from search.'
      );
      return next;
    });
  };

  const toggleJoinEvent = (id: number) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== id) return ev;
        const joinedByMe = !ev.joinedByMe;
        showToast(joinedByMe ? `You joined: "${ev.title}"` : 'You left the meetup');
        return { ...ev, joinedByMe, joinedCount: ev.joinedCount + (joinedByMe ? 1 : -1) };
      })
    );
  };

  return (
    <MotionConfig transition={IOS_SPRING} reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        {/* ================= TOAST ================= */}
        <div className="fixed bottom-6 right-6 z-[90] pointer-events-none">
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 24, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.94 }}
                transition={IOS_SPRING}
                className="pointer-events-auto bg-ink/95 backdrop-blur-xl text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-white/10 max-w-sm"
              >
                <span className="w-5 h-5 rounded-full bg-pine flex items-center justify-center text-xs font-bold shrink-0">
                  ✓
                </span>
                <span className="text-sm font-medium leading-snug">{toast.msg}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ================= FLOATING SAFETY / SOS ================= */}
        <motion.button
          type="button"
          onClick={() => setSafetyOpen(true)}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="fixed bottom-6 left-6 z-[60] flex items-center gap-2 bg-white/90 backdrop-blur-xl border border-stone-200 shadow-lg hover:shadow-xl rounded-full pl-2 pr-4 py-2 text-xs font-bold text-ink focus-ring cursor-pointer"
          aria-label="Safety and emergency information"
        >
          <span className="w-7 h-7 rounded-full bg-danger/10 text-danger flex items-center justify-center text-sm">
            ✚
          </span>
          <span className="hidden sm:inline">{t('safety.float')}</span>
        </motion.button>

        {/* ================= HEADER ================= */}
        <Header
          activeView={activeView}
          onSwitchView={setActiveView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'az' : 'en'))}
          theme={theme}
          onToggleTheme={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
          isHosting={isHosting}
          onToggleHosting={toggleHostingStatus}
          onOpenToolkit={() => setToolkitOpen(true)}
          onOpenInbox={() => showToast('Inbox: No new requests right now')}
          onOpenAuth={openAuthModal}
          onOpenAddListing={handleOpenAddListing}
          onToast={showToast}
        />

        {/* ================= ACTIVE VIEW ================= */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            {activeView === 'hosts' && (
              <HostsView
                key="hosts"
                hosts={filteredHosts}
                totalHostsCount={allHosts.length}
                lang={lang}
                activeFilters={activeFilters}
                onToggleFilter={toggleFilter}
                onResetFilters={resetFilters}
                liveActivityText={liveActivityText}
                highlightedHostId={highlightedHostId}
                onHighlightHost={setHighlightedHostId}
                onSelectHost={(id) => setSelectedHostId(id)}
                onBecomeVerifiedHost={() => {
                  if (user?.role === 'host') {
                    setAddListingOpen(true);
                  } else {
                    setPendingAction('addListing');
                    openAuthModal('signup', 'host', null);
                  }
                }}
              />
            )}
            {activeView === 'events' && (
              <EventsView
                key="events"
                events={events}
                lang={lang}
                onToggleJoin={toggleJoinEvent}
                onSuggestWalk={() => showToast('New walk form opened — pick a meeting point and a metro station')}
              />
            )}
            {activeView === 'trips' && (
              <TripsView
                key="trips"
                trips={allTrips}
                lang={lang}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                sentTipCounts={sentTipCounts}
                onOfferStay={(name) => showToast(`Invitation sent to ${name}!`)}
                onSendTip={(trip) => setTipTargetTrip(trip)}
                onPostTrip={() => setPostTripOpen(true)}
              />
            )}
          </AnimatePresence>
        </div>

        {/* ================= MINIMALIST FOOTER ================= */}
        <footer className="border-t border-stone-200 bg-white mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-pine flex items-center justify-center text-white shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
              </span>
              <span className="font-serif font-bold text-sm text-ink">Hostly</span>
              <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">Azerbaijan</span>
              <span className="text-stone-300">·</span>
              <span className="text-stone-400">© 2026</span>
            </div>

            <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <motion.button
                type="button"
                onClick={() => setHostModalOpen(true)}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="hover:text-ink font-medium cursor-pointer"
              >
                {t('footer.verification')}
              </motion.button>
              <motion.button
                type="button"
                onClick={() => setSafetyOpen(true)}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="hover:text-danger font-medium text-danger/90 cursor-pointer"
              >
                {t('footer.safetySos')}
              </motion.button>
              <motion.button
                type="button"
                onClick={() => setInfoModal('privacy')}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="hover:text-ink font-medium cursor-pointer"
              >
                {t('footer.privacy')}
              </motion.button>
              <motion.button
                type="button"
                onClick={() => setInfoModal('contact')}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="hover:text-ink font-medium cursor-pointer"
              >
                {t('footer.contact')}
              </motion.button>
            </nav>
          </div>
        </footer>

        {/* ================= MODALS ================= */}
        <ProfileModal
          host={selectedHost}
          lang={lang}
          onClose={() => setSelectedHostId(null)}
          onOpenRequest={handleOpenRequestStay}
          onOpenSafety={() => setSafetyOpen(true)}
          onToast={showToast}
        />

        <RequestModal
          isOpen={requestOpen}
          host={selectedHost}
          lang={lang}
          onClose={() => setRequestOpen(false)}
          onSubmitted={(msg) => {
            setRequestOpen(false);
            setSelectedHostId(null);
            showToast(msg);
          }}
        />

        <SafetyModal
          isOpen={safetyOpen}
          lang={lang}
          onClose={() => setSafetyOpen(false)}
          onToast={showToast}
        />

        <ToolkitModal
          isOpen={toolkitOpen}
          lang={lang}
          onClose={() => setToolkitOpen(false)}
        />

        <HostModal
          isOpen={hostModalOpen}
          lang={lang}
          onClose={() => setHostModalOpen(false)}
          onStartVerification={() => {
            setHostModalOpen(false);
            handleOpenAddListing();
          }}
        />

        <InfoModal
          type={infoModal}
          lang={lang}
          onClose={() => setInfoModal(null)}
          onToast={showToast}
        />

        <AuthModal
          isOpen={authModal.open}
          initialTab={authModal.tab}
          initialRole={authModal.role}
          promptReason={authModal.reason}
          lang={lang}
          onClose={() => {
            setAuthModal((prev) => ({ ...prev, open: false }));
            setPendingAction(null);
          }}
          onAuthSuccess={handleAuthSuccess}
        />

        <AddListingModal
          isOpen={addListingOpen}
          user={user}
          lang={lang}
          onClose={() => setAddListingOpen(false)}
          onCreateHost={handleCreateHost}
        />

        <SendTipModal
          trip={tipTargetTrip}
          messages={tipTargetTrip ? sentTipsByTrip[tipTargetTrip.id] || [] : []}
          lang={lang}
          onClose={() => setTipTargetTrip(null)}
          onSendTip={(tripId, text) => {
            const now = new Date();
            const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            setSentTipsByTrip((prev) => ({
              ...prev,
              [tripId]: [...(prev[tripId] || []), { id: Date.now(), text, time }],
            }));
            const targetName = tipTargetTrip ? tipTargetTrip.user.split(' (')[0] : '';
            showToast(`${t('tipModal.sentToast')} ${targetName}`);
          }}
        />

        <PostTripModal
          isOpen={postTripOpen}
          user={user}
          lang={lang}
          onClose={() => setPostTripOpen(false)}
          onCreateTrip={(newTrip) => {
            setCustomTrips((prev) => [newTrip, ...prev]);
            setPostTripOpen(false);
            setSearchQuery('');
            showToast(t('postTrip.successToast'));
          }}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
