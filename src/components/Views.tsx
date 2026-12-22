import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  MessageCircle,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Host, TripPost, WalkEvent } from '../data/hostlyData';
import { formatResponseTime, getHostField, translate, type Lang } from '../data/i18n';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover } from '../motion';
import { BakuMap } from './BakuMap';

export interface ActiveFilters {
  accepting: boolean;
  verified: boolean;
  privateRoom: boolean;
  womenHosted: boolean;
  noPets: boolean;
  teaOnly: boolean;
}

export type FilterKey = keyof ActiveFilters;

function AnimatedNumber({ target, prefix = '', suffix = '' }: { target: number; prefix?: string; suffix?: string }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    const duration = 1100;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  return (
    <>
      {prefix}
      {val.toLocaleString('en-US')}
      {suffix}
    </>
  );
}

/* ================= HOSTS VIEW ================= */

interface HostsViewProps {
  hosts: Host[];
  totalHostsCount: number;
  lang: Lang;
  activeFilters: ActiveFilters;
  onToggleFilter: (key: FilterKey) => void;
  onResetFilters: () => void;
  liveActivityText: string;
  highlightedHostId: number | null;
  onHighlightHost: (id: number | null) => void;
  onSelectHost: (id: number) => void;
  onBecomeVerifiedHost: () => void;
}

const FILTER_KEYS: { key: FilterKey; labelKey: string }[] = [
  { key: 'accepting', labelKey: 'filters.accepting' },
  { key: 'verified', labelKey: 'filters.verified' },
  { key: 'privateRoom', labelKey: 'filters.privateRoom' },
  { key: 'womenHosted', labelKey: 'filters.womenHosted' },
  { key: 'noPets', labelKey: 'filters.noPets' },
  { key: 'teaOnly', labelKey: 'filters.teaOnly' },
];

export function HostsView({
  hosts,
  totalHostsCount,
  lang,
  activeFilters,
  onToggleFilter,
  onResetFilters,
  liveActivityText,
  highlightedHostId,
  onHighlightHost,
  onSelectHost,
  onBecomeVerifiedHost,
}: HostsViewProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);
  const homeWord = lang === 'az' ? 'ev' : hosts.length === 1 ? 'home' : 'homes';
  const verifiedCountLabel =
    lang === 'az'
      ? `${totalHostsCount} / ${totalHostsCount}`
      : `${totalHostsCount} of ${totalHostsCount}`;

  return (
    <motion.main
      key="view-hosts"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={IOS_SPRING}
      className="max-w-7xl mx-auto px-4 sm:px-6 py-6"
    >
      <div className="mb-5 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ochre">{t('hero.kicker')}</p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-0.5">
              <span>{t('hero.title')}</span>{' '}
              <span className="text-base font-sans font-normal text-stone-400">
                ({hosts.length} {homeWord})
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-lg px-2.5 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-pine animate-pulse" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={liveActivityText}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={IOS_SPRING}
                >
                  {liveActivityText}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>
        </div>

        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
          <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">{t('stat.verified')}</p>
            <p className="font-serif font-bold text-lg text-ink mt-0.5">
              <span>{verifiedCountLabel}</span>{' '}
              <span className="text-[10px] font-sans font-medium text-pine">{t('stat.idChecked')}</span>
            </p>
          </div>
          <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">{t('stat.response')}</p>
            <p className="font-serif font-bold text-lg text-ink mt-0.5">~1.4 hrs</p>
          </div>
          <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">{t('stat.savings')}</p>
            <p className="font-serif font-bold text-lg text-ink mt-0.5">
              <AnimatedNumber target={7500} prefix="$" />
            </p>
          </div>
          <div className="bg-white border border-stone-200 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">{t('stat.safety')}</p>
            <p className="font-serif font-bold text-lg text-ink mt-0.5">
              4.9 <span className="text-[10px] font-sans font-medium text-stone-400">/ 5.0</span>
            </p>
          </div>
        </div>

        {/* Filter pills with spring tap & active physics */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTER_KEYS.map(({ key, labelKey }) => {
            const active = activeFilters[key];
            return (
              <motion.button
                key={key}
                type="button"
                onClick={() => onToggleFilter(key)}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-pine text-white border-pine shadow-sm'
                    : 'bg-white border-stone-200 hover:border-stone-300 text-ink'
                }`}
              >
                {t(labelKey)}
              </motion.button>
            );
          })}
          <motion.button
            type="button"
            onClick={onResetFilters}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="px-3 py-1.5 text-xs font-medium text-stone-400 hover:text-ink whitespace-nowrap ml-auto cursor-pointer"
          >
            {t('filters.reset')}
          </motion.button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <motion.div layout transition={IOS_SPRING} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {hosts.length === 0 ? (
              <motion.div
                key="no-results"
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={IOS_SPRING}
                className="sm:col-span-2 bg-white rounded-2xl p-10 text-center border border-stone-200"
              >
                <p className="font-serif font-bold text-lg text-ink">{t('card.noResults.title')}</p>
                <p className="text-sm text-stone-500 mt-1">{t('card.noResults.subtitle')}</p>
                <motion.button
                  type="button"
                  onClick={onResetFilters}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className="mt-4 px-4 py-2 bg-pine text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {t('card.noResults.reset')}
                </motion.button>
              </motion.div>
            ) : (
              hosts.map((h, idx) => {
                const roomType = getHostField(lang, h, 'roomType');
                const title = getHostField(lang, h, 'title');
                const district = getHostField(lang, h, 'district');
                const maxGuests = getHostField(lang, h, 'maxGuests');
                return (
                  <motion.article
                    key={h.id}
                    layout
                    initial={{ opacity: 0, y: 18, scale: 0.96 }}
                    animate={{ opacity: h.accepting ? 1 : 0.72, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    whileHover={
                      canHover
                        ? { ...HOVER_SCALE, opacity: h.accepting ? 1 : 0.95 }
                        : undefined
                    }
                    whileTap={TAP_SCALE}
                    transition={{
                      ...IOS_SPRING,
                      delay: Math.min(idx * 0.035, 0.2),
                    }}
                    onClick={() => onSelectHost(h.id)}
                    onMouseEnter={() => onHighlightHost(h.id)}
                    onMouseLeave={() => onHighlightHost(null)}
                    className={`group bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md hover:border-pine/40 cursor-pointer flex flex-col ${
                      h.accepting ? 'border-stone-200' : 'border-stone-200/80'
                    }`}
                  >
                    <div className="relative h-44 bg-stone-200 overflow-hidden">
                      <img
                        src={h.roomPhoto}
                        alt={title}
                        loading="lazy"
                        className={`w-full h-full object-cover ${
                          h.accepting ? '' : 'grayscale-[22%]'
                        }`}
                      />
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-md text-[11px] font-semibold text-ink shadow-sm">
                        {roomType}
                      </span>
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-sm ${
                          h.accepting ? 'bg-pine text-white' : 'bg-stone-700/85 text-white'
                        }`}
                      >
                        {h.accepting ? t('card.available') : t('card.occupied')}
                      </span>
                      {h.womenHosted && (
                        <span className="absolute bottom-3 right-3 bg-white/95 backdrop-blur px-2 py-0.5 rounded-md text-[10px] font-bold text-pine shadow-sm">
                          {t('card.womenHosted')}
                        </span>
                      )}
                      <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-white/95 backdrop-blur pr-3 pl-1 py-1 rounded-full shadow-sm">
                        <img src={h.avatar} alt={h.hostName} className="w-6 h-6 rounded-full object-cover" />
                        <span className="text-xs font-semibold text-ink">
                          {t('card.hostLabel')} {h.hostName}
                        </span>
                        {h.verified && (
                          <span className="text-pine text-xs font-bold" title="ID verified">
                            ✓
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-semibold text-ochre uppercase tracking-wide truncate">
                            {district}
                          </p>
                          {h.verified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                              <ShieldCheck className="w-3 h-3 shrink-0" />
                              <span>{t('badge.passportVerified')}</span>
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif font-bold text-base text-ink mt-1 leading-snug group-hover:text-pine">
                          {title}
                        </h3>
                        <div className="mt-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-pine-light border border-pine/20 text-pine text-[11px] font-semibold">
                            <Sparkles className="w-3 h-3 shrink-0" />
                            <span>{t('card.stayFormat')}</span>
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          <span className="px-2 py-0.5 bg-paper text-stone-600 rounded text-[11px] border border-stone-200 ios-soft-tag">
                            {maxGuests}
                          </span>
                          <span className="px-2 py-0.5 bg-paper text-stone-600 rounded text-[11px] border border-stone-200 ios-soft-tag">
                            {t('card.speaks')} {h.languages.join(', ')}
                          </span>
                          {h.teaOnly && (
                            <span className="px-2 py-0.5 bg-ochre-light text-ochre rounded text-[11px] border border-ochre/20 ios-soft-tag-warm">
                              {t('card.teaOnly')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                        <span>
                          {t('card.hosted')} {h.guestsHosted} • ★ {h.rating.toFixed(1)}
                        </span>
                        <span className="text-stone-400">
                          {t('card.replies')} {formatResponseTime(lang, h.responseTime)}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })
            )}
          </AnimatePresence>
        </motion.div>

        <BakuMap
          hosts={hosts}
          lang={lang}
          highlightedHostId={highlightedHostId}
          onSelectHost={onSelectHost}
        />
      </div>

      {/* ================= HERITAGE + COMMUNITY IMPACT ================= */}
      <section className="mt-10 w-full grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-ochre/10 pointer-events-none" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-ochre">{t('heritage.kicker')}</span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink mt-1">{t('heritage.title')}</h2>
            <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{t('heritage.desc')}</p>

            <div className="mt-4 bg-ochre-light border border-ochre/20 rounded-xl p-4">
              <p className="font-serif font-bold text-ochre text-sm">{t('heritage.quote')}</p>
              <p className="text-xs text-stone-600 mt-0.5">{t('heritage.quoteSub')}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-pine mb-1">
                {t('heritage.card1.title')}
              </p>
              <p className="text-xs text-stone-700 leading-relaxed">{t('heritage.card1.text')}</p>
            </div>
            <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-pine mb-1">
                {t('heritage.card2.title')}
              </p>
              <p className="text-xs text-stone-700 leading-relaxed">
                {lang === 'az' ? (
                  <>
                    Birbaşa interfeysdən Azərbaycanın təcili nömrələrinə — <strong>112</strong> vahid xidmət,{' '}
                    <strong>102</strong> polis və <strong>103</strong> təcili yardım — bir toxunuşla çıxış.
                  </>
                ) : (
                  <>
                    Quick one-tap access to Azerbaijan’s emergency numbers — <strong>112</strong> unified service,{' '}
                    <strong>102</strong> police, and <strong>103</strong> ambulance — directly from the interface.
                  </>
                )}
              </p>
            </div>
            <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-pine mb-1">
                {t('heritage.card3.title')}
              </p>
              <p className="text-xs text-stone-700 leading-relaxed">{t('heritage.card3.text')}</p>
            </div>
            <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-pine mb-1">
                {t('heritage.card4.title')}
              </p>
              <p className="text-xs text-stone-700 leading-relaxed">{t('heritage.card4.text')}</p>
            </div>
          </div>
        </div>

        <div className="bg-pine text-white border border-transparent ios-impact-card rounded-2xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between gap-6">
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/5 ios-impact-glow-top dark:blur-3xl pointer-events-none" />
          <div className="absolute -right-6 -bottom-12 w-60 h-60 rounded-full bg-white/5 ios-impact-glow-bottom dark:blur-3xl pointer-events-none" />

          <div className="relative">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/65 dark:text-emerald-400">
              {t('impact.kicker')}
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold mt-1">{t('impact.title')}</h2>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-white/10 border border-transparent ios-impact-tile rounded-xl p-3.5">
                <p className="font-serif font-bold text-2xl dark:text-emerald-300">
                  <AnimatedNumber target={7500} prefix="$" />
                </p>
                <p className="text-[11px] text-white/75 dark:text-zinc-400 mt-0.5">{t('impact.saved')}</p>
              </div>
              <div className="bg-white/10 border border-transparent ios-impact-tile rounded-xl p-3.5">
                <p className="font-serif font-bold text-2xl dark:text-white">
                  <AnimatedNumber target={214} />
                </p>
                <p className="text-[11px] text-white/75 dark:text-zinc-400 mt-0.5">{t('impact.meals')}</p>
              </div>
              <div className="bg-white/10 border border-transparent ios-impact-tile rounded-xl p-3.5">
                <p className="font-serif font-bold text-2xl dark:text-white">
                  <AnimatedNumber target={531} />
                </p>
                <p className="text-[11px] text-white/75 dark:text-zinc-400 mt-0.5">{t('impact.tea')}</p>
              </div>
              <div className="bg-white/10 border border-transparent ios-impact-tile rounded-xl p-3.5">
                <p className="font-serif font-bold text-2xl dark:text-emerald-300">
                  <AnimatedNumber target={1240} suffix=" kg" />
                </p>
                <p className="text-[11px] text-white/75 dark:text-zinc-400 mt-0.5">{t('impact.co2')}</p>
              </div>
            </div>
            <p className="text-[11px] text-white/60 dark:text-zinc-500 mt-3.5 leading-relaxed">{t('impact.note')}</p>
          </div>

          {/* CTA Block filling bottom of impact card */}
          <div className="relative bg-white/10 border border-white/15 ios-impact-cta-box backdrop-blur-md rounded-xl p-5">
            <h3 className="font-serif text-lg font-bold text-white leading-snug">{t('impact.ctaTitle')}</h3>
            <p className="text-xs text-white/75 dark:text-zinc-300 mt-1 leading-relaxed">{t('impact.ctaSubtitle')}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                onClick={onBecomeVerifiedHost}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="px-4 py-2.5 rounded-xl bg-white text-pine hover:bg-stone-100 ios-white-cta text-xs font-bold shadow-sm cursor-pointer"
              >
                {t('impact.ctaHostBtn')}
              </motion.button>
              <motion.button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                whileHover={hoverAnim}
                whileTap={TAP_SCALE}
                transition={IOS_SPRING}
                className="px-4 py-2.5 rounded-xl bg-transparent border border-white/40 dark:border-white/20 text-white hover:bg-white/10 text-xs font-semibold cursor-pointer"
              >
                {t('impact.ctaExploreBtn')}
              </motion.button>
            </div>
          </div>
        </div>
      </section>
    </motion.main>
  );
}

/* ================= EVENTS VIEW ================= */

type EventCategoryFilter = 'all' | 'walks' | 'dayTrips' | 'foodTea' | 'womenOnly';

const EVENT_FILTERS: { id: EventCategoryFilter; labelKey: string }[] = [
  { id: 'all', labelKey: 'events.filter.all' },
  { id: 'walks', labelKey: 'events.filter.walks' },
  { id: 'dayTrips', labelKey: 'events.filter.dayTrips' },
  { id: 'foodTea', labelKey: 'events.filter.foodTea' },
  { id: 'womenOnly', labelKey: 'events.filter.womenOnly' },
];

interface EventCardProps {
  ev: WalkEvent;
  idx: number;
  lang: Lang;
  canHover: boolean;
  userAvatar?: string;
  userInitials: string;
  onToggleJoin: (id: number) => void;
}

function EventCard({
  ev,
  idx,
  lang,
  canHover,
  userAvatar,
  userInitials,
  onToggleJoin,
}: EventCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const pct = Math.min(100, Math.round((ev.joinedCount / ev.maxCount) * 100));
  const full = ev.joinedCount >= ev.maxCount;
  const visibleAttendees = ev.attendeeAvatars.slice(0, 4);
  const overflowCount = Math.max(0, ev.joinedCount - visibleAttendees.length - (ev.joinedByMe ? 1 : 0));

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      whileHover={hoverAnim}
      transition={{ ...IOS_SPRING, delay: Math.min(idx * 0.035, 0.2) }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md hover:border-pine/40 flex flex-col justify-between"
    >
      <div>
        {/* Cover Photo with smooth spring zoom on hover & graceful onError gradient fallback */}
        <div className="relative h-44 bg-stone-200 overflow-hidden">
          {!imgFailed ? (
            <motion.img
              src={ev.coverPhoto}
              alt={ev.title}
              loading="lazy"
              onError={() => setImgFailed(true)}
              animate={{ scale: isHovered && canHover ? 1.07 : 1 }}
              transition={IOS_SPRING}
              className="w-full h-full object-cover will-change-transform"
            />
          ) : (
            <motion.div
              animate={{ scale: isHovered && canHover ? 1.05 : 1 }}
              transition={IOS_SPRING}
              className={`w-full h-full bg-gradient-to-br ${ev.fallbackGradient} flex items-center justify-center`}
            >
              <Compass className="w-10 h-10 text-white/40" />
            </motion.div>
          )}

          {/* Subtle gradient scrim for glass pill legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25 pointer-events-none" />

          {/* iOS Frosted-Glass Category Pill (Top Left) */}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/85 dark:bg-stone-900/75 backdrop-blur-md border border-white/40 dark:border-white/15 text-[11px] font-bold text-ink shadow-sm">
            {ev.category}
          </span>

          {/* iOS Frosted-Glass Date/Time Pill (Top Right) */}
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/45 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white shadow-sm">
            {ev.date}
          </span>

          {/* Optional Women-only Glass Badge (Bottom Right) */}
          {ev.womenOnly && (
            <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-lg bg-white/90 dark:bg-stone-900/80 backdrop-blur-md border border-white/40 dark:border-white/15 text-[10px] font-bold text-pine shadow-sm">
              {t('events.womenOnlyBadge')}
            </span>
          )}

          {/* Cost Glass Pill (Bottom Left) */}
          <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-lg bg-black/45 backdrop-blur-md border border-white/20 text-[10px] font-semibold text-white shadow-sm">
            💰 {ev.cost}
          </span>
        </div>

        {/* Card Body */}
        <div className="p-5 pb-0">
          <h3 className="font-serif font-bold text-lg text-ink leading-snug group-hover:text-pine">
            {ev.title}
          </h3>

          {/* Organizer Row with Avatar & Green Verification Check */}
          <div className="mt-3 flex items-center gap-2">
            <img
              src={ev.organizerAvatar}
              alt={ev.organizer}
              loading="lazy"
              className="w-6 h-6 rounded-full object-cover border border-stone-200 shrink-0"
            />
            <span className="text-xs font-semibold text-ink truncate">{ev.organizer}</span>
            {ev.organizerVerified && (
              <span
                title={t('events.verifiedHost')}
                className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0"
              >
                <ShieldCheck className="w-3 h-3" />
              </span>
            )}
          </div>

          <p className="text-xs text-stone-500 mt-2">
            📍 {ev.meetingPoint} · 🚇 {ev.metro}
          </p>
          <p className="text-sm text-stone-600 mt-2.5 leading-relaxed">{ev.desc}</p>
        </div>
      </div>

      {/* Footer: Attendee Avatar Stack + Progress + Join CTA */}
      <div className="p-5 pt-4 mt-4 border-t border-stone-100">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Overlapping Mini-Avatars */}
            <div className="flex items-center -space-x-2 shrink-0">
              {visibleAttendees.map((avatarUrl, i) => (
                <img
                  key={`${ev.id}-att-${i}`}
                  src={avatarUrl}
                  alt="Participant"
                  loading="lazy"
                  className="w-6 h-6 rounded-full object-cover ring-2 ring-white dark:ring-stone-900 bg-stone-200"
                />
              ))}
              <AnimatePresence>
                {ev.joinedByMe && (
                  <motion.span
                    key="me-avatar"
                    initial={{ opacity: 0, scale: 0.4, x: -6 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.4, x: -6 }}
                    transition={IOS_SPRING}
                    className="w-6 h-6 rounded-full ring-2 ring-white dark:ring-stone-900 bg-pine text-white text-[9px] font-bold flex items-center justify-center overflow-hidden shrink-0"
                  >
                    {userAvatar ? (
                      <img src={userAvatar} alt="You" className="w-full h-full object-cover" />
                    ) : (
                      userInitials
                    )}
                  </motion.span>
                )}
              </AnimatePresence>
              {overflowCount > 0 && (
                <span className="w-6 h-6 rounded-full ring-2 ring-white dark:ring-stone-900 bg-stone-100 text-stone-600 text-[9px] font-bold flex items-center justify-center shrink-0">
                  +{overflowCount}
                </span>
              )}
            </div>

            <span className="text-xs font-semibold text-pine truncate">
              {ev.joinedCount} {t('events.of')} {ev.maxCount} {t('events.going')}
            </span>
          </div>

          <span className="text-[10px] font-medium text-stone-400 whitespace-nowrap shrink-0">
            {full ? t('events.full') : `${ev.maxCount - ev.joinedCount} ${t('events.spotsLeft')}`}
          </span>
        </div>

        <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mb-3.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={IOS_SPRING}
            className="h-full bg-pine rounded-full"
          />
        </div>

        <motion.button
          type="button"
          onClick={() => onToggleJoin(ev.id)}
          disabled={full && !ev.joinedByMe}
          whileHover={!(full && !ev.joinedByMe) ? hoverAnim : undefined}
          whileTap={!(full && !ev.joinedByMe) ? TAP_SCALE : undefined}
          transition={IOS_SPRING}
          className={`w-full px-4 py-2.5 rounded-xl text-xs font-semibold ${
            ev.joinedByMe
              ? 'bg-pine-light text-pine border border-pine/30 cursor-pointer'
              : full
                ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                : 'bg-ink hover:bg-pine text-white cursor-pointer'
          }`}
        >
          {ev.joinedByMe ? t('events.joined') : full ? t('events.groupFull') : t('events.join')}
        </motion.button>
      </div>
    </motion.article>
  );
}

interface EventsViewProps {
  events: WalkEvent[];
  lang: Lang;
  onToggleJoin: (id: number) => void;
  onSuggestWalk: () => void;
}

export function EventsView({ events, lang, onToggleJoin, onSuggestWalk }: EventsViewProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState<EventCategoryFilter>('all');

  const userInitials = user
    ? user.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()
    : 'ME';

  const filteredEvents = events.filter((ev) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'womenOnly') return ev.womenOnly;
    return ev.filterGroup === activeCategory;
  });

  return (
    <motion.section
      key="view-events"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={IOS_SPRING}
      className="max-w-7xl mx-auto px-4 sm:px-6 py-6"
    >
      {/* Full-Width Banner aligned with Search Bar & Local Stays */}
      <div className="w-full bg-white border border-stone-200 rounded-2xl p-6 sm:p-7 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-pine">{t('events.kicker')}</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">{t('events.title')}</h2>
          <p className="text-sm text-stone-500 mt-1">{t('events.subtitle')}</p>
        </div>
        <motion.button
          type="button"
          onClick={onSuggestWalk}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="bg-pine hover:bg-pine-hover text-white font-semibold px-5 py-2.5 rounded-xl text-sm shrink-0 cursor-pointer shadow-xs"
        >
          {t('events.button')}
        </motion.button>
      </div>

      {/* Interactive Category Filters with sliding layoutId pill */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-5">
        {EVENT_FILTERS.map((f) => {
          const active = activeCategory === f.id;
          return (
            <motion.button
              key={f.id}
              type="button"
              onClick={() => setActiveCategory(f.id)}
              whileHover={hoverAnim}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                active
                  ? 'text-white border-pine shadow-sm'
                  : 'bg-white border-stone-200 hover:border-stone-300 text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="events-filter-pill"
                  transition={IOS_SPRING}
                  className="absolute inset-0 rounded-lg bg-pine"
                />
              )}
              <span className="relative z-10">{t(f.labelKey)}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Symmetrical 3×2 Events Grid */}
      <motion.div
        layout
        transition={IOS_SPRING}
        className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        <AnimatePresence mode="popLayout">
          {filteredEvents.map((ev, idx) => (
            <EventCard
              key={ev.id}
              ev={ev}
              idx={idx}
              lang={lang}
              canHover={canHover}
              userAvatar={user?.avatar}
              userInitials={userInitials}
              onToggleJoin={onToggleJoin}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </motion.section>
  );
}

/* ================= TRIPS VIEW ================= */

const TRENDING_ROUTES: {
  id: string;
  city: string;
  cityAz: string;
  metaEn: string;
  metaAz: string;
  icon: string;
}[] = [
  {
    id: 'sheki',
    city: 'Sheki',
    cityAz: 'Şəki',
    metaEn: '4.5h bus · Silk Road & Khan’s Palace',
    metaAz: '4.5 saat avtobus · İpək Yolu',
    icon: '🏔️',
  },
  {
    id: 'lankaran',
    city: 'Lankaran',
    cityAz: 'Lənkəran',
    metaEn: '3.5h train · Tea plantations & coast',
    metaAz: '3.5 saat qatar · Çay bağları və sahil',
    icon: '🍵',
  },
  {
    id: 'quba',
    city: 'Quba',
    cityAz: 'Quba',
    metaEn: '2.5h minibus · Caucasus & Khinalug',
    metaAz: '2.5 saat mikroavtobus · Qafqaz və Xınalıq',
    icon: '🌲',
  },
];

const TRIP_LANG_FILTERS = ['EN', 'RU', 'TR'] as const;
const TRIP_MONTH_FILTERS = ['All', 'Dec', 'Jan'] as const;

interface TripsViewProps {
  trips: TripPost[];
  lang: Lang;
  searchQuery: string;
  onClearSearch: () => void;
  sentTipCounts: Record<string, number>;
  onOfferStay: (userName: string) => void;
  onSendTip: (trip: TripPost) => void;
  onPostTrip: () => void;
}

export function TripsView({
  trips,
  lang,
  searchQuery,
  onClearSearch,
  sentTipCounts,
  onOfferStay,
  onSendTip,
  onPostTrip,
}: TripsViewProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<'All' | 'Dec' | 'Jan'>('All');
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);

  const toggleLangFilter = (code: string) => {
    setSelectedLangs((prev) =>
      prev.includes(code) ? prev.filter((l) => l !== code) : [...prev, code]
    );
  };

  const hasActiveFilters =
    verifiedOnly ||
    selectedMonth !== 'All' ||
    selectedLangs.length > 0 ||
    selectedRoute !== null ||
    searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setVerifiedOnly(false);
    setSelectedMonth('All');
    setSelectedLangs([]);
    setSelectedRoute(null);
    onClearSearch();
  };

  const filteredTrips = trips.filter((trip) => {
    if (verifiedOnly && !trip.verified) return false;
    if (selectedMonth !== 'All' && trip.month !== selectedMonth) return false;
    if (selectedLangs.length > 0 && !selectedLangs.some((code) => trip.languages.includes(code))) {
      return false;
    }
    if (selectedRoute) {
      const routeHaystack = `${trip.route} ${trip.lookingFor}`.toLowerCase();
      if (!routeHaystack.includes(selectedRoute.toLowerCase())) return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const text = `${trip.user} ${trip.country} ${trip.route} ${trip.languages.join(' ')} ${trip.dates} ${trip.lookingFor} ${trip.canShare}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  return (
    <motion.section
      key="view-trips"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={IOS_SPRING}
      className="max-w-7xl mx-auto px-4 sm:px-6 py-6"
    >
      {/* Full-width Header Banner aligned with Search Bar & Local Stays */}
      <div className="w-full bg-white border border-stone-200 rounded-2xl p-6 sm:p-7 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-ochre">{t('trips.kicker')}</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-0.5">{t('trips.title')}</h2>
          <p className="text-sm text-stone-500 mt-1">{t('trips.subtitle')}</p>
        </div>
        <motion.button
          type="button"
          onClick={onPostTrip}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="bg-ink hover:bg-stone-800 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shrink-0 cursor-pointer shadow-xs"
        >
          {t('trips.button')}
        </motion.button>
      </div>

      {/* 2-Column Layout: 2/3 Traveler Feed + 1/3 Sticky Filters & Trending Routes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Traveler Feed (2/3 width) */}
        <motion.div layout transition={IOS_SPRING} className="lg:col-span-8 space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredTrips.length === 0 ? (
              <motion.div
                key="trips-empty"
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={IOS_SPRING}
                className="bg-white rounded-2xl p-10 text-center border border-stone-200 shadow-sm"
              >
                <p className="font-serif font-bold text-lg text-ink">{t('trips.noResultsTitle')}</p>
                <p className="text-sm text-stone-500 mt-1">{t('trips.noResultsSub')}</p>
                <motion.button
                  type="button"
                  onClick={resetAllFilters}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className="mt-4 px-4 py-2 bg-pine text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  {t('trips.resetFilters')}
                </motion.button>
              </motion.div>
            ) : (
              filteredTrips.map((trip, idx) => {
                const tipCount = sentTipCounts[trip.id] || 0;
                return (
                  <motion.article
                    key={trip.id}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    whileHover={hoverAnim}
                    transition={{ ...IOS_SPRING, delay: Math.min(idx * 0.04, 0.2) }}
                    className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 hover:border-pine/40 shadow-sm hover:shadow-md flex flex-col sm:flex-row justify-between gap-5"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <img
                        src={trip.avatar}
                        alt={trip.user}
                        className="w-12 h-12 rounded-full object-cover shrink-0 border border-stone-200"
                      />
                      <div className="space-y-2.5 min-w-0 flex-1">
                        {/* Route + Dates + Green Passport Verified Badge */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 bg-pine-light text-pine text-xs font-bold rounded-md">
                            🗺️ {trip.route}
                          </span>
                          <span className="text-xs font-semibold text-stone-500">{trip.dates}</span>
                          {trip.verified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                              <ShieldCheck className="w-3 h-3 shrink-0" />
                              <span>{t('badge.passportVerified')}</span>
                            </span>
                          )}
                        </div>

                        {/* Compact Metadata Tags under Route */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-paper text-stone-600 rounded text-[11px] font-medium border border-stone-200 ios-soft-tag">
                            <Moon className="w-3 h-3 text-ochre shrink-0" />
                            <span>
                              {trip.nights} {t('trips.nights')}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-paper text-stone-600 rounded text-[11px] font-medium border border-stone-200 ios-soft-tag">
                            <User className="w-3 h-3 text-pine shrink-0" />
                            <span>{trip.travelFormat}</span>
                          </span>
                          <span className="px-2 py-0.5 bg-paper text-stone-600 rounded text-[11px] font-medium border border-stone-200 ios-soft-tag">
                            {t('trips.speaks')} {trip.languages.join(', ')}
                          </span>
                        </div>

                        {/* Traveler Name & Travel History */}
                        <div>
                          <h3 className="font-bold text-ink text-sm">{trip.user}</h3>
                          <p className="text-xs text-stone-400">{trip.stats}</p>
                        </div>

                        <p className="text-sm text-stone-700 leading-relaxed">
                          <strong className="text-ink">{t('trips.lookingFor')}</strong> {trip.lookingFor}
                        </p>
                        <p className="text-xs text-stone-600 bg-paper px-3 py-2 rounded-xl border border-stone-200 leading-relaxed">
                          <strong className="text-pine">{t('trips.canShare')}</strong> {trip.canShare}
                        </p>
                      </div>
                    </div>

                    {/* Right Action Column: Offer a stay + Send tip */}
                    <div className="shrink-0 flex sm:flex-col justify-end gap-2 sm:min-w-[132px]">
                      <motion.button
                        type="button"
                        onClick={() => onOfferStay(trip.user.split(' (')[0])}
                        whileHover={hoverAnim}
                        whileTap={TAP_SCALE}
                        transition={IOS_SPRING}
                        className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-pine hover:bg-pine-hover text-white text-xs font-semibold whitespace-nowrap cursor-pointer shadow-xs"
                      >
                        {t('trips.offerStay')}
                      </motion.button>
                      <motion.button
                        type="button"
                        onClick={() => onSendTip(trip)}
                        whileHover={hoverAnim}
                        whileTap={TAP_SCALE}
                        transition={IOS_SPRING}
                        className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white hover:bg-pine-light text-ink hover:text-pine border border-stone-200 hover:border-pine/30 text-xs font-semibold whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('trips.sendTip')}</span>
                        {tipCount > 0 && (
                          <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-pine text-white text-[10px] font-bold">
                            {tipCount}
                          </span>
                        )}
                      </motion.button>
                    </div>
                  </motion.article>
                );
              })
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right: Sticky Sidebar (1/3 width) — Filters + Trending Routes from Baku */}
        <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-5">
          {/* Filters Panel */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-serif font-bold text-base text-ink flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-pine" />
                <span>{t('trips.filtersTitle')}</span>
              </h3>
              {hasActiveFilters && (
                <motion.button
                  type="button"
                  onClick={resetAllFilters}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className="text-[11px] font-semibold text-ochre hover:text-ink cursor-pointer"
                >
                  {t('trips.resetFilters')}
                </motion.button>
              )}
            </div>

            {/* Verified Passport Only iOS Toggle */}
            <motion.button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-paper border border-stone-200 cursor-pointer text-left"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-ink">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{t('trips.verifiedOnly')}</span>
              </span>
              <span
                className={`w-10 h-6 rounded-full p-0.5 flex items-center shrink-0 ${
                  verifiedOnly ? 'bg-pine justify-end' : 'bg-stone-300 justify-start'
                }`}
              >
                <motion.span
                  layout
                  transition={IOS_SPRING}
                  className="w-5 h-5 rounded-full bg-white shadow-sm block"
                />
              </span>
            </motion.button>

            {/* Month Segmented Control with sliding layoutId */}
            <div className="mt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                {t('trips.monthLabel')}
              </p>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-paper border border-stone-200">
                {TRIP_MONTH_FILTERS.map((m) => {
                  const active = selectedMonth === m;
                  return (
                    <motion.button
                      key={m}
                      type="button"
                      onClick={() => setSelectedMonth(m)}
                      whileTap={TAP_SCALE}
                      transition={IOS_SPRING}
                      className={`relative py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        active ? 'text-white' : 'text-stone-600 hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="trips-month-pill"
                          transition={IOS_SPRING}
                          className="absolute inset-0 rounded-lg bg-pine shadow-xs"
                        />
                      )}
                      <span className="relative z-10">
                        {m === 'All' ? t('trips.monthAll') : m}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Languages Filter Pills */}
            <div className="mt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                {t('trips.languagesLabel')}
              </p>
              <div className="flex flex-wrap gap-2">
                {TRIP_LANG_FILTERS.map((code) => {
                  const active = selectedLangs.includes(code);
                  return (
                    <motion.button
                      key={code}
                      type="button"
                      onClick={() => toggleLangFilter(code)}
                      whileHover={hoverAnim}
                      whileTap={TAP_SCALE}
                      transition={IOS_SPRING}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        active
                          ? 'bg-pine text-white border-pine shadow-xs'
                          : 'bg-paper text-ink border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      {code}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Trending Routes from Baku Interactive Widget */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="font-serif font-bold text-base text-ink flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-ochre" />
                <span>{t('trips.trendingTitle')}</span>
              </h3>
              {selectedRoute && (
                <motion.button
                  type="button"
                  onClick={() => setSelectedRoute(null)}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className="text-[11px] font-semibold text-ochre hover:text-ink cursor-pointer"
                >
                  {t('trips.clearRoute')}
                </motion.button>
              )}
            </div>
            <p className="text-xs text-stone-500 mb-3.5">{t('trips.trendingSubtitle')}</p>

            <div className="space-y-2">
              {TRENDING_ROUTES.map((item) => {
                const isSelected = selectedRoute === item.id;
                const count = trips.filter((tr) =>
                  `${tr.route} ${tr.lookingFor}`.toLowerCase().includes(item.id)
                ).length;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedRoute((prev) => (prev === item.id ? null : item.id))}
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left cursor-pointer ${
                      isSelected
                        ? 'bg-pine-light border-pine text-pine shadow-xs'
                        : 'bg-paper border-stone-200 hover:border-pine/40 text-ink'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">
                          Baku ➔ {lang === 'az' ? item.cityAz : item.city}
                        </p>
                        <p className="text-[11px] text-stone-500 truncate">
                          {lang === 'az' ? item.metaAz : item.metaEn}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-pine text-white'
                          : 'bg-white border border-stone-200 text-stone-600'
                      }`}
                    >
                      {count} {count === 1 ? t('trips.travelerSingular') : t('trips.travelerPlural')}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </motion.section>
  );
}
