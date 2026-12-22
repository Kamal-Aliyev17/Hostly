export interface HostReview {
  author: string;
  date: string;
  text: string;
}

export interface Host {
  id: number;
  title: string;
  hostName: string;
  district: string;
  roomPhoto: string;
  avatar: string;
  accepting: boolean;
  verified: boolean;
  verification: string[];
  womenHosted: boolean;
  guestsHosted: number;
  countriesVisited: number;
  rating: number;
  reviewsCount: number;
  responseTime: string;
  responseRate: number;
  roomType: string;
  pinLabel: string;
  maxGuests: string;
  privateRoom: boolean;
  noPets: boolean;
  teaOnly: boolean;
  languages: string[];
  amenities: string[];
  aboutHost: string;
  homeRules: string;
  localTips: string;
  coords: { x: number; y: number };
  safetyScore: number;
  cleanlinessScore: number;
  communicationScore: number;
  reviews: HostReview[];
}

export type EventFilterGroup = 'walks' | 'dayTrips' | 'foodTea';

export interface WalkEvent {
  id: number;
  category: string;
  filterGroup: EventFilterGroup;
  title: string;
  date: string;
  meetingPoint: string;
  metro: string;
  organizer: string;
  organizerAvatar: string;
  organizerVerified: boolean;
  coverPhoto: string;
  fallbackGradient: string;
  attendeeAvatars: string[];
  joinedCount: number;
  maxCount: number;
  joinedByMe: boolean;
  womenOnly: boolean;
  cost: string;
  desc: string;
}

export interface TripPost {
  id: string;
  user: string;
  country: string;
  avatar: string;
  stats: string;
  verified: boolean;
  route: string;
  dates: string;
  month: 'Dec' | 'Jan';
  nights: number;
  travelFormat: string;
  languages: string[];
  lookingFor: string;
  canShare: string;
}

export const INITIAL_HOSTS: Host[] = [
  {
    id: 1,
    title: 'Bright private room near Maiden Tower',
    hostName: 'Anar',
    district: 'Icherisheher (Old City)',
    roomPhoto: 'https://images.unsplash.com/photo-1616486788371-62d930495c44?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=11',
    accepting: true,
    verified: true,
    verification: ['ID', 'Phone', 'Video', 'Address check'],
    womenHosted: false,
    guestsHosted: 24,
    countriesVisited: 14,
    rating: 4.9,
    reviewsCount: 24,
    responseTime: '~2 hrs',
    responseRate: 96,
    roomType: 'Private room',
    pinLabel: 'Room',
    maxGuests: 'Up to 2 guests',
    privateRoom: true,
    noPets: true,
    teaOnly: true,
    languages: ['EN', 'RU', 'AZ'],
    amenities: ['Private guest room', 'Spare keys provided', 'Desk & fast Wi-Fi', 'Morning tea & breakfast'],
    aboutHost:
      "Architect living in an early 20th-century townhouse with a quiet inner courtyard. I host because Azerbaijani hospitality is a real tradition — guests get the best room, and tea comes first. On weekends I drive to the mountains and I'm happy to take travelers along.",
    homeRules:
      'No pets, non-smoking home. I leave for work at 9:00 AM on weekdays — guests receive their own set of keys. Shoes off at the door.',
    localTips:
      'My favorite çayxana is two alleys behind the Maiden Tower. The Icherisheher metro is a 6-minute walk. Avoid the first two cafés inside the walls — walk to Fountain Square for better coffee at 3–5 AZN.',
    coords: { x: 25, y: 69 },
    safetyScore: 4.9,
    cleanlinessScore: 4.8,
    communicationScore: 5.0,
    reviews: [
      {
        author: 'Maria (Prague)',
        date: 'Nov 2026',
        text: 'Very quiet and warm room right in the heart of the Old City. Anar met me at 28 May and explained the bus to Gobustan. The çay in the courtyard was the best part.',
      },
      {
        author: 'Lucas (Berlin)',
        date: 'Oct 2026',
        text: 'Ideal stay: spare keys, reliable internet for remote work, and a host who genuinely cares. Felt safe the whole time.',
      },
    ],
  },
  {
    id: 2,
    title: 'Cozy living room with Boulevard balcony',
    hostName: 'Leyla',
    district: 'Seaside Boulevard',
    roomPhoto: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=5',
    accepting: true,
    verified: true,
    verification: ['ID', 'Phone', 'Video'],
    womenHosted: true,
    guestsHosted: 15,
    countriesVisited: 9,
    rating: 5.0,
    reviewsCount: 15,
    responseTime: '~40 min',
    responseRate: 99,
    roomType: 'Living room sofa',
    pinLabel: 'Room',
    maxGuests: '1 guest',
    privateRoom: false,
    noPets: false,
    teaOnly: false,
    languages: ['EN', 'RU', 'TR'],
    amenities: ['Fold-out sofa bed', 'Sea-view balcony', 'Full kitchen access', 'Washing machine'],
    aboutHost:
      'Remote graphic designer. My apartment has a calm creative atmosphere, a shelf of travel and design books, and a friendly ginger cat named Pıt. I love hosting solo travelers who want a safe, quiet base on the promenade.',
    homeRules:
      'A cat lives here (important if you have allergies). Quiet hours after 11:00 PM. The balcony is shared — coffee there in the morning is encouraged.',
    localTips:
      'The Boulevard is for evening walks. Sahil metro is 4 minutes away. The best cheap lunch nearby is a döner stand behind the metro for 5 AZN.',
    coords: { x: 55, y: 82 },
    safetyScore: 5.0,
    cleanlinessScore: 4.9,
    communicationScore: 5.0,
    reviews: [
      {
        author: 'Elena (Warsaw)',
        date: 'Dec 2026',
        text: 'The balcony and proximity to the promenade are wonderful. Leyla is warm, respectful, and made me feel completely at ease.',
      },
    ],
  },
  {
    id: 3,
    title: 'Quiet guest bedroom close to the Metro',
    hostName: 'Timur',
    district: 'Yasamal / Central',
    roomPhoto: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=12',
    accepting: true,
    verified: true,
    verification: ['Phone', 'Address check'],
    womenHosted: false,
    guestsHosted: 9,
    countriesVisited: 11,
    rating: 4.8,
    reviewsCount: 9,
    responseTime: '~5 hrs',
    responseRate: 78,
    roomType: 'Private room',
    pinLabel: 'Room',
    maxGuests: 'Up to 2 guests',
    privateRoom: true,
    noPets: true,
    teaOnly: true,
    languages: ['EN', 'RU'],
    amenities: ['Private bedroom', '100 Mbps Wi-Fi', 'Shared kitchen & oven', 'Courtyard parking'],
    aboutHost:
      "Passionate about road trips across the Caucasus and home cooking. Always happy to help you plan routes to Sheki, Lahij, or Khinalug — and I'll draw the route on a paper map, because the mountain roads change.",
    homeRules: 'Stays up to 4 nights. Weekday check-in after 6:30 PM. Shoes off, tea offered on arrival.',
    localTips:
      'Yasamal is 2 metro stops from the center and 40–60% cheaper for food. The local market behind the metro has the best fresh bread in the city.',
    coords: { x: 22, y: 48 },
    safetyScore: 4.8,
    cleanlinessScore: 4.7,
    communicationScore: 4.8,
    reviews: [
      {
        author: 'David (Tbilisi)',
        date: 'Oct 2026',
        text: 'Timur shared an amazing offline map of mountain roads and cooked homemade plov. The room was warm and the Wi-Fi was fast.',
      },
    ],
  },
  {
    id: 4,
    title: 'Sunlit room in green park district',
    hostName: 'Nigar',
    district: 'Ganjlik',
    roomPhoto: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=9',
    accepting: false,
    verified: true,
    verification: ['ID', 'Phone', 'Video', 'Address check'],
    womenHosted: true,
    guestsHosted: 31,
    countriesVisited: 22,
    rating: 4.9,
    reviewsCount: 31,
    responseTime: '~1 hr',
    responseRate: 94,
    roomType: 'Private room',
    pinLabel: 'Room',
    maxGuests: '1 solo / couple',
    privateRoom: true,
    noPets: true,
    teaOnly: false,
    languages: ['EN', 'FR', 'RU'],
    amenities: ['Private bed', '3 min to Metro', 'Home-cooked meals'],
    aboutHost:
      "Long-time traveler currently away on a work trip until the end of the month, but happy to share city tips or join group walks when I'm back. I prefer hosting solo women and couples.",
    homeRules:
      "Preferably hosting solo female travelers or couples. Meals shared when I'm home — otherwise the kitchen is yours.",
    localTips: 'Ganjlik is where locals live. The park is great for a morning run. Metro to the center is 10 minutes.',
    coords: { x: 42, y: 28 },
    safetyScore: 4.9,
    cleanlinessScore: 4.9,
    communicationScore: 5.0,
    reviews: [
      {
        author: 'Sophie (Lyon)',
        date: 'Sep 2026',
        text: 'Felt completely safe and at ease. Thank you for the warm hospitality and local tips!',
      },
    ],
  },
  {
    id: 5,
    title: 'Warm room in a family apartment',
    hostName: 'Rashad',
    district: 'Narimanov',
    roomPhoto: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=15',
    accepting: true,
    verified: true,
    verification: ['ID', 'Phone', 'Address check'],
    womenHosted: false,
    guestsHosted: 18,
    countriesVisited: 8,
    rating: 4.8,
    reviewsCount: 18,
    responseTime: '~3 hrs',
    responseRate: 88,
    roomType: 'Private room',
    pinLabel: 'Room',
    maxGuests: 'Up to 2 guests',
    privateRoom: true,
    noPets: true,
    teaOnly: true,
    languages: ['EN', 'AZ', 'RU'],
    amenities: ['Private room', 'Family dinner on request', 'Tea ceremony', 'Metro 5 min'],
    aboutHost:
      'I live with my parents in a typical Baku family apartment. My mother makes plov that people remember. We host because we believe a guest is a blessing — qonaq — and the table is always open.',
    homeRules:
      "Family home, so quiet after 10 PM. Dinner is shared if you're home — and yes, you'll be offered tea at least three times.",
    localTips:
      'Narimanov is a real neighborhood, not a tourist zone. The metro gets you to the center in 10 minutes. The market nearby is the cheapest place for fruit.',
    coords: { x: 64, y: 17 },
    safetyScore: 4.9,
    cleanlinessScore: 4.7,
    communicationScore: 4.8,
    reviews: [
      {
        author: 'Hanna (Helsinki)',
        date: 'Nov 2026',
        text: 'The family dinner was unforgettable. I learned more about Azerbaijan in one evening than in a week of museums.',
      },
    ],
  },
  {
    id: 6,
    title: 'Female-only shared room in the center',
    hostName: 'Aysel',
    district: 'Sahil',
    roomPhoto: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=20',
    accepting: true,
    verified: true,
    verification: ['ID', 'Phone', 'Video', 'Address check'],
    womenHosted: true,
    guestsHosted: 12,
    countriesVisited: 16,
    rating: 5.0,
    reviewsCount: 12,
    responseTime: '~1.5 hrs',
    responseRate: 97,
    roomType: 'Shared room (female only)',
    pinLabel: 'Room',
    maxGuests: '1 female guest',
    privateRoom: false,
    noPets: true,
    teaOnly: true,
    languages: ['EN', 'AZ', 'TR'],
    amenities: ['Female-only room', 'Central location', 'Tea & sweets', 'Safe building'],
    aboutHost:
      "I'm a university lecturer and I specifically host solo women travelers. The room is female-only, the building has a doorman, and I'll walk you to the metro your first morning so you know the route.",
    homeRules:
      'Female guests only. No overnight visitors. The doorman logs all guests — this is for your safety.',
    localTips:
      'Sahil is the most central metro. The Boulevard is a 5-minute walk. The best bakery is on the side street behind the station.',
    coords: { x: 54, y: 58 },
    safetyScore: 5.0,
    cleanlinessScore: 5.0,
    communicationScore: 5.0,
    reviews: [
      {
        author: 'Nora (Dublin)',
        date: 'Dec 2026',
        text: "Aysel walked me to the metro on day one and checked in every evening. I've never felt safer in a new city.",
      },
    ],
  },
];

export const INITIAL_EVENTS: WalkEvent[] = [
  {
    id: 1,
    category: 'City Walk',
    filterGroup: 'walks',
    title: 'Evening walk in Icherisheher & tea at a caravanserai',
    date: 'Today, 18:30',
    meetingPoint: 'Maiden Tower entrance',
    metro: 'Icherisheher',
    organizer: 'Anar (local host)',
    organizerAvatar: 'https://i.pravatar.cc/150?img=11',
    organizerVerified: true,
    coverPhoto: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=900&q=80',
    fallbackGradient: 'from-amber-900 via-ochre to-stone-800',
    attendeeAvatars: [
      'https://i.pravatar.cc/100?img=32',
      'https://i.pravatar.cc/100?img=47',
      'https://i.pravatar.cc/100?img=53',
      'https://i.pravatar.cc/100?img=25',
    ],
    joinedCount: 4,
    maxCount: 7,
    joinedByMe: false,
    womenOnly: false,
    cost: 'Tea ≈ 3 AZN',
    desc: 'A relaxed stroll through the narrow alleys of the Old City to see the evening lights and warm up with traditional tea in an armudu glass.',
  },
  {
    id: 2,
    category: 'Shared Day Trip',
    filterGroup: 'dayTrips',
    title: 'Gobustan petroglyphs & mud volcanoes (carpool)',
    date: 'Tomorrow, 09:30',
    meetingPoint: 'Azneft Square',
    metro: 'Sahil',
    organizer: 'Kate (traveler)',
    organizerAvatar: 'https://i.pravatar.cc/150?img=24',
    organizerVerified: true,
    coverPhoto: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=900&q=80',
    fallbackGradient: 'from-amber-700 via-stone-600 to-amber-950',
    attendeeAvatars: [
      'https://i.pravatar.cc/100?img=24',
      'https://i.pravatar.cc/100?img=60',
    ],
    joinedCount: 2,
    maxCount: 4,
    joinedByMe: false,
    womenOnly: false,
    cost: 'Split driver ≈ 25 AZN',
    desc: 'Looking for 2 more travelers to split a driver for a half-day trip to the UNESCO rock art and the mud volcanoes. Back in Baku around 4 PM.',
  },
  {
    id: 3,
    category: 'Story Exchange',
    filterGroup: 'foodTea',
    title: 'Saturday breakfast & traveler roundtable',
    date: 'Saturday, 11:00',
    meetingPoint: 'Café on Nizami Street',
    metro: 'Sahil',
    organizer: 'Timur (local host)',
    organizerAvatar: 'https://i.pravatar.cc/150?img=12',
    organizerVerified: true,
    coverPhoto: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=900&q=80',
    fallbackGradient: 'from-orange-400 via-ochre to-stone-800',
    attendeeAvatars: [
      'https://i.pravatar.cc/100?img=12',
      'https://i.pravatar.cc/100?img=36',
      'https://i.pravatar.cc/100?img=41',
      'https://i.pravatar.cc/100?img=19',
      'https://i.pravatar.cc/100?img=68',
    ],
    joinedCount: 5,
    maxCount: 8,
    joinedByMe: false,
    womenOnly: false,
    cost: 'Breakfast ≈ 12 AZN',
    desc: 'Casual breakfast around a big table: swapping Caucasus itineraries, border tips, and stories from the road.',
  },
  {
    id: 4,
    category: "Women's Walk",
    filterGroup: 'walks',
    title: 'Women-only city walk + tea',
    date: 'Sunday, 10:00',
    meetingPoint: 'Fountain Square',
    metro: 'Sahil',
    organizer: 'Aysel (local host)',
    organizerAvatar: 'https://i.pravatar.cc/150?img=20',
    organizerVerified: true,
    coverPhoto: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=80',
    fallbackGradient: 'from-emerald-700 via-pine to-teal-950',
    attendeeAvatars: [
      'https://i.pravatar.cc/100?img=20',
      'https://i.pravatar.cc/100?img=44',
      'https://i.pravatar.cc/100?img=9',
    ],
    joinedCount: 3,
    maxCount: 6,
    joinedByMe: false,
    womenOnly: true,
    cost: 'Free — tea included',
    desc: "A calm morning walk for solo women travelers. We'll cover the Old City, the Boulevard, and the metro basics so you feel confident exploring alone.",
  },
  {
    id: 5,
    category: 'Tea Ceremony',
    filterGroup: 'foodTea',
    title: 'Çay at a local çayxana — how tea really works here',
    date: 'Friday, 17:00',
    meetingPoint: 'Narimanov çayxana',
    metro: 'Narimanov',
    organizer: 'Rashad (local host)',
    organizerAvatar: 'https://i.pravatar.cc/150?img=15',
    organizerVerified: true,
    coverPhoto: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=900&q=80',
    fallbackGradient: 'from-amber-800 via-ochre to-pine',
    attendeeAvatars: [
      'https://i.pravatar.cc/100?img=15',
      'https://i.pravatar.cc/100?img=33',
    ],
    joinedCount: 2,
    maxCount: 6,
    joinedByMe: false,
    womenOnly: false,
    cost: '≈ 4 AZN',
    desc: 'Learn the armudu glass, the lemon, the sugar cubes, and why no one rushes. A 45-minute introduction to the social ritual that opens every door in Azerbaijan.',
  },
  {
    id: 6,
    category: 'Sunset Walk',
    filterGroup: 'walks',
    title: 'Sunset walk at Highland Park & Flame Towers',
    date: 'Tomorrow, 17:45',
    meetingPoint: 'Baku Funicular lower station',
    metro: 'Icherisheher',
    organizer: 'Leyla (local host)',
    organizerAvatar: 'https://i.pravatar.cc/150?img=5',
    organizerVerified: true,
    coverPhoto: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=900&q=80',
    fallbackGradient: 'from-slate-900 via-ochre to-pine',
    attendeeAvatars: [
      'https://i.pravatar.cc/100?img=5',
      'https://i.pravatar.cc/100?img=28',
      'https://i.pravatar.cc/100?img=52',
      'https://i.pravatar.cc/100?img=14',
    ],
    joinedCount: 4,
    maxCount: 8,
    joinedByMe: false,
    womenOnly: false,
    cost: 'Free — panoramic views',
    desc: 'Climb the stone steps or hop on the funicular to Highland Park for golden hour over the Caspian Bay as the Flame Towers light up Baku.',
  },
];

export const INITIAL_TRIPS: TripPost[] = [
  {
    id: 'trip-kate',
    user: 'Kate (from Prague)',
    country: 'Czech Republic',
    avatar: 'https://i.pravatar.cc/150?img=24',
    stats: '19 countries visited • 12 host references',
    verified: true,
    route: 'Prague ➔ Baku ➔ Sheki',
    dates: 'Dec 24–28',
    month: 'Dec',
    nights: 4,
    travelFormat: 'Solo traveler',
    languages: ['EN', 'CS'],
    lookingFor: 'A couch or spare room for 2–3 nights in Baku, plus winter bus tips for heading to the mountains.',
    canShare: 'Czech coffee, English practice, and I cook a mean pasta for hosts.',
  },
  {
    id: 'trip-emre',
    user: 'Emre (from Istanbul)',
    country: 'Turkey',
    avatar: 'https://i.pravatar.cc/150?img=59',
    stats: '11 countries visited • 7 host references',
    verified: true,
    route: 'Istanbul ➔ Baku ➔ Quba',
    dates: 'Dec 29–Jan 2',
    month: 'Dec',
    nights: 4,
    travelFormat: 'Solo traveler',
    languages: ['TR', 'EN'],
    lookingFor: 'A welcoming home in Baku for New Year and advice on taking the morning marshrutka to Quba & Khinalug.',
    canShare: 'Traditional Turkish coffee, Istanbul foodie map, and street photography portraits.',
  },
  {
    id: 'trip-alex',
    user: 'Alex (from Warsaw)',
    country: 'Poland',
    avatar: 'https://i.pravatar.cc/150?img=53',
    stats: '27 countries visited • 18 host references',
    verified: true,
    route: 'Warsaw ➔ Baku ➔ Lankaran',
    dates: 'Jan 3–7',
    month: 'Jan',
    nights: 4,
    travelFormat: 'Solo traveler',
    languages: ['EN', 'PL', 'RU'],
    lookingFor: 'A quiet spot with Wi-Fi for a couple of nights and good company for a city walk.',
    canShare: 'Analog film portraits of your neighborhood and stories from overland travel in Asia.',
  },
  {
    id: 'trip-yuki',
    user: 'Yuki (from Tokyo)',
    country: 'Japan',
    avatar: 'https://i.pravatar.cc/150?img=32',
    stats: '14 countries visited • 9 host references',
    verified: true,
    route: 'Tokyo ➔ Istanbul ➔ Baku ➔ Tbilisi',
    dates: 'Jan 10–14',
    month: 'Jan',
    nights: 4,
    travelFormat: 'Solo traveler',
    languages: ['JA', 'EN'],
    lookingFor:
      'First time in Azerbaijan. Looking for a host who can explain the BakuKart metro card, the e-Visa arrival process, and where to find traditional çay.',
    canShare: 'Japanese green tea, origami postcards, and genuine curiosity about Silk Road history.',
  },
];
