import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ShieldCheck, X } from 'lucide-react';
import type { AuthUser } from '../context/AuthContext';
import type { Host } from '../data/hostlyData';
import { translate, type Lang } from '../data/i18n';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover } from '../motion';
import { ModalShell } from './Modals';

interface AddListingModalProps {
  isOpen: boolean;
  user: AuthUser | null;
  lang: Lang;
  onClose: () => void;
  onCreateHost: (newHost: Host) => void;
}

const BAKU_DISTRICTS = [
  { label: 'Icherisheher (Old City)', coords: { x: 34, y: 65 } },
  { label: 'Seaside Boulevard', coords: { x: 52, y: 78 } },
  { label: 'Yasamal / Central', coords: { x: 26, y: 54 } },
  { label: 'Ganjlik', coords: { x: 56, y: 37 } },
  { label: 'Narimanov', coords: { x: 58, y: 22 } },
  { label: 'Sahil', coords: { x: 54, y: 58 } },
];

const ROOM_PHOTO_PRESETS = [
  {
    label: 'Warm Old City',
    url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80',
  },
  {
    label: 'Sunlit Modern',
    url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
  },
  {
    label: 'Cozy Balcony',
    url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
  },
];

export function AddListingModal({ isOpen, user, lang, onClose, onCreateHost }: AddListingModalProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const [title, setTitle] = useState('');
  const [districtIdx, setDistrictIdx] = useState(0);
  const [roomType, setRoomType] = useState('Private room');
  const [maxGuests, setMaxGuests] = useState('Up to 2 guests');
  const [photoIdx, setPhotoIdx] = useState(0);
  const [noPets, setNoPets] = useState(true);
  const [teaOnly, setTeaOnly] = useState(true);
  const [rules, setRules] = useState('');
  const [tips, setTips] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setTitleError(t('addStay.errTitle'));
      return;
    }

    const district = BAKU_DISTRICTS[districtIdx] || BAKU_DISTRICTS[0];
    const firstName = (user?.fullName || 'Host').trim().split(/\s+/)[0];
    const jitterX = ((Date.now() % 7) - 3) * 1.1;
    const jitterY = (((Date.now() >> 2) % 7) - 3) * 1.1;

    const newHost: Host = {
      id: Date.now(),
      title: title.trim(),
      hostName: firstName,
      district: district.label,
      roomPhoto: ROOM_PHOTO_PRESETS[photoIdx]?.url || ROOM_PHOTO_PRESETS[0].url,
      avatar: user?.avatar || 'https://i.pravatar.cc/150?img=11',
      accepting: true,
      verified: true,
      verification: ['ID', 'Phone', 'Address check'],
      womenHosted: false,
      guestsHosted: 1,
      countriesVisited: 5,
      rating: 5.0,
      reviewsCount: 1,
      responseTime: '~30 min',
      responseRate: 100,
      roomType,
      pinLabel: 'Room',
      maxGuests,
      privateRoom: roomType === 'Private room',
      noPets,
      teaOnly,
      languages: ['EN', 'AZ'],
      amenities: [roomType, 'Fast Wi-Fi', 'Morning çay', 'Verified Hostly home'],
      aboutHost: `${user?.fullName || firstName} is a verified Baku host welcoming travelers through Hostly.`,
      homeRules: rules.trim() || 'Shoes off at the door, respectful quiet hours after 11 PM, çay always welcome.',
      localTips: tips.trim() || `Easy access to ${district.label} metro and local bakeries.`,
      coords: {
        x: Math.max(18, Math.min(66, Math.round(district.coords.x + jitterX))),
        y: Math.max(16, Math.min(82, Math.round(district.coords.y + jitterY))),
      },
      safetyScore: 5.0,
      cleanlinessScore: 5.0,
      communicationScore: 5.0,
      reviews: [
        {
          author: 'Hostly Verification Team',
          date: 'Dec 2026',
          text: 'Passport and Baku address verified for safe guest stays.',
        },
      ],
    };

    setTitle('');
    setRules('');
    setTips('');
    setTitleError(null);
    onCreateHost(newHost);
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-xl" zIndexClass="z-[72]">
      <div className="overflow-y-auto pr-0.5">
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

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-pine">{t('addStay.kicker')}</span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
            <ShieldCheck className="w-3 h-3" />
            {t('badge.passportVerified')}
          </span>
        </div>
        <h3 className="font-serif text-xl font-bold text-ink mt-1">{t('addStay.title')}</h3>
        <p className="text-xs text-stone-500 mt-0.5">{t('addStay.subtitle')}</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">{t('addStay.fieldTitle')}</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setTitleError(null);
              }}
              placeholder={t('addStay.fieldTitlePh')}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-paper text-ink placeholder-stone-400 focus:outline-none ${
                titleError ? 'border-danger ring-2 ring-danger/20' : 'border-stone-200 focus:border-pine'
              }`}
            />
            {titleError && (
              <p className="mt-1 text-[11px] text-danger flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                {titleError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">{t('addStay.fieldDistrict')}</label>
              <select
                value={districtIdx}
                onChange={(e) => setDistrictIdx(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs bg-paper text-ink focus:outline-none focus:border-pine"
              >
                {BAKU_DISTRICTS.map((d, i) => (
                  <option key={d.label} value={i}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">{t('addStay.fieldRoomType')}</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs bg-paper text-ink focus:outline-none focus:border-pine"
              >
                <option value="Private room">Private room</option>
                <option value="Living room sofa">Living room sofa</option>
                <option value="Shared guest room">Shared guest room</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">{t('addStay.fieldGuests')}</label>
              <select
                value={maxGuests}
                onChange={(e) => setMaxGuests(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs bg-paper text-ink focus:outline-none focus:border-pine"
              >
                <option value="1 guest">1 guest</option>
                <option value="Up to 2 guests">Up to 2 guests</option>
                <option value="Up to 3 guests">Up to 3 guests</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">{t('addStay.fieldPhoto')}</label>
            <div className="grid grid-cols-3 gap-2">
              {ROOM_PHOTO_PRESETS.map((preset, idx) => {
                const selected = photoIdx === idx;
                return (
                  <motion.button
                    key={preset.label}
                    type="button"
                    onClick={() => setPhotoIdx(idx)}
                    whileHover={hoverAnim}
                    whileTap={TAP_SCALE}
                    transition={IOS_SPRING}
                    className={`relative rounded-xl overflow-hidden border-2 cursor-pointer text-left ${
                      selected ? 'border-pine ring-2 ring-pine/20' : 'border-stone-200'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-16 object-cover" />
                    <span className="block text-[10px] font-semibold px-2 py-1 bg-paper text-ink truncate">
                      {preset.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-paper border border-stone-200 text-xs text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={noPets}
                onChange={(e) => setNoPets(e.target.checked)}
                className="accent-pine"
              />
              <span>{t('filters.noPets')}</span>
            </label>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-paper border border-stone-200 text-xs text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={teaOnly}
                onChange={(e) => setTeaOnly(e.target.checked)}
                className="accent-pine"
              />
              <span>{t('filters.teaOnly')}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">{t('addStay.fieldRules')}</label>
              <textarea
                rows={2}
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                placeholder={t('addStay.fieldRulesPh')}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs bg-paper text-ink placeholder-stone-400 focus:outline-none focus:border-pine"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">{t('addStay.fieldTips')}</label>
              <textarea
                rows={2}
                value={tips}
                onChange={(e) => setTips(e.target.value)}
                placeholder={t('addStay.fieldTipsPh')}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs bg-paper text-ink placeholder-stone-400 focus:outline-none focus:border-pine"
              />
            </div>
          </div>

          <motion.button
            type="submit"
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="w-full py-3 rounded-xl bg-pine hover:bg-pine-hover text-white font-semibold text-sm shadow-sm cursor-pointer"
          >
            {t('addStay.submitBtn')}
          </motion.button>
        </form>
      </div>
    </ModalShell>
  );
}
