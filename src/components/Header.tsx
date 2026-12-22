import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  ChevronDown,
  Clock,
  Compass,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Repeat,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth, type UserRole } from '../context/AuthContext';
import { translate, type Lang } from '../data/i18n';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover } from '../motion';
import type { AuthTab } from './AuthModal';

export type ActiveView = 'hosts' | 'events' | 'trips';

interface HeaderProps {
  activeView: ActiveView;
  onSwitchView: (v: ActiveView) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  lang: Lang;
  onToggleLang: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isHosting: boolean;
  onToggleHosting: () => void;
  onOpenToolkit: () => void;
  onOpenInbox: () => void;
  onOpenAuth: (tab?: AuthTab, role?: UserRole, reason?: string | null) => void;
  onOpenAddListing: () => void;
  onToast: (msg: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'H';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function Header({
  activeView,
  onSwitchView,
  searchQuery,
  onSearchChange,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  isHosting,
  onToggleHosting,
  onOpenToolkit,
  onOpenInbox,
  onOpenAuth,
  onOpenAddListing,
  onToast,
}: HeaderProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);
  const { user, logout, switchRole } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const navItems: { id: ActiveView; labelKey: string; mobKey: string }[] = [
    { id: 'hosts', labelKey: 'nav.hosts', mobKey: 'mob.hosts' },
    { id: 'events', labelKey: 'nav.events', mobKey: 'mob.events' },
    { id: 'trips', labelKey: 'nav.trips', mobKey: 'mob.trips' },
  ];

  const handleSwitchRole = (targetRole: UserRole) => {
    switchRole(targetRole);
    setMenuOpen(false);
    onToast(
      targetRole === 'host'
        ? lang === 'az'
          ? 'Ev sahibi rejimi aktivləşdirildi — indi ev əlavə edə bilərsiniz.'
          : 'Switched to Host mode — you can now add a stay.'
        : lang === 'az'
          ? 'Qonaq rejiminə keçildi.'
          : 'Switched to Guest mode.'
    );
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    onToast(lang === 'az' ? 'Hesabdan çıxıldı.' : 'Signed out of Hostly.');
  };

  const firstName = user?.fullName.trim().split(/\s+/)[0] || '';
  const isVerified = user?.verificationStatus === 'verified';

  return (
    <header className="sticky top-0 z-30 bg-white/90 ios-dark-header backdrop-blur-xl border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <motion.button
            type="button"
            onClick={() => onSwitchView('hosts')}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="flex items-center gap-2.5 cursor-pointer shrink-0 text-left focus-ring rounded-lg"
          >
            <div className="w-9 h-9 rounded-lg bg-pine flex items-center justify-center text-white shadow-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="font-serif font-bold text-lg tracking-tight text-ink block">Hostly</span>
              <span className="text-[10px] uppercase tracking-widest text-stone-400 font-semibold block -mt-0.5">
                Azerbaijan
              </span>
            </div>
          </motion.button>

          {/* Desktop Nav Tabs with sliding layoutId indicator */}
          <nav className="hidden lg:flex items-center gap-1 shrink-0">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => onSwitchView(item.id)}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className={`relative px-3.5 py-2 rounded-lg text-sm cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-pine font-semibold'
                      : 'text-stone-500 font-medium hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={IOS_SPRING}
                      className="absolute inset-0 rounded-lg bg-pine-light"
                    />
                  )}
                  <span className="relative z-10">{t(item.labelKey)}</span>
                </motion.button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={onOpenToolkit}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-ochre-light text-ochre border border-ochre/20 hover:bg-ochre/10 cursor-pointer whitespace-nowrap"
          >
            <span>🧭</span>
            <span>{t('header.toolkit')}</span>
          </motion.button>

          {/* Host-only "+ Add stay" CTA */}
          <AnimatePresence>
            {user?.role === 'host' && (
              <motion.button
                key="add-stay-cta"
                type="button"
                onClick={onOpenAddListing}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-pine hover:bg-pine-hover text-white ios-white-cta shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('header.addStay').replace(/^\+\s*/, '')}</span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Host availability toggle on wide screens */}
          {user?.role === 'host' && (
            <motion.button
              type="button"
              onClick={onToggleHosting}
              whileHover={hoverAnim}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              className={`hidden 2xl:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                isHosting
                  ? 'bg-pine-light text-pine border-pine/20'
                  : 'bg-stone-100 text-stone-500 border-stone-200'
              }`}
            >
              <motion.span
                layout
                transition={IOS_SPRING}
                className={`w-2 h-2 rounded-full ${isHosting ? 'bg-pine' : 'bg-stone-400'}`}
              />
              <span>{isHosting ? t('hostStatus.open') : t('hostStatus.paused')}</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            onClick={onToggleTheme}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            title="Toggle dark / light theme"
            aria-label="Toggle dark / light theme"
            className="flex items-center justify-center w-8 h-8 rounded-lg text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200 hover:bg-stone-200 cursor-pointer overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, scale: 0.6, rotate: -45 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.6, rotate: 45 }}
                transition={IOS_SPRING}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            onClick={onToggleLang}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            title="Switch language / Dil dəyişdir"
            aria-label="Switch language"
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200 hover:bg-stone-200 cursor-pointer"
          >
            <span>🌐</span>
            <span>{lang.toUpperCase()}</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenInbox}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="hidden sm:flex p-1.5 text-stone-500 hover:bg-stone-100 rounded-lg cursor-pointer"
            title="Messages & requests"
            aria-label="Inbox"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </motion.button>

          {/* Auth: Sign In button OR User Profile pill + frosted glass dropdown */}
          {!user ? (
            <motion.button
              type="button"
              onClick={() => onOpenAuth('login', 'guest', null)}
              whileHover={hoverAnim}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-pine hover:bg-pine-hover text-white shadow-sm cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t('header.signIn')}</span>
            </motion.button>
          ) : (
            <div className="relative" ref={menuRef}>
              <motion.button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-paper border border-stone-200 hover:border-pine/40 cursor-pointer shadow-xs"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.fullName}
                    className="w-7 h-7 rounded-full object-cover border border-stone-200 shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-pine text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {getInitials(user.fullName)}
                  </span>
                )}
                <div className="text-left leading-tight hidden sm:block max-w-[110px]">
                  <span className="text-xs font-bold text-ink block truncate">{firstName}</span>
                  <span className="text-[10px] font-medium text-stone-500 flex items-center gap-0.5 truncate">
                    {user.role === 'host' ? (
                      <>
                        <Home className="w-2.5 h-2.5 text-pine shrink-0" />
                        <span>{lang === 'az' ? 'Ev sahibi' : 'Host'}</span>
                      </>
                    ) : (
                      <>
                        <Compass className="w-2.5 h-2.5 text-ochre shrink-0" />
                        <span>{lang === 'az' ? 'Qonaq' : 'Guest'}</span>
                      </>
                    )}
                  </span>
                </div>
                <span
                  title={isVerified ? t('badge.passportVerified') : t('badge.pending')}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                    isVerified
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {isVerified ? (
                    <ShieldCheck className="w-3 h-3 shrink-0" />
                  ) : (
                    <Clock className="w-3 h-3 shrink-0" />
                  )}
                  <span className="hidden xl:inline">
                    {isVerified ? t('badge.passportVerified') : t('badge.pending')}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              </motion.button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: -6 }}
                    transition={IOS_SPRING}
                    role="menu"
                    className="absolute right-0 mt-2 w-72 rounded-2xl bg-white/95 backdrop-blur-xl border border-stone-200 shadow-2xl p-3 z-50 origin-top-right"
                  >
                    <div className="p-2.5 rounded-xl bg-paper border border-stone-200/80">
                      <div className="flex items-center gap-2.5">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-stone-200 shrink-0"
                          />
                        ) : (
                          <span className="w-10 h-10 rounded-full bg-pine text-white text-sm font-bold flex items-center justify-center shrink-0">
                            {getInitials(user.fullName)}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-ink truncate">{user.fullName}</p>
                          <p className="text-[11px] text-stone-500 truncate">{user.contact}</p>
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white border border-stone-200 text-ink">
                          {user.role === 'host' ? (
                            <Home className="w-3 h-3 text-pine" />
                          ) : (
                            <Compass className="w-3 h-3 text-ochre" />
                          )}
                          <span>
                            {user.role === 'host'
                              ? t('profileMenu.roleHost')
                              : t('profileMenu.roleGuest')}
                          </span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            isVerified
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {isVerified ? (
                            <ShieldCheck className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          <span>
                            {isVerified ? t('badge.passportVerified') : t('badge.pending')}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 space-y-1">
                      {user.role === 'host' ? (
                        <>
                          <motion.button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              onOpenAddListing();
                            }}
                            whileHover={hoverAnim}
                            whileTap={TAP_SCALE}
                            transition={IOS_SPRING}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold bg-pine text-white hover:bg-pine-hover cursor-pointer"
                          >
                            <Plus className="w-4 h-4 shrink-0" />
                            <span>{t('profileMenu.addListing')}</span>
                          </motion.button>

                          <motion.button
                            type="button"
                            onClick={() => {
                              onToggleHosting();
                            }}
                            whileHover={hoverAnim}
                            whileTap={TAP_SCALE}
                            transition={IOS_SPRING}
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-stone-100 cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isHosting ? 'bg-pine' : 'bg-stone-400'
                                }`}
                              />
                              <span>
                                {isHosting ? t('hostStatus.open') : t('hostStatus.paused')}
                              </span>
                            </span>
                            <span className="text-[10px] text-stone-400 font-semibold">
                              {isHosting ? 'ON' : 'OFF'}
                            </span>
                          </motion.button>

                          <motion.button
                            type="button"
                            onClick={() => handleSwitchRole('guest')}
                            whileHover={hoverAnim}
                            whileTap={TAP_SCALE}
                            transition={IOS_SPRING}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                          >
                            <Repeat className="w-3.5 h-3.5 shrink-0" />
                            <span>{t('profileMenu.switchToGuest')}</span>
                          </motion.button>
                        </>
                      ) : (
                        <motion.button
                          type="button"
                          onClick={() => handleSwitchRole('host')}
                          whileHover={hoverAnim}
                          whileTap={TAP_SCALE}
                          transition={IOS_SPRING}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold bg-pine-light text-pine border border-pine/20 hover:bg-pine/15 cursor-pointer text-left"
                        >
                          <Home className="w-4 h-4 shrink-0" />
                          <span>{t('profileMenu.switchToHost')}</span>
                        </motion.button>
                      )}

                      <div className="my-1 border-t border-stone-200/80" />

                      <motion.button
                        type="button"
                        onClick={handleLogout}
                        whileHover={hoverAnim}
                        whileTap={TAP_SCALE}
                        transition={IOS_SPRING}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-danger hover:bg-danger/10 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('profileMenu.signOut')}</span>
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated full-width search bar row (prevents city/date truncation at all widths) */}
      <div className="border-t border-stone-200/80 bg-white/85 ios-dark-search-row backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (activeView === 'events') onSwitchView('hosts');
            }}
            className="w-full flex flex-wrap sm:flex-nowrap items-center gap-2 bg-paper ios-dark-search-box border border-stone-200 rounded-xl px-3 py-1.5 shadow-xs"
          >
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink whitespace-nowrap shrink-0 pr-1">
              <MapPin className="w-4 h-4 text-pine shrink-0" />
              <span>{t('search.city')}</span>
            </div>

            <span className="hidden sm:block w-px h-5 bg-stone-200 shrink-0" aria-hidden="true" />

            <div className="flex items-center gap-2 min-w-[160px] flex-1">
              <Search className="w-4 h-4 text-stone-400 shrink-0 hidden sm:block" />
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={activeView === 'trips' ? t('search.placeholderTrips') : t('search.placeholder')}
                className="bg-transparent text-xs sm:text-sm w-full min-w-0 focus:outline-none text-ink placeholder-stone-400"
              />
              {searchQuery && (
                <motion.button
                  type="button"
                  onClick={() => onSearchChange('')}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  aria-label="Clear search"
                  className="p-0.5 rounded-full text-stone-400 hover:text-ink hover:bg-stone-200/60 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </motion.button>
              )}
            </div>

            <span className="hidden sm:block w-px h-5 bg-stone-200 shrink-0" aria-hidden="true" />

            <div className="flex items-center gap-2 ml-auto sm:ml-0 shrink-0">
              <span
                id="header-dates"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-xs font-semibold text-stone-600 whitespace-nowrap shrink-0"
              >
                <Calendar className="w-3.5 h-3.5 text-ochre shrink-0" />
                <span>{t('search.dates')}</span>
              </span>
              <motion.button
                type="submit"
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="bg-pine hover:bg-pine-hover text-white px-4 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer shadow-xs"
              >
                {t('header.search')}
              </motion.button>
            </div>
          </form>
        </div>
      </div>

      {/* Mobile Nav Tabs with sliding layoutId indicator */}
      <div className="lg:hidden flex justify-around items-center border-t border-stone-200 bg-white/95 ios-dark-header backdrop-blur-xl py-2 px-2 gap-1">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onSwitchView(item.id)}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              className={`relative text-xs px-3 py-1 rounded-md cursor-pointer ${
                isActive ? 'font-bold text-pine' : 'font-medium text-stone-500'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={IOS_SPRING}
                  className="absolute inset-0 rounded-md bg-pine-light"
                />
              )}
              <span className="relative z-10">{t(item.mobKey)}</span>
            </motion.button>
          );
        })}
        {user?.role === 'host' ? (
          <motion.button
            type="button"
            onClick={onOpenAddListing}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="text-xs font-bold text-white bg-pine ios-white-cta px-2.5 py-1 rounded-md cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            <span>{t('header.addStay').replace(/^\+\s*/, '')}</span>
          </motion.button>
        ) : (
          <motion.button
            type="button"
            onClick={onOpenToolkit}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="text-xs font-medium text-ochre px-3 py-1 rounded-md cursor-pointer"
          >
            {t('mob.toolkit')}
          </motion.button>
        )}
      </div>
    </header>
  );
}
