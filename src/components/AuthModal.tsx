import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  CreditCard,
  FileText,
  Home,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth, type AuthUser, type UserRole } from '../context/AuthContext';
import { translate, type Lang } from '../data/i18n';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover } from '../motion';
import { ModalShell } from './Modals';

export type AuthTab = 'login' | 'signup';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: AuthTab;
  initialRole?: UserRole;
  promptReason?: string | null;
  lang: Lang;
  onClose: () => void;
  onAuthSuccess: (user: AuthUser) => void;
}

interface UploadedDoc {
  name: string;
  sizeKb: number;
  isPdf: boolean;
  previewUrl: string | null;
  isSample?: boolean;
}

interface FictionalProfile {
  fullName: string;
  contact: string;
  password: string;
  passport: string;
}

const RANDOM_DEMO_PROFILES: FictionalProfile[] = [
  { fullName: 'Lukas Weber', contact: 'lukas.weber@example.com', password: 'demo123', passport: 'DEU 5192048' },
  { fullName: 'Amina Rzayeva', contact: 'amina.r@example.com', password: 'demo123', passport: 'AZE 7418293' },
  { fullName: 'Maya Chen', contact: 'maya.chen@example.com', password: 'demo123', passport: 'CAN 3091847' },
  { fullName: 'Tomasz Kowalski', contact: 'tomasz.k@example.com', password: 'demo123', passport: 'POL 6824150' },
  { fullName: 'Nadia Benali', contact: 'nadia.b@example.com', password: 'demo123', passport: 'FRA 8291046' },
  { fullName: 'Daniel Morales', contact: 'daniel.m@example.com', password: 'demo123', passport: 'ESP 4902731' },
];

function createSampleIdDoc(displayName: string, passportNum: string): UploadedDoc {
  const safeName = (displayName.trim() || 'VERIFIED TRAVELER').toUpperCase().slice(0, 22);
  const safeNum = (passportNum.trim() || 'AZE 7418293').toUpperCase().slice(0, 14);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F2A22"/>
        <stop offset="100%" stop-color="#1B5E4F"/>
      </linearGradient>
    </defs>
    <rect width="320" height="200" rx="16" fill="url(#g)"/>
    <circle cx="280" cy="36" r="56" fill="#34D399" fill-opacity="0.14"/>
    <text x="20" y="34" fill="#A7F3D0" font-family="Inter,sans-serif" font-size="10" font-weight="700" letter-spacing="1.6">IDENTITY CARD · SAMPLE</text>
    <rect x="20" y="54" width="66" height="82" rx="10" fill="#FFFFFF" fill-opacity="0.14" stroke="#6EE7B7" stroke-opacity="0.35"/>
    <circle cx="53" cy="83" r="14" fill="#A7F3D0" fill-opacity="0.7"/>
    <path d="M33 122 C33 108 73 108 73 122" fill="#A7F3D0" fill-opacity="0.7"/>
    <text x="102" y="76" fill="#A7F3D0" font-family="Inter,sans-serif" font-size="9" font-weight="600">HOLDER</text>
    <text x="102" y="94" fill="#FFFFFF" font-family="Inter,sans-serif" font-size="13" font-weight="700">${safeName}</text>
    <text x="102" y="120" fill="#A7F3D0" font-family="Inter,sans-serif" font-size="9" font-weight="600">DOCUMENT NO.</text>
    <text x="102" y="138" fill="#FFFFFF" font-family="monospace" font-size="13" font-weight="700">${safeNum}</text>
    <text x="20" y="174" fill="#6EE7B7" font-family="monospace" font-size="10" opacity="0.75">IDAZE&lt;&lt;HOSTLY&lt;&lt;VERIFIED&lt;&lt;DEMO</text>
  </svg>`;
  return {
    name: 'sample_id_card.png',
    sizeKb: 142,
    isPdf: false,
    previewUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    isSample: true,
  };
}

const swipeVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 48 : -48,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -48 : 48,
    opacity: 0,
  }),
};

export function AuthModal({
  isOpen,
  initialTab = 'login',
  initialRole = 'guest',
  promptReason = null,
  lang,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const { login, register, demoLogin } = useAuth();
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const randomIdxRef = useRef(0);

  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [step, setStep] = useState<1 | 2>(1);
  const [swipeDir, setSwipeDir] = useState<1 | -1>(1);
  const [verifyStage, setVerifyStage] = useState<'idle' | 'verifying' | 'verified'>('idle');

  // Login form state (zero-rejection demo mode)
  const [loginRole, setLoginRole] = useState<UserRole>(initialRole);
  const [loginContact, setLoginContact] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign-up Step 1 state
  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [signupContact, setSignupContact] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Sign-up Step 2 (Passport) state
  const [passportNumber, setPassportNumber] = useState('');
  const [uploadedDoc, setUploadedDoc] = useState<UploadedDoc | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [consent, setConsent] = useState(true);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    if (isOpen) {
      clearTimers();
      setTab(initialTab);
      setLoginRole(initialRole);
      setRole(initialRole);
      setStep(1);
      setSwipeDir(1);
      setVerifyStage('idle');
      setConsent(true);
    } else {
      clearTimers();
    }
    return () => clearTimers();
  }, [isOpen, initialTab, initialRole]);

  const pickNextRandomProfile = (): FictionalProfile => {
    const profile = RANDOM_DEMO_PROFILES[randomIdxRef.current % RANDOM_DEMO_PROFILES.length];
    randomIdxRef.current += 1;
    return profile;
  };

  const handleFillRandomLogin = () => {
    const profile = pickNextRandomProfile();
    setLoginContact(profile.contact);
    setLoginPassword(profile.password);
  };

  const handleFillRandomSignupStep1 = () => {
    const profile = pickNextRandomProfile();
    setFullName(profile.fullName);
    setSignupContact(profile.contact);
    setSignupPassword(profile.password);
  };

  const handleFillRandomSignupStep2 = () => {
    const profile = pickNextRandomProfile();
    const num = profile.passport;
    setPassportNumber(num);
    setUploadedDoc(createSampleIdDoc(fullName || profile.fullName, num));
    setConsent(true);
  };

  const handleUseSampleId = () => {
    const num = passportNumber.trim() || `AZE ${Math.floor(1000000 + Math.random() * 8999999)}`;
    if (!passportNumber.trim()) setPassportNumber(num);
    setUploadedDoc(createSampleIdDoc(fullName, num));
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const sizeKb = Math.max(1, Math.round(file.size / 1024));

    if (isPdf) {
      setUploadedDoc({ name: file.name, sizeKb, isPdf: true, previewUrl: null });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedDoc({
        name: file.name,
        sizeKb,
        isPdf: false,
        previewUrl: typeof reader.result === 'string' ? reader.result : null,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(loginContact, loginPassword, loginRole);
    setLoginPassword('');
    onAuthSuccess(res.user);
  };

  const handleDemoLogin = (demoRole: UserRole) => {
    const loggedInUser = demoLogin(demoRole);
    onAuthSuccess(loggedInUser);
  };

  const handleGoToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setSwipeDir(1);
    setStep(2);
  };

  const handleCompleteSignup = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPassport =
      passportNumber.trim() || `AZE ${Math.floor(1000000 + Math.random() * 8999999)}`;
    const finalDoc = uploadedDoc ?? createSampleIdDoc(fullName, finalPassport);
    if (!passportNumber.trim()) setPassportNumber(finalPassport);
    if (!uploadedDoc) setUploadedDoc(finalDoc);

    setVerifyStage('verifying');

    // 2-second simulated passport verification sequence
    const t1 = setTimeout(() => {
      setVerifyStage('verified');
      const created = register({
        fullName,
        contact: signupContact,
        password: signupPassword,
        role,
        passportNumber: finalPassport,
        documentName: finalDoc.name,
      });
      const t2 = setTimeout(() => {
        setFullName('');
        setSignupContact('');
        setSignupPassword('');
        setPassportNumber('');
        setUploadedDoc(null);
        setConsent(true);
        setVerifyStage('idle');
        onAuthSuccess(created);
      }, 900);
      timersRef.current.push(t2);
    }, 2000);
    timersRef.current.push(t1);
  };

  const inputBase =
    'w-full rounded-xl border border-stone-200 focus:border-pine px-3.5 py-2.5 text-sm bg-paper text-ink placeholder-stone-400 focus:outline-none';

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={verifyStage === 'idle' ? onClose : () => {}}
      maxWidthClass="max-w-md"
      zIndexClass="z-[75]"
    >
      <div className="overflow-y-auto pr-0.5">
        {verifyStage === 'idle' && (
          <motion.button
            type="button"
            onClick={onClose}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 hover:text-ink cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </motion.button>
        )}

        <AnimatePresence mode="wait">
          {verifyStage !== 'idle' ? (
            <motion.div
              key="verify-stage"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={IOS_SPRING}
              className="py-10 px-2 flex flex-col items-center text-center"
            >
              <AnimatePresence mode="wait">
                {verifyStage === 'verifying' ? (
                  <motion.div
                    key="verifying-spinner"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={IOS_SPRING}
                    className="flex flex-col items-center"
                  >
                    <div className="relative w-16 h-16 flex items-center justify-center mb-5">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1.05, ease: 'easeInOut' }}
                        className="absolute inset-0 rounded-full border-4 border-pine/20 border-t-pine"
                      />
                      <ShieldCheck className="w-7 h-7 text-pine" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-ink">{t('auth.verifyingTitle')}</h3>
                    <p className="text-xs text-stone-500 mt-1.5 max-w-xs">{t('auth.verifyingSub')}</p>
                    <div className="w-56 h-1.5 bg-stone-200 rounded-full overflow-hidden mt-5">
                      <motion.div
                        initial={{ width: '6%' }}
                        animate={{ width: '96%' }}
                        transition={{ type: 'spring', stiffness: 45, damping: 18, mass: 1.4 }}
                        className="h-full bg-pine rounded-full"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="verified-done"
                    initial={{ opacity: 0, scale: 0.78 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={IOS_SPRING}
                    className="flex flex-col items-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-5">
                      <CheckCircle2 className="w-9 h-9 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-2">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {t('badge.passportVerified')}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-ink">{t('auth.verifiedTitle')}</h3>
                    <p className="text-xs text-stone-500 mt-1.5 max-w-xs">{t('auth.verifiedSub')}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="auth-forms"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={IOS_SPRING}
            >
              {/* Brand pill */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-pine flex items-center justify-center text-white">
                  <Home className="w-4 h-4" />
                </div>
                <span className="font-serif font-bold text-base text-ink">Hostly</span>
              </div>

              {promptReason && (
                <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-ochre-light border border-ochre/20 text-xs font-medium text-ink flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-ochre shrink-0" />
                  <span>{promptReason}</span>
                </div>
              )}

              {/* iOS Segmented Control with sliding layoutId */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-stone-100 border border-stone-200 mb-5">
                {(['login', 'signup'] as const).map((mode) => {
                  const active = tab === mode;
                  return (
                    <motion.button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setTab(mode);
                        setStep(1);
                      }}
                      whileTap={TAP_SCALE}
                      transition={IOS_SPRING}
                      className={`relative py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        active ? 'text-ink' : 'text-stone-500 hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={IOS_SPRING}
                          className="absolute inset-0 rounded-lg bg-white shadow-sm border border-stone-200/80"
                        />
                      )}
                      <span className="relative z-10">
                        {mode === 'login' ? t('auth.tabLogin') : t('auth.tabSignup')}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                {tab === 'login' ? (
                  <motion.div
                    key="tab-login"
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    transition={IOS_SPRING}
                  >
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div>
                        <h3 className="font-serif text-xl font-bold text-ink">{t('auth.titleLogin')}</h3>
                        <p className="text-xs text-stone-500 mt-1">{t('auth.subtitleLogin')}</p>
                      </div>
                      <motion.button
                        type="button"
                        onClick={handleFillRandomLogin}
                        whileHover={hoverAnim}
                        whileTap={TAP_SCALE}
                        transition={IOS_SPRING}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pine-light border border-pine/20 text-pine text-[11px] font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>{t('auth.fillRandom')}</span>
                      </motion.button>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="space-y-3.5" noValidate>
                      {/* Compact Guest / Host Role Switcher */}
                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                          {t('auth.loginRoleLabel')}
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-paper border border-stone-200">
                          {(
                            [
                              { id: 'guest' as UserRole, label: t('auth.loginRoleGuest'), Icon: Compass },
                              { id: 'host' as UserRole, label: t('auth.loginRoleHost'), Icon: Home },
                            ] as const
                          ).map(({ id, label, Icon }) => {
                            const active = loginRole === id;
                            return (
                              <motion.button
                                key={id}
                                type="button"
                                onClick={() => setLoginRole(id)}
                                whileTap={TAP_SCALE}
                                transition={IOS_SPRING}
                                className={`relative py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                                  active ? 'text-white' : 'text-stone-500 hover:text-ink'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="login-role-pill"
                                    transition={IOS_SPRING}
                                    className="absolute inset-0 rounded-lg bg-pine shadow-xs"
                                  />
                                )}
                                <Icon className="w-3.5 h-3.5 relative z-10 shrink-0" />
                                <span className="relative z-10">{label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">{t('auth.contact')}</label>
                        <input
                          type="text"
                          autoComplete="off"
                          value={loginContact}
                          onChange={(e) => setLoginContact(e.target.value)}
                          placeholder={t('auth.contactPlaceholder')}
                          className={inputBase}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">{t('auth.password')}</label>
                        <input
                          type="password"
                          autoComplete="off"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder={t('auth.passwordPlaceholder')}
                          className={inputBase}
                        />
                      </div>

                      <motion.button
                        type="submit"
                        whileHover={hoverAnim}
                        whileTap={TAP_SCALE}
                        transition={IOS_SPRING}
                        className="w-full py-3 rounded-xl bg-pine hover:bg-pine-hover text-white font-semibold text-sm shadow-sm cursor-pointer"
                      >
                        {t('auth.loginBtn')}
                      </motion.button>
                    </form>

                    {/* 1-click Demo Login Buttons */}
                    <div className="mt-5 pt-4 border-t border-stone-200">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 text-center mb-3">
                        {t('auth.demoDivider')}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <motion.button
                          type="button"
                          onClick={() => handleDemoLogin('guest')}
                          whileHover={hoverAnim}
                          whileTap={TAP_SCALE}
                          transition={IOS_SPRING}
                          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-stone-200 bg-paper hover:border-pine/40 text-xs font-semibold text-ink cursor-pointer"
                        >
                          <Compass className="w-3.5 h-3.5 text-pine shrink-0" />
                          <span className="truncate">{t('auth.demoGuest')}</span>
                        </motion.button>
                        <motion.button
                          type="button"
                          onClick={() => handleDemoLogin('host')}
                          whileHover={hoverAnim}
                          whileTap={TAP_SCALE}
                          transition={IOS_SPRING}
                          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-pine/30 bg-pine-light text-xs font-semibold text-pine cursor-pointer"
                        >
                          <Home className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{t('auth.demoHost')}</span>
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="tab-signup"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={IOS_SPRING}
                  >
                    {/* Step Indicator */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex-1 h-1.5 rounded-full bg-pine" />
                      <div className="flex-1 h-1.5 rounded-full bg-stone-200 overflow-hidden">
                        <motion.div
                          animate={{ width: step === 2 ? '100%' : '0%' }}
                          transition={IOS_SPRING}
                          className="h-full bg-pine rounded-full"
                        />
                      </div>
                    </div>

                    <div className="overflow-hidden">
                      <AnimatePresence mode="wait" custom={swipeDir}>
                        {step === 1 ? (
                          <motion.form
                            key="signup-step-1"
                            custom={swipeDir}
                            variants={swipeVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={IOS_SPRING}
                            onSubmit={handleGoToStep2}
                            className="space-y-3.5"
                            noValidate
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="font-serif text-xl font-bold text-ink">{t('auth.titleSignup1')}</h3>
                                <p className="text-xs text-stone-500 mt-0.5">{t('auth.subtitleSignup1')}</p>
                              </div>
                              <motion.button
                                type="button"
                                onClick={handleFillRandomSignupStep1}
                                whileHover={hoverAnim}
                                whileTap={TAP_SCALE}
                                transition={IOS_SPRING}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pine-light border border-pine/20 text-pine text-[11px] font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                              >
                                <Sparkles className="w-3 h-3 shrink-0" />
                                <span>{t('auth.fillRandom')}</span>
                              </motion.button>
                            </div>

                            {/* Role selector cards */}
                            <div>
                              <label className="block text-xs font-semibold text-stone-600 mb-2">
                                {t('auth.roleLabel')}
                              </label>
                              <div className="grid grid-cols-2 gap-2.5">
                                {(
                                  [
                                    {
                                      id: 'guest' as UserRole,
                                      title: t('auth.roleGuest'),
                                      desc: t('auth.roleGuestDesc'),
                                      Icon: Compass,
                                    },
                                    {
                                      id: 'host' as UserRole,
                                      title: t('auth.roleHost'),
                                      desc: t('auth.roleHostDesc'),
                                      Icon: Home,
                                    },
                                  ] as const
                                ).map(({ id, title, desc, Icon }) => {
                                  const selected = role === id;
                                  return (
                                    <motion.button
                                      key={id}
                                      type="button"
                                      onClick={() => setRole(id)}
                                      whileHover={hoverAnim}
                                      whileTap={TAP_SCALE}
                                      transition={IOS_SPRING}
                                      className={`relative text-left p-3 rounded-xl border cursor-pointer ${
                                        selected
                                          ? 'bg-pine-light border-pine ring-2 ring-pine/20'
                                          : 'bg-paper border-stone-200 hover:border-stone-300'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between mb-1.5">
                                        <span
                                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                            selected
                                              ? 'bg-pine text-white'
                                              : 'bg-white text-stone-500 border border-stone-200'
                                          }`}
                                        >
                                          <Icon className="w-4 h-4" />
                                        </span>
                                        {selected && <CheckCircle2 className="w-4 h-4 text-pine" />}
                                      </div>
                                      <p className="text-xs font-bold text-ink leading-tight">{title}</p>
                                      <p className="text-[10px] text-stone-500 mt-0.5 leading-snug">{desc}</p>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-stone-600 mb-1">
                                {t('auth.fullName')}
                              </label>
                              <input
                                type="text"
                                autoComplete="off"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder={t('auth.fullNamePlaceholder')}
                                className={inputBase}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-stone-600 mb-1">
                                {t('auth.contact')}
                              </label>
                              <input
                                type="text"
                                autoComplete="off"
                                value={signupContact}
                                onChange={(e) => setSignupContact(e.target.value)}
                                placeholder={t('auth.contactPlaceholder')}
                                className={inputBase}
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-stone-600 mb-1">
                                {t('auth.password')}
                              </label>
                              <input
                                type="password"
                                autoComplete="off"
                                value={signupPassword}
                                onChange={(e) => setSignupPassword(e.target.value)}
                                placeholder={t('auth.passwordPlaceholder')}
                                className={inputBase}
                              />
                            </div>

                            <motion.button
                              type="submit"
                              whileHover={hoverAnim}
                              whileTap={TAP_SCALE}
                              transition={IOS_SPRING}
                              className="w-full py-3 rounded-xl bg-pine hover:bg-pine-hover text-white font-semibold text-sm shadow-sm cursor-pointer"
                            >
                              {t('auth.continueBtn')}
                            </motion.button>
                          </motion.form>
                        ) : (
                          <motion.form
                            key="signup-step-2"
                            custom={swipeDir}
                            variants={swipeVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={IOS_SPRING}
                            onSubmit={handleCompleteSignup}
                            className="space-y-3.5"
                            noValidate
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="font-serif text-xl font-bold text-ink">{t('auth.titleSignup2')}</h3>
                                <p className="text-xs text-stone-500 mt-0.5">{t('auth.subtitleSignup2')}</p>
                              </div>
                              <motion.button
                                type="button"
                                onClick={handleFillRandomSignupStep2}
                                whileHover={hoverAnim}
                                whileTap={TAP_SCALE}
                                transition={IOS_SPRING}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pine-light border border-pine/20 text-pine text-[11px] font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                              >
                                <Sparkles className="w-3 h-3 shrink-0" />
                                <span>{t('auth.fillRandom')}</span>
                              </motion.button>
                            </div>

                            {/* Lock security explanation */}
                            <div className="p-3 rounded-xl bg-pine-light border border-pine/20 flex items-start gap-2.5 text-xs text-ink">
                              <span className="w-7 h-7 rounded-lg bg-pine text-white flex items-center justify-center shrink-0 mt-0.5">
                                <Lock className="w-3.5 h-3.5" />
                              </span>
                              <p className="leading-relaxed">{t('auth.lockNotice')}</p>
                            </div>

                            {/* Passport / ID Number */}
                            <div>
                              <label className="block text-xs font-semibold text-stone-600 mb-1">
                                {t('auth.passportNumber')}
                              </label>
                              <input
                                type="text"
                                autoComplete="off"
                                value={passportNumber}
                                onChange={(e) => setPassportNumber(e.target.value)}
                                placeholder={t('auth.passportPlaceholder')}
                                className={`${inputBase} uppercase`}
                              />
                            </div>

                            {/* Drag & Drop Document Upload + Use Sample ID */}
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <label className="block text-xs font-semibold text-stone-600">
                                  {t('auth.uploadLabel')}
                                </label>
                                <motion.button
                                  type="button"
                                  onClick={handleUseSampleId}
                                  whileHover={hoverAnim}
                                  whileTap={TAP_SCALE}
                                  transition={IOS_SPRING}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-paper border border-stone-200 hover:border-pine/40 text-pine text-[11px] font-semibold cursor-pointer"
                                >
                                  <CreditCard className="w-3 h-3 shrink-0" />
                                  <span>{t('auth.useSampleId')}</span>
                                </motion.button>
                              </div>

                              <input
                                ref={fileInputRef}
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                                onChange={(e) => {
                                  handleFile(e.target.files?.[0]);
                                  e.target.value = '';
                                }}
                                className="hidden"
                              />

                              <AnimatePresence mode="wait">
                                {!uploadedDoc ? (
                                  <motion.div
                                    key="dropzone"
                                    initial={{ opacity: 0, scale: 0.97 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.97 }}
                                    transition={IOS_SPRING}
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      setIsDragging(false);
                                      handleFile(e.dataTransfer.files?.[0]);
                                    }}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`rounded-xl border-2 border-dashed p-4 text-center cursor-pointer ${
                                      isDragging
                                        ? 'border-pine bg-pine-light'
                                        : 'border-stone-300 bg-paper hover:border-pine/50'
                                    }`}
                                  >
                                    <div className="w-9 h-9 mx-auto rounded-full bg-white border border-stone-200 flex items-center justify-center text-pine mb-2 shadow-sm">
                                      <Upload className="w-4 h-4" />
                                    </div>
                                    <p className="text-xs font-semibold text-ink">{t('auth.uploadHint')}</p>
                                    <p className="text-[11px] text-stone-400 mt-0.5">{t('auth.uploadFormats')}</p>
                                    <p className="text-[10px] text-pine/90 mt-1.5 font-medium">
                                      {t('auth.sampleIdHint')}
                                    </p>
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="preview"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={IOS_SPRING}
                                    className="rounded-xl border border-pine/30 bg-paper p-3"
                                  >
                                    <div className="flex items-center gap-3">
                                      {uploadedDoc.previewUrl ? (
                                        <img
                                          src={uploadedDoc.previewUrl}
                                          alt={uploadedDoc.name}
                                          className="w-20 h-13 rounded-lg object-cover border border-stone-200 shrink-0"
                                        />
                                      ) : (
                                        <div className="w-20 h-13 rounded-lg bg-pine-light border border-pine/20 flex items-center justify-center text-pine shrink-0">
                                          <FileText className="w-5 h-5" />
                                        </div>
                                      )}
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-ink truncate">{uploadedDoc.name}</p>
                                        <p className="text-[11px] text-stone-500">
                                          {uploadedDoc.isSample
                                            ? 'Sample ID'
                                            : uploadedDoc.isPdf
                                              ? 'PDF'
                                              : 'Image'}{' '}
                                          · {uploadedDoc.sizeKb} KB
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-stone-200">
                                      <motion.button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        whileHover={hoverAnim}
                                        whileTap={TAP_SCALE}
                                        transition={IOS_SPRING}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white border border-stone-200 text-[11px] font-semibold text-ink cursor-pointer"
                                      >
                                        <RefreshCw className="w-3 h-3" />
                                        {t('auth.uploadReplace')}
                                      </motion.button>
                                      <motion.button
                                        type="button"
                                        onClick={() => setUploadedDoc(null)}
                                        whileHover={hoverAnim}
                                        whileTap={TAP_SCALE}
                                        transition={IOS_SPRING}
                                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger/10 text-[11px] font-semibold text-danger cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        {t('auth.uploadRemove')}
                                      </motion.button>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>

                            {/* Consent checkbox (pre-checked for instant demo) */}
                            <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-stone-200 bg-paper text-stone-700 cursor-pointer text-xs">
                              <input
                                type="checkbox"
                                checked={consent}
                                onChange={(e) => setConsent(e.target.checked)}
                                className="mt-0.5 accent-pine shrink-0"
                              />
                              <span>{t('auth.consentLabel')}</span>
                            </label>

                            <div className="flex gap-2 pt-1">
                              <motion.button
                                type="button"
                                onClick={() => {
                                  setSwipeDir(-1);
                                  setStep(1);
                                }}
                                whileHover={hoverAnim}
                                whileTap={TAP_SCALE}
                                transition={IOS_SPRING}
                                className="px-4 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-ink font-semibold text-sm cursor-pointer"
                              >
                                {t('auth.backBtn')}
                              </motion.button>
                              <motion.button
                                type="submit"
                                whileHover={hoverAnim}
                                whileTap={TAP_SCALE}
                                transition={IOS_SPRING}
                                className="flex-1 py-3 rounded-xl bg-pine hover:bg-pine-hover text-white font-semibold text-sm shadow-sm cursor-pointer"
                              >
                                {t('auth.completeSignupBtn')}
                              </motion.button>
                            </div>
                          </motion.form>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ModalShell>
  );
}
