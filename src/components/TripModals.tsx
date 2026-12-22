import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Send, ShieldCheck, X } from 'lucide-react';
import type { AuthUser } from '../context/AuthContext';
import type { TripPost } from '../data/hostlyData';
import { translate, type Lang } from '../data/i18n';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover } from '../motion';
import { ModalShell } from './Modals';

export interface TipMessage {
  id: number;
  text: string;
  time: string;
}

/* ================= SEND TIP MINI-CHAT MODAL ================= */

interface SendTipModalProps {
  trip: TripPost | null;
  messages: TipMessage[];
  lang: Lang;
  onClose: () => void;
  onSendTip: (tripId: string, text: string) => void;
}

const QUICK_TIPS: Record<Lang, string[]> = {
  en: [
    '🚌 Buses to Sheki leave hourly from Baku International Bus Terminal (Avtovağzal metro).',
    '💳 Pick up a BakuKart at the airport or any metro station — 0.50 AZN per metro ride!',
    '🍵 For authentic çay, try the quiet tea garden behind Maiden Tower (3–4 AZN).',
  ],
  az: [
    '🚌 Şəkiyə avtobuslar Bakı Beynəlxalq Avtovağzalından (Avtovağzal metrosu) hər saat çıxır.',
    '💳 Hava limanında və ya metroda BakuKart alın — metro gedişi cəmi 0.50 AZN-dir!',
    '🍵 Əsl çay üçün Qız Qalasının arxasındakı sakit çay bağını tövsiyə edirəm (3–4 AZN).',
  ],
};

export function SendTipModal({ trip, messages, lang, onClose, onSendTip }: SendTipModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);
  const [draft, setDraft] = useState('');

  const shortName = trip ? trip.user.split(' (')[0] : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trip || !draft.trim()) return;
    onSendTip(trip.id, draft.trim());
    setDraft('');
  };

  return (
    <ModalShell isOpen={Boolean(trip)} onClose={onClose} maxWidthClass="max-w-md" zIndexClass="z-[72]">
      {trip && (
        <div className="flex flex-col max-h-[82vh]">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-stone-200">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={trip.avatar}
                alt={trip.user}
                className="w-10 h-10 rounded-full object-cover border border-stone-200 shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-pine block">
                  {t('tipModal.kicker')}
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-serif font-bold text-base text-ink truncate">
                    {t('tipModal.title')} {shortName}
                  </h3>
                  {trip.verified && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold shrink-0">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      <span>{t('badge.passportVerified')}</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-stone-500 truncate mt-0.5">🗺️ {trip.route}</p>
              </div>
            </div>
            <motion.button
              type="button"
              onClick={onClose}
              whileHover={hoverAnim}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Mini-chat thread */}
          <div className="py-3.5 space-y-2.5 overflow-y-auto flex-1 min-h-[150px] max-h-[260px]">
            <div className="flex items-start gap-2">
              <img
                src={trip.avatar}
                alt={shortName}
                className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
              />
              <div className="bg-paper border border-stone-200 rounded-2xl rounded-tl-sm px-3.5 py-2.5 max-w-[85%]">
                <p className="text-xs text-stone-700 leading-relaxed">{trip.lookingFor}</p>
                <span className="text-[10px] text-stone-400 mt-1 block">{trip.dates}</span>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={IOS_SPRING}
                  className="flex justify-end"
                >
                  <div className="bg-pine text-white rounded-2xl rounded-tr-sm px-3.5 py-2.5 max-w-[85%] shadow-xs">
                    <p className="text-xs leading-relaxed">{m.text}</p>
                    <span className="text-[9px] text-white/70 mt-1 block text-right">{m.time} · ✓</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Quick tip chips */}
          <div className="pt-2.5 border-t border-stone-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
              {t('tipModal.quickLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {QUICK_TIPS[lang].map((tipText, i) => (
                <motion.button
                  key={i}
                  type="button"
                  onClick={() => setDraft(tipText)}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className="text-left px-2.5 py-1 rounded-lg bg-paper hover:bg-pine-light border border-stone-200 hover:border-pine/30 text-[11px] text-stone-600 hover:text-pine cursor-pointer truncate max-w-full"
                >
                  {tipText.slice(0, 44)}…
                </motion.button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <textarea
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder={t('tipModal.placeholder')}
                className="flex-1 bg-paper border border-stone-200 rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-pine resize-none"
              />
              <motion.button
                type="submit"
                disabled={!draft.trim()}
                whileHover={draft.trim() ? hoverAnim : undefined}
                whileTap={draft.trim() ? TAP_SCALE : undefined}
                transition={IOS_SPRING}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
                  draft.trim()
                    ? 'bg-pine hover:bg-pine-hover text-white cursor-pointer shadow-xs'
                    : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t('tipModal.sendBtn')}</span>
              </motion.button>
            </form>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

/* ================= POST A TRIP MODAL ================= */

interface PostTripModalProps {
  isOpen: boolean;
  user: AuthUser | null;
  lang: Lang;
  onClose: () => void;
  onCreateTrip: (trip: TripPost) => void;
}

const LANGUAGE_CHOICES = ['EN', 'RU', 'TR', 'AZ', 'DE', 'FR'];
const FORMAT_CHOICES = ['Solo traveler', 'Couple', 'Two friends'];

export function PostTripModal({ isOpen, user, lang, onClose, onCreateTrip }: PostTripModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const [nameCity, setNameCity] = useState(user ? `${user.fullName.split(' ')[0]} (traveler)` : '');
  const [route, setRoute] = useState('');
  const [month, setMonth] = useState<'Dec' | 'Jan'>('Jan');
  const [dates, setDates] = useState('Jan 15–19');
  const [nights, setNights] = useState(4);
  const [travelFormat, setTravelFormat] = useState(FORMAT_CHOICES[0]);
  const [languages, setLanguages] = useState<string[]>(['EN']);
  const [lookingFor, setLookingFor] = useState('');
  const [canShare, setCanShare] = useState('');
  const [errors, setErrors] = useState<{ route?: string; lookingFor?: string }>({});

  const toggleLanguage = (code: string) => {
    setLanguages((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((l) => l !== code)
          : prev
        : [...prev, code]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: { route?: string; lookingFor?: string } = {};
    if (route.trim().length < 3) nextErr.route = t('postTrip.errRoute');
    if (lookingFor.trim().length < 5) nextErr.lookingFor = t('postTrip.errLooking');
    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    const displayUser =
      nameCity.trim() ||
      (user ? `${user.fullName} (verified member)` : 'Traveler (visiting Baku)');

    const newTrip: TripPost = {
      id: `trip-custom-${Date.now()}`,
      user: displayUser,
      country: displayUser,
      avatar: user?.avatar || 'https://i.pravatar.cc/150?img=47',
      stats: 'Verified Hostly traveler • New trip post',
      verified: true,
      route: route.trim(),
      dates: dates.trim() || `${month} 15–19`,
      month,
      nights,
      travelFormat,
      languages,
      lookingFor: lookingFor.trim(),
      canShare:
        canShare.trim() ||
        'Travel stories, homemade cooking, and good conversation over çay.',
    };

    onCreateTrip(newTrip);
    setRoute('');
    setLookingFor('');
    setCanShare('');
    setErrors({});
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-lg" zIndexClass="z-[72]">
      <div className="overflow-y-auto max-h-[82vh] pr-0.5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-ochre">
              {t('postTrip.kicker')}
            </span>
            <h3 className="font-serif text-xl font-bold text-ink mt-0.5">{t('postTrip.title')}</h3>
            <p className="text-xs text-stone-500 mt-1">{t('postTrip.subtitle')}</p>
          </div>
          <motion.button
            type="button"
            onClick={onClose}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-ink block mb-1">
                {t('postTrip.fieldName')}
              </label>
              <input
                type="text"
                value={nameCity}
                onChange={(e) => setNameCity(e.target.value)}
                placeholder={t('postTrip.fieldNamePh')}
                className="w-full bg-paper border border-stone-200 rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-pine"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-1">
                {t('postTrip.fieldRoute')} *
              </label>
              <input
                type="text"
                value={route}
                onChange={(e) => {
                  setRoute(e.target.value);
                  if (errors.route) setErrors((prev) => ({ ...prev, route: undefined }));
                }}
                placeholder={t('postTrip.fieldRoutePh')}
                className={`w-full bg-paper border rounded-xl px-3 py-2 text-xs text-ink focus:outline-none ${
                  errors.route ? 'border-danger' : 'border-stone-200 focus:border-pine'
                }`}
              />
              {errors.route && (
                <p className="mt-1 text-[11px] text-danger flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.route}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-ink block mb-1">
                {t('postTrip.fieldMonth')}
              </label>
              <div className="grid grid-cols-2 gap-1 bg-paper border border-stone-200 rounded-xl p-1">
                {(['Dec', 'Jan'] as const).map((m) => (
                  <motion.button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMonth(m);
                      setDates(m === 'Dec' ? 'Dec 26–30' : 'Jan 15–19');
                    }}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className={`py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      month === m ? 'bg-pine text-white shadow-xs' : 'text-stone-500'
                    }`}
                  >
                    {m}
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-1">
                {t('postTrip.fieldDates')}
              </label>
              <input
                type="text"
                value={dates}
                onChange={(e) => setDates(e.target.value)}
                placeholder={t('postTrip.fieldDatesPh')}
                className="w-full bg-paper border border-stone-200 rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-pine"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-1">
                {t('postTrip.fieldNights')}
              </label>
              <select
                value={nights}
                onChange={(e) => setNights(Number(e.target.value))}
                className="w-full bg-paper border border-stone-200 rounded-xl px-2.5 py-2 text-xs text-ink focus:outline-none focus:border-pine"
              >
                {[2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>
                    {n} {t('trips.nights')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-ink block mb-1">
                {t('postTrip.fieldFormat')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FORMAT_CHOICES.map((fmt) => (
                  <motion.button
                    key={fmt}
                    type="button"
                    onClick={() => setTravelFormat(fmt)}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      travelFormat === fmt
                        ? 'bg-pine text-white border-pine'
                        : 'bg-paper text-stone-600 border-stone-200'
                    }`}
                  >
                    {fmt}
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-1">
                {t('postTrip.fieldLanguages')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGE_CHOICES.map((code) => {
                  const active = languages.includes(code);
                  return (
                    <motion.button
                      key={code}
                      type="button"
                      onClick={() => toggleLanguage(code)}
                      whileTap={TAP_SCALE}
                      transition={IOS_SPRING}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        active
                          ? 'bg-pine text-white border-pine'
                          : 'bg-paper text-stone-600 border-stone-200'
                      }`}
                    >
                      {code}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink block mb-1">
              {t('postTrip.fieldLooking')} *
            </label>
            <textarea
              rows={2}
              value={lookingFor}
              onChange={(e) => {
                setLookingFor(e.target.value);
                if (errors.lookingFor) setErrors((prev) => ({ ...prev, lookingFor: undefined }));
              }}
              placeholder={t('postTrip.fieldLookingPh')}
              className={`w-full bg-paper border rounded-xl px-3 py-2 text-xs text-ink focus:outline-none resize-none ${
                errors.lookingFor ? 'border-danger' : 'border-stone-200 focus:border-pine'
              }`}
            />
            {errors.lookingFor && (
              <p className="mt-1 text-[11px] text-danger flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.lookingFor}</span>
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-ink block mb-1">
              {t('postTrip.fieldShare')}
            </label>
            <input
              type="text"
              value={canShare}
              onChange={(e) => setCanShare(e.target.value)}
              placeholder={t('postTrip.fieldSharePh')}
              className="w-full bg-paper border border-stone-200 rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-pine"
            />
          </div>

          <motion.button
            type="submit"
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="w-full py-2.5 rounded-xl bg-pine hover:bg-pine-hover text-white text-sm font-semibold shadow-sm cursor-pointer"
          >
            {t('postTrip.submitBtn')}
          </motion.button>
        </form>
      </div>
    </ModalShell>
  );
}
