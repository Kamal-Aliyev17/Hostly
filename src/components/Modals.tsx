import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Host } from '../data/hostlyData';
import { getHostField, getVerification, translate, type Lang } from '../data/i18n';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover, useIsMobile } from '../motion';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  maxWidthClass?: string;
  zIndexClass?: string;
  noPadding?: boolean;
  children: ReactNode;
}

export function ModalShell({
  isOpen,
  onClose,
  maxWidthClass = 'max-w-lg',
  zIndexClass = 'z-[70]',
  noPadding = false,
  children,
}: ModalShellProps) {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={IOS_SPRING}
          onClick={onClose}
          className={`fixed inset-0 ${zIndexClass} bg-black/50 backdrop-blur-xl flex ${
            isMobile ? 'items-end justify-center p-0' : 'items-center justify-center p-4 sm:p-6'
          } overflow-y-auto`}
        >
          <motion.div
            key="modal-panel"
            initial={
              isMobile
                ? { y: '100%', opacity: 0.7 }
                : { opacity: 0, scale: 0.95, y: 12 }
            }
            animate={
              isMobile
                ? { y: 0, opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              isMobile
                ? { y: '100%', opacity: 0.6 }
                : { opacity: 0, scale: 0.95, y: 12 }
            }
            transition={IOS_SPRING}
            onClick={(e) => e.stopPropagation()}
            className={`bg-white/95 backdrop-blur-xl w-full ${maxWidthClass} ${
              isMobile
                ? 'rounded-t-3xl rounded-b-none max-h-[92vh]'
                : 'rounded-2xl my-auto max-h-[92vh]'
            } shadow-2xl relative border border-stone-200 overflow-hidden flex flex-col ${
              noPadding ? '' : 'p-6'
            }`}
          >
            {isMobile && (
              <div className="w-full flex justify-center pt-2.5 pb-1 shrink-0">
                <span className="w-10 h-1 rounded-full bg-stone-300" />
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ================= PROFILE MODAL ================= */

interface ProfileModalProps {
  host: Host | null;
  lang: Lang;
  onClose: () => void;
  onOpenRequest: () => void;
  onOpenSafety: () => void;
  onToast: (msg: string) => void;
}

export function ProfileModal({
  host,
  lang,
  onClose,
  onOpenRequest,
  onOpenSafety,
  onToast,
}: ProfileModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  return (
    <ModalShell isOpen={Boolean(host)} onClose={onClose} maxWidthClass="max-w-3xl" zIndexClass="z-40" noPadding>
      {host && (() => {
        const title = getHostField(lang, host, 'title');
        const district = getHostField(lang, host, 'district');
        const roomType = getHostField(lang, host, 'roomType');
        const maxGuests = getHostField(lang, host, 'maxGuests');
        const amenities = getHostField(lang, host, 'amenities');
        const homeRules = getHostField(lang, host, 'homeRules');
        const aboutHost = getHostField(lang, host, 'aboutHost');
        const localTips = getHostField(lang, host, 'localTips');
        const reviews = getHostField(lang, host, 'reviews');

        return (
          <div className="relative overflow-y-auto">
            <motion.button
              type="button"
              onClick={onClose}
              whileHover={hoverAnim}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 bg-white/95 hover:bg-stone-100 rounded-full flex items-center justify-center text-stone-600 shadow border border-stone-200 cursor-pointer"
              aria-label="Close"
            >
              ✕
            </motion.button>

            <div className="relative h-56 sm:h-64 bg-stone-200">
              <img src={host.roomPhoto} alt={title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-1 bg-pine rounded-md text-xs font-semibold">
                    {roomType} • {maxGuests}
                  </span>
                  <span className="px-2.5 py-1 bg-white/95 text-pine rounded-md text-xs font-semibold">
                    ✦ {t('card.stayFormat')}
                  </span>
                  {host.womenHosted && (
                    <span className="px-2.5 py-1 bg-white/90 text-pine rounded-md text-xs font-semibold">
                      {t('card.womenHosted')}
                    </span>
                  )}
                </div>
                <h2 className="font-serif text-2xl font-bold mt-2">{title}</h2>
                <p className="text-xs text-white/85 mt-0.5">
                  📍 {district}, {lang === 'az' ? 'Bakı' : 'Baku'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-4 bg-paper p-5 border-b md:border-b-0 md:border-r border-stone-200 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <img
                      src={host.avatar}
                      alt={host.hostName}
                      className="w-12 h-12 rounded-full object-cover border border-stone-300"
                    />
                    <div>
                      <h3 className="font-bold text-ink text-sm">
                        {t('profile.hostPrefix')} {host.hostName}
                      </h3>
                      <p className="text-xs text-pine font-semibold">
                        {host.verified ? t('profile.verified') : t('profile.activeMember')}
                      </p>
                      {host.verified && (
                        <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                          <span>✓</span>
                          <span>{t('badge.passportVerified')}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {host.verification.map((v) => (
                      <span
                        key={v}
                        className="px-2 py-0.5 bg-white border border-stone-200 rounded text-[10px] font-semibold text-stone-600"
                      >
                        ✓ {getVerification(lang, v)}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-stone-200">
                      <span className="text-stone-500">{t('profile.guestsHosted')}</span>
                      <span className="font-bold text-ink">{host.guestsHosted}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-stone-200">
                      <span className="text-stone-500">{t('profile.countriesVisited')}</span>
                      <span className="font-bold text-ink">{host.countriesVisited}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-stone-200">
                      <span className="text-stone-500">{t('profile.languages')}</span>
                      <span className="font-semibold text-ink">{host.languages.join(', ')}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-stone-200">
                      <span className="text-stone-500">{t('profile.responseRate')}</span>
                      <span className="font-semibold text-pine">{host.responseRate}%</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-stone-500">{t('profile.responseTime')}</span>
                      <span className="font-semibold text-pine">{host.responseTime}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-1.5 text-center">
                    <div className="bg-white border border-stone-200 rounded-lg p-2">
                      <p className="font-bold text-ink text-sm">{host.safetyScore.toFixed(1)}</p>
                      <p className="text-[9px] text-stone-400 uppercase tracking-wide">{t('profile.safety')}</p>
                    </div>
                    <div className="bg-white border border-stone-200 rounded-lg p-2">
                      <p className="font-bold text-ink text-sm">{host.cleanlinessScore.toFixed(1)}</p>
                      <p className="text-[9px] text-stone-400 uppercase tracking-wide">{t('profile.clean')}</p>
                    </div>
                    <div className="bg-white border border-stone-200 rounded-lg p-2">
                      <p className="font-bold text-ink text-sm">{host.communicationScore.toFixed(1)}</p>
                      <p className="text-[9px] text-stone-400 uppercase tracking-wide">{t('profile.comms')}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <motion.button
                    type="button"
                    onClick={onOpenRequest}
                    disabled={!host.accepting}
                    whileHover={host.accepting ? hoverAnim : undefined}
                    whileTap={host.accepting ? TAP_SCALE : undefined}
                    transition={IOS_SPRING}
                    className={`w-full py-2.5 rounded-xl font-semibold text-xs ${
                      host.accepting
                        ? 'bg-pine hover:bg-pine-hover text-white cursor-pointer'
                        : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    }`}
                  >
                    {host.accepting ? t('profile.requestStay') : t('profile.unavailable')}
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => onToast(`Message thread with ${host.hostName} opened`)}
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className="w-full py-2 rounded-xl font-medium text-xs border border-stone-300 bg-white hover:bg-stone-50 text-ink cursor-pointer"
                  >
                    {t('profile.askHome')}
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={onOpenSafety}
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className="w-full py-2 rounded-xl font-medium text-[11px] text-danger hover:bg-danger/5 cursor-pointer"
                  >
                    {t('profile.safetyInfo')}
                  </motion.button>
                </div>
              </div>

              <div className="md:col-span-8 p-6 max-h-[60vh] overflow-y-auto space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                    {t('profile.amenities')}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {amenities.map((a) => (
                      <div key={a} className="px-3 py-2 bg-paper rounded-lg text-xs font-medium text-ink border border-stone-200">
                        ✓ {a}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                    {t('profile.houseRules')}
                  </h4>
                  <p className="text-sm text-stone-700 bg-ochre-light/60 border border-ochre/20 p-3.5 rounded-xl">
                    {homeRules}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                    {t('profile.aboutHost')}
                  </h4>
                  <p className="text-sm text-stone-700 leading-relaxed">{aboutHost}</p>
                </div>

                <div className="bg-pine-light border border-pine/20 rounded-xl p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-pine mb-1">
                    {t('profile.localTips')} {host.hostName}
                  </h4>
                  <p className="text-sm text-ink">{localTips}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                    {t('profile.reviews')} (★ {host.rating})
                  </h4>
                  <div className="space-y-3">
                    {reviews.map((r, i) => (
                      <div key={i} className="p-3.5 rounded-xl border border-stone-200 bg-paper/60">
                        <div className="flex justify-between text-xs mb-1">
                          <strong className="text-ink">{r.author}</strong>
                          <span className="text-stone-400">{r.date}</span>
                        </div>
                        <p className="text-sm text-stone-600">{r.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </ModalShell>
  );
}

/* ================= REQUEST MODAL ================= */

interface RequestModalProps {
  isOpen: boolean;
  host: Host | null;
  lang: Lang;
  onClose: () => void;
  onSubmitted: (msg: string) => void;
}

export function RequestModal({ isOpen, host, lang, onClose, onSubmitted }: RequestModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const [step, setStep] = useState(1);
  const [checkIn, setCheckIn] = useState('2026-12-24');
  const [checkOut, setCheckOut] = useState('2026-12-27');
  const [guests, setGuests] = useState('1 guest');
  const [message, setMessage] = useState('');
  const [shareNote, setShareNote] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  useEffect(() => {
    if (isOpen) setStep(1);
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hostName = host?.hostName || 'your host';
    const responseTime = host?.responseTime || '2 hrs';
    setMessage('');
    setShareNote('');
    setEmergencyContact('');
    onSubmitted(`Stay request sent to ${hostName}. You'll hear back in about ${responseTime}.`);
  };

  return (
    <ModalShell isOpen={isOpen && Boolean(host)} onClose={onClose} maxWidthClass="max-w-lg" zIndexClass="z-50">
      <div className="overflow-y-auto">
        <motion.button
          type="button"
          onClick={onClose}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="absolute top-5 right-5 text-stone-400 hover:text-ink text-lg cursor-pointer"
          aria-label="Close"
        >
          ✕
        </motion.button>

        <div className="flex items-center gap-2 mb-4 pr-6">
          {[1, 2, 3].map((s, idx) => (
            <div key={s} className={`flex items-center ${idx < 2 ? 'flex-1 gap-2' : ''}`}>
              <motion.div
                animate={{
                  scale: step === s ? 1.12 : 1,
                }}
                transition={IOS_SPRING}
                className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                  s <= step ? 'bg-pine text-white' : 'bg-stone-200 text-stone-500'
                }`}
              >
                {s}
              </motion.div>
              {idx < 2 && (
                <div className="h-0.5 flex-1 bg-stone-200 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ width: s < step ? '100%' : '0%' }}
                    transition={IOS_SPRING}
                    className="h-full bg-pine"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-pine">Hospitality request</span>
        <h3 className="font-serif text-xl font-bold text-ink mt-1">
          {host ? getHostField(lang, host, 'title') : ''}
        </h3>
        <p className="text-xs text-stone-500 mt-0.5">
          Host: <strong className="text-ink">{host?.hostName}</strong>
        </p>

        <form onSubmit={handleSubmit} className="mt-4">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="req-step-1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={IOS_SPRING}
                className="space-y-4"
              >
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Check-in</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      required
                      className="w-full border border-stone-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-pine"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Check-out</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      required
                      className="w-full border border-stone-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-pine"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Guests</label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="w-full border border-stone-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:border-pine bg-white"
                    >
                      <option>1 guest</option>
                      <option>2 guests</option>
                    </select>
                  </div>
                </div>
                <motion.button
                  type="button"
                  onClick={() => setStep(2)}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className="w-full bg-pine hover:bg-pine-hover text-white font-semibold py-3 rounded-xl cursor-pointer"
                >
                  Continue
                </motion.button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="req-step-2"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={IOS_SPRING}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Personal message to host</label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Salam! I'm arriving by train from Tbilisi and would love to hear your favorite çayxana…"
                    className="w-full border border-stone-200 rounded-lg p-3 text-sm focus:outline-none focus:border-pine"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    What can you share? <span className="font-normal text-stone-400">(optional, but hosts notice)</span>
                  </label>
                  <input
                    type="text"
                    value={shareNote}
                    onChange={(e) => setShareNote(e.target.value)}
                    placeholder="e.g. coffee from home, help with English practice, a postcard"
                    className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pine"
                  />
                </div>
                <div className="flex gap-2">
                  <motion.button
                    type="button"
                    onClick={() => setStep(1)}
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className="flex-1 border border-stone-300 bg-white hover:bg-stone-50 text-ink font-semibold py-3 rounded-xl text-sm cursor-pointer"
                  >
                    Back
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => setStep(3)}
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className="flex-1 bg-pine hover:bg-pine-hover text-white font-semibold py-3 rounded-xl text-sm cursor-pointer"
                  >
                    Continue
                  </motion.button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="req-step-3"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={IOS_SPRING}
                className="space-y-4"
              >
                <div className="bg-ochre-light border border-ochre/20 rounded-xl p-3.5 text-xs text-ink">
                  <p className="font-bold text-ochre mb-1.5">Before you send — the short etiquette check</p>
                  <label className="flex items-start gap-2 mb-2">
                    <input type="checkbox" required className="mt-0.5 accent-pine" />
                    <span>I'll take my shoes off at the door and accept the çay.</span>
                  </label>
                  <label className="flex items-start gap-2 mb-2">
                    <input type="checkbox" required className="mt-0.5 accent-pine" />
                    <span>I'll share my host's address with a friend before I arrive.</span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" required className="mt-0.5 accent-pine" />
                    <span>I understand this is a cultural exchange, not a hotel.</span>
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Emergency contact (name + phone)
                  </label>
                  <input
                    type="text"
                    required
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="e.g. Maria, +1 202 555 0142"
                    className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pine"
                  />
                </div>
                <div className="flex gap-2">
                  <motion.button
                    type="button"
                    onClick={() => setStep(2)}
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className="flex-1 border border-stone-300 bg-white hover:bg-stone-50 text-ink font-semibold py-3 rounded-xl text-sm cursor-pointer"
                  >
                    Back
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className="flex-1 bg-pine hover:bg-pine-hover text-white font-semibold py-3 rounded-xl text-sm cursor-pointer"
                  >
                    Send request
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </ModalShell>
  );
}

/* ================= SAFETY MODAL ================= */

interface SafetyModalProps {
  isOpen: boolean;
  lang: Lang;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function SafetyModal({ isOpen, lang, onClose, onToast }: SafetyModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const [reportOpen, setReportOpen] = useState(false);
  const [category, setCategory] = useState('Host safety concern');
  const [reportText, setReportText] = useState('');
  const [contact, setContact] = useState('');

  const handleArrived = () => {
    onToast(
      lang === 'az'
        ? 'Yoxlama xatırlatması təcili əlaqə nömrənizə göndərildi'
        : 'Check-in reminder sent to your emergency contact'
    );
  };

  const handleSubmitReport = () => {
    if (reportText.trim().length < 8) {
      onToast(
        lang === 'az'
          ? 'Göndərməzdən əvvəl problemi təsvir edin (ən azı bir neçə söz).'
          : 'Please describe the issue (at least a few words) before submitting.'
      );
      return;
    }
    const refId = 'WH-' + Math.floor(1000 + Math.random() * 9000);
    setReportText('');
    setContact('');
    setReportOpen(false);
    onToast(
      lang === 'az'
        ? `Hesabat ${refId} 24/7 Təhlükəsizlik Masasına (DİN Turizm Polisi əlaqələndirməsi) göndərildi. 1 saat ərzində cavab veririk.`
        : `Report ${refId} sent to the 24/7 Safety Desk (MIA Tourism Police liaison). We respond within 1 hour.`
    );
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-lg" zIndexClass="z-[80]">
      <div className="overflow-y-auto pr-0.5">
        <motion.button
          type="button"
          onClick={onClose}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="absolute top-4 right-4 text-stone-400 hover:text-ink text-lg cursor-pointer"
          aria-label="Close"
        >
          ✕
        </motion.button>
        <span className="text-xs font-bold uppercase tracking-wider text-danger">{t('safety.kicker')}</span>
        <h3 className="font-serif text-xl font-bold text-ink mt-1">{t('safety.title')}</h3>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { num: '112', label: t('safety.em112') },
            { num: '102', label: t('safety.em102') },
            { num: '103', label: t('safety.em103') },
          ].map((item) => (
            <motion.a
              key={item.num}
              href={`tel:${item.num}`}
              whileHover={hoverAnim}
              whileTap={TAP_SCALE}
              transition={IOS_SPRING}
              className="bg-danger/10 border border-danger/20 rounded-xl p-3 text-center hover:bg-danger/15"
            >
              <p className="text-2xl font-serif font-bold text-danger">{item.num}</p>
              <p className="text-[11px] text-stone-600 font-semibold">{item.label}</p>
            </motion.a>
          ))}
        </div>

        <div className="mt-3 bg-paper border border-stone-200 rounded-xl p-3.5 text-xs">
          <p className="font-bold text-ink">{t('safety.linesTitle')}</p>
          <p className="text-stone-600 mt-1">
            <strong>
              {lang === 'az' ? 'Daxili İşlər Nazirliyi (Turizm Polisi):' : 'Ministry of Internal Affairs (Tourism Police):'}
            </strong>{' '}
            102
          </p>
          <p className="text-stone-600">
            <strong>
              {lang === 'az' ? 'Dövlət Turizm Agentliyinin qaynar xətti:' : 'State Tourism Agency hotline:'}
            </strong>{' '}
            *7770 ({lang === 'az' ? 'yerli' : 'local'}) · +994 12 310-77-70
          </p>
          <p className="text-stone-500 mt-1">{t('safety.intl')}</p>
        </div>

        <div className="mt-3 bg-ochre-light border border-ochre/20 rounded-xl p-3.5 text-xs text-ink">
          <p className="font-bold text-ochre mb-1">{t('safety.protocolTitle')}</p>
          <p>{t('safety.protocolText')}</p>
        </div>

        <motion.button
          type="button"
          onClick={handleArrived}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="mt-4 w-full bg-pine hover:bg-pine-hover text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
        >
          {t('safety.arrivedBtn')}
        </motion.button>

        <motion.button
          type="button"
          onClick={() => setReportOpen((v) => !v)}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="mt-2 w-full border border-stone-300 bg-white hover:bg-stone-50 text-ink font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
        >
          {t('safety.reportBtn')}
        </motion.button>

        <AnimatePresence>
          {reportOpen && (
            <motion.div
              key="report-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={IOS_SPRING}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-stone-200 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">{t('safety.reportWhat')}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-stone-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-none focus:border-pine"
                  >
                    <option value="Host safety concern">{t('safety.reportCat1')}</option>
                    <option value="Address or identity mismatch">{t('safety.reportCat2')}</option>
                    <option value="Harassment or inappropriate behavior">{t('safety.reportCat3')}</option>
                    <option value="Fraud or payment request">{t('safety.reportCat4')}</option>
                    <option value="Other">{t('safety.reportCat5')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    {t('safety.reportDescLabel')}
                  </label>
                  <textarea
                    rows={3}
                    value={reportText}
                    onChange={(e) => setReportText(e.target.value)}
                    placeholder={t('safety.reportDescPlaceholder')}
                    className="w-full border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-pine"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    {t('safety.reportContactLabel')}
                  </label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t('safety.reportContactPlaceholder')}
                    className="w-full border border-stone-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-pine"
                  />
                </div>
                <motion.button
                  type="button"
                  onClick={handleSubmitReport}
                  whileHover={hoverAnim}
                  whileTap={TAP_SCALE}
                  transition={IOS_SPRING}
                  className="w-full bg-danger hover:bg-danger/90 text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
                >
                  {t('safety.reportSubmit')}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ModalShell>
  );
}

/* ================= TOOLKIT MODAL ================= */

interface ToolkitModalProps {
  isOpen: boolean;
  lang: Lang;
  onClose: () => void;
}

export function ToolkitModal({ isOpen, lang, onClose }: ToolkitModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-2xl" zIndexClass="z-[70]" noPadding>
      <motion.button
        type="button"
        onClick={onClose}
        whileHover={hoverAnim}
        whileTap={TAP_SCALE}
        transition={IOS_SPRING}
        className="absolute top-4 right-4 z-10 text-stone-400 hover:text-ink text-lg cursor-pointer"
        aria-label="Close"
      >
        ✕
      </motion.button>
      <div className="p-6 pb-3 border-b border-stone-100 shrink-0">
        <span className="text-xs font-bold uppercase tracking-wider text-ochre">{t('toolkit.kicker')}</span>
        <h3 className="font-serif text-xl font-bold text-ink mt-1">{t('toolkit.title')}</h3>
      </div>
      <div className="p-6 pt-4 modal-scroll space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">e-Visa</p>
            <p className="text-sm text-ink font-semibold">ASAN Visa · $20 + $9 service</p>
            <p className="text-xs text-stone-600 mt-1">
              Apply at evisa.gov.az. Standard: 3 working days. Urgent: 3 hours. Stay: up to 30 days. Print a copy.
            </p>
          </div>
          <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">Airport → city</p>
            <p className="text-sm text-ink font-semibold">H1 express bus · 1.30 AZN</p>
            <p className="text-xs text-stone-600 mt-1">
              Runs 24/7 to 28 May metro. Official taxis only from marked stands — agree the fare first.
            </p>
          </div>
          <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">Getting around</p>
            <p className="text-sm text-ink font-semibold">BakuKart · 0.40 AZN/ride</p>
            <p className="text-xs text-stone-600 mt-1">
              Buy the card at any metro station. Use Bolt or Yango — Uber does not operate in Baku.
            </p>
          </div>
          <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">Money</p>
            <p className="text-sm text-ink font-semibold">1 USD ≈ 1.70 AZN</p>
            <p className="text-xs text-stone-600 mt-1">
              Azerbaijan is still a cash society. Carry manat. m10 wallet and MilliÖn terminals are common for locals.
            </p>
          </div>
          <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">SIM & internet</p>
            <p className="text-sm text-ink font-semibold">Azercell · Bakcell · Nar</p>
            <p className="text-xs text-stone-600 mt-1">
              Buy at the airport or city offices. 4G is solid. Café Wi-Fi can be hit-or-miss — get a data package.
            </p>
          </div>
          <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">Plugs</p>
            <p className="text-sm text-ink font-semibold">European round pins (Type C/F)</p>
            <p className="text-xs text-stone-600 mt-1">220V. Bring a universal adapter for your home country.</p>
          </div>
        </div>

        <div className="bg-ochre-light border border-ochre/20 rounded-xl p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-ochre mb-1.5">Cultural etiquette that matters</p>
          <ul className="text-sm text-ink space-y-1.5">
            <li>
              🍵 <strong>Accept the çay.</strong> Tea in an armudu glass is how hospitality opens. Refusing can read as
              distance; accepting a second glass reads as warmth.
            </li>
            <li>
              👟 <strong>Shoes off</strong> at the door in almost every home.
            </li>
            <li>
              🎁 <strong>Bring something small</strong> from your hometown — coffee, chocolate, a postcard. It's not
              required, but it lands.
            </li>
            <li>
              🕰️ <strong>Don't rush the meal.</strong> Dinner is the event, not the prelude.
            </li>
            <li>
              🤝 <strong>Handshakes</strong> are standard; avoid cheek-kissing until you know someone.
            </li>
          </ul>
        </div>

        <div className="bg-paper border border-stone-200 rounded-xl p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Five phrases that go a long way</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-semibold text-ink">Salam</span> <span className="text-stone-500">— Hello</span>
            </div>
            <div>
              <span className="font-semibold text-ink">Sağ ol</span> <span className="text-stone-500">— Thank you</span>
            </div>
            <div>
              <span className="font-semibold text-ink">Çay, lütfən</span>{' '}
              <span className="text-stone-500">— Tea, please</span>
            </div>
            <div>
              <span className="font-semibold text-ink">Nə qədər?</span>{' '}
              <span className="text-stone-500">— How much?</span>
            </div>
            <div>
              <span className="font-semibold text-ink">Tualet haradadır?</span>{' '}
              <span className="text-stone-500">— Where is the toilet?</span>
            </div>
            <div>
              <span className="font-semibold text-ink">Xoş gəlmisiniz</span>{' '}
              <span className="text-stone-500">— Welcome</span>
            </div>
          </div>
        </div>

        <div className="bg-pine-light border border-pine/20 rounded-xl p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-pine mb-1.5">Districts, in one line each</p>
          <p className="text-sm text-ink">
            <strong>Icherisheher</strong> — UNESCO Old City. Walkable, atmospheric, tourist prices.{' '}
            <strong>Boulevard</strong> — seafront, best for evening walks.{' '}
            <strong>Yasamal / Ganjlik / Narimanov</strong> — 40–60% cheaper, 2–4 metro stops from the center, where
            locals actually live.
          </p>
        </div>
      </div>
    </ModalShell>
  );
}

/* ================= HOST ONBOARDING MODAL ================= */

interface HostModalProps {
  isOpen: boolean;
  lang: Lang;
  onClose: () => void;
  onStartVerification: () => void;
}

export function HostModal({ isOpen, lang, onClose, onStartVerification }: HostModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const steps = [1, 2, 3, 4] as const;

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-lg" zIndexClass="z-[70]">
      <div className="overflow-y-auto">
        <motion.button
          type="button"
          onClick={onClose}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="absolute top-4 right-4 text-stone-400 hover:text-ink text-lg cursor-pointer"
          aria-label="Close"
        >
          ✕
        </motion.button>
        <span className="text-xs font-bold uppercase tracking-wider text-pine">{t('host.kicker')}</span>
        <h3 className="font-serif text-xl font-bold text-ink mt-1">{t('host.title')}</h3>
        <div className="mt-4 space-y-2.5">
          {steps.map((num, idx) => (
            <motion.div
              key={num}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...IOS_SPRING, delay: idx * 0.04 }}
              className="flex items-start gap-3 bg-paper border border-stone-200 rounded-xl p-3.5"
            >
              <span className="w-6 h-6 rounded-full bg-pine text-white text-xs font-bold flex items-center justify-center shrink-0">
                {num}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{t(`host.step${num}.title`)}</p>
                <p className="text-xs text-stone-500">{t(`host.step${num}.desc`)}</p>
              </div>
            </motion.div>
          ))}
        </div>
        <motion.button
          type="button"
          onClick={onStartVerification}
          whileHover={hoverAnim}
          whileTap={TAP_SCALE}
          transition={IOS_SPRING}
          className="mt-4 w-full bg-pine hover:bg-pine-hover text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
        >
          {t('host.startBtn')}
        </motion.button>
      </div>
    </ModalShell>
  );
}

/* ================= INFO MODAL (PRIVACY POLICY & CONTACT) ================= */

export type InfoModalType = 'privacy' | 'contact' | null;

interface InfoModalProps {
  type: InfoModalType;
  lang: Lang;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function InfoModal({ type, lang, onClose, onToast }: InfoModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const handleCopyEmail = () => {
    try {
      navigator.clipboard?.writeText('hello@hostly.az');
    } catch {
      // ignore clipboard errors in restricted iframes
    }
    onToast(t('info.contact.copiedToast'));
  };

  return (
    <ModalShell isOpen={Boolean(type)} onClose={onClose} maxWidthClass="max-w-lg" zIndexClass="z-[75]">
      {type === 'privacy' && (
        <div className="overflow-y-auto">
          <motion.button
            type="button"
            onClick={onClose}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="absolute top-4 right-4 text-stone-400 hover:text-ink text-lg cursor-pointer"
            aria-label="Close"
          >
            ✕
          </motion.button>
          <span className="text-xs font-bold uppercase tracking-wider text-pine">{t('info.privacy.kicker')}</span>
          <h3 className="font-serif text-xl font-bold text-ink mt-1">{t('info.privacy.title')}</h3>

          <div className="mt-4 space-y-3">
            <div className="bg-paper border border-stone-200 rounded-xl p-4">
              <p className="text-xs font-bold text-ink mb-1">🛡️ {t('info.privacy.p1Title')}</p>
              <p className="text-xs text-stone-600 leading-relaxed">{t('info.privacy.p1')}</p>
            </div>
            <div className="bg-paper border border-stone-200 rounded-xl p-4">
              <p className="text-xs font-bold text-ink mb-1">🔒 {t('info.privacy.p2Title')}</p>
              <p className="text-xs text-stone-600 leading-relaxed">{t('info.privacy.p2')}</p>
            </div>
            <div className="bg-paper border border-stone-200 rounded-xl p-4">
              <p className="text-xs font-bold text-ink mb-1">💾 {t('info.privacy.p3Title')}</p>
              <p className="text-xs text-stone-600 leading-relaxed">{t('info.privacy.p3')}</p>
            </div>
          </div>
        </div>
      )}

      {type === 'contact' && (
        <div className="overflow-y-auto">
          <motion.button
            type="button"
            onClick={onClose}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="absolute top-4 right-4 text-stone-400 hover:text-ink text-lg cursor-pointer"
            aria-label="Close"
          >
            ✕
          </motion.button>
          <span className="text-xs font-bold uppercase tracking-wider text-pine">{t('info.contact.kicker')}</span>
          <h3 className="font-serif text-xl font-bold text-ink mt-1">{t('info.contact.title')}</h3>
          <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">{t('info.contact.desc')}</p>

          <div className="mt-4 space-y-2.5">
            <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                {t('info.contact.emailLabel')}
              </p>
              <p className="text-sm font-bold text-pine mt-0.5">hello@hostly.az</p>
            </div>
            <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                {t('info.contact.hoursLabel')}
              </p>
              <p className="text-xs font-semibold text-ink mt-0.5">{t('info.contact.hoursVal')}</p>
            </div>
            <div className="bg-paper border border-stone-200 rounded-xl p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                {t('info.contact.locationLabel')}
              </p>
              <p className="text-xs font-semibold text-ink mt-0.5">{t('info.contact.locationVal')}</p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={handleCopyEmail}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="mt-4 w-full bg-pine hover:bg-pine-hover text-white font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
          >
            {t('info.contact.copyBtn')}
          </motion.button>
        </div>
      )}
    </ModalShell>
  );
}

