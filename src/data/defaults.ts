import type { Barber, FixedBarberId, Service } from '../types';

export const BARBER_ADMINS: Record<string, FixedBarberId> = {
  'arefvozz@gmail.com': 'barber_aref',
  'sadecearef@gmail.com': 'barber_omer',
  'mraref00@gmail.com': 'barber_ali',
};

export const FIXED_BARBER_IDS: FixedBarberId[] = [
  'barber_aref',
  'barber_omer',
  'barber_ali',
];

export const LEGACY_BARBER_IDS = ['barber_kamran', 'barber_elvin', 'barber_tural'];

export const HERO_IMAGE = '/src/assets/images/hero_barber_shave_1796814903029.jpg';

export const BARBER_PHOTO_PRESETS = [
  {
    id: 'preset_1',
    label: 'Aref',
    src: '/src/assets/images/barber_kamran_1796814904539.jpg',
  },
  {
    id: 'preset_2',
    label: 'Ömər',
    src: '/src/assets/images/barber_elvin_1796814904564.jpg',
  },
  {
    id: 'preset_3',
    label: 'Əli',
    src: '/src/assets/images/barber_tural_1796814905063.jpg',
  },
  {
    id: 'preset_4',
    label: 'Salon',
    src: '/src/assets/images/hero_barber_shave_1796814903029.jpg',
  },
];

export const DEFAULT_SERVICES: Service[] = [
  {
    id: 'service_haircut',
    name: 'Saç Kəsimi',
    description:
      'Üz quruluşunuza uyğun fərdi konsultasiya, dəqiq qayçı və maşın kəsimi, yuyulma və yekun styling.',
    durationMin: 45,
    priceAzn: 25,
    categoryKey: 'haircut',
    imageUrl: '/src/assets/images/service_haircut_1796814903928.jpg',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'service_beard',
    name: 'Saqqal Düzümü',
    description:
      'Ülgüclə kontur işləmə, isti dəsmal kompressi, sakitləşdirici balzam və təbii yağlarla qulluq.',
    durationMin: 30,
    priceAzn: 18,
    categoryKey: 'beard',
    imageUrl: '/src/assets/images/service_beard_1796814903827.jpg',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'service_styling',
    name: 'Saç Düzümü',
    description:
      'Saçın yuyulması, qidalandırıcı tonik tətbiqi, fən ilə həcm və premium mat/parlaq məhsullarla düzüm.',
    durationMin: 30,
    priceAzn: 20,
    categoryKey: 'styling',
    imageUrl: '',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'service_premium',
    name: 'Premium Xidmət',
    description:
      'Saç kəsimi, saqqal memarlığı, buxar maskası, baş masajı və VIP qulluq paketi bir arada.',
    durationMin: 90,
    priceAzn: 55,
    categoryKey: 'premium',
    imageUrl: '',
    active: true,
    sortOrder: 4,
  },
];

export const DEFAULT_BARBERS: Barber[] = [
  {
    id: 'barber_aref',
    name: 'Aref',
    specialty: 'Skin Fade və Klassik Kəsim',
    experience: '8 il təcrübə',
    bio: 'Avropa barber akademiyası məzunu, dəqiq fade keçidləri və klassik kişi üslubu üzrə baş usta.',
    photoUrl: '/src/assets/images/barber_kamran_1796814904539.jpg',
    whatsappPhone: '+994505550001',
    email: 'arefvozz@gmail.com',
    active: true,
    sortOrder: 1,
    serviceIds: ['service_haircut', 'service_styling', 'service_premium'],
  },
  {
    id: 'barber_omer',
    name: 'Ömər',
    specialty: 'Müasir Saç Düzümü',
    experience: '6 il təcrübə',
    bio: 'Teksturalı kəsimlər, müasir styling və fərdi imic yaradılması üzrə aparıcı mütəxəssis.',
    photoUrl: '/src/assets/images/barber_elvin_1796814904564.jpg',
    whatsappPhone: '+994505550002',
    email: 'sadecearef@gmail.com',
    active: true,
    sortOrder: 2,
    serviceIds: ['service_haircut', 'service_beard', 'service_styling'],
  },
  {
    id: 'barber_ali',
    name: 'Əli',
    specialty: 'Saqqal Memarlığı və VIP Ritual',
    experience: '10 il təcrübə',
    bio: 'Ənənəvi ülgüc təraşı, buxar terapiyası və premium kişi qulluğu üzrə baş bərbər.',
    photoUrl: '/src/assets/images/barber_tural_1796814905063.jpg',
    whatsappPhone: '+994505550003',
    email: 'mraref00@gmail.com',
    active: true,
    sortOrder: 3,
    serviceIds: ['service_haircut', 'service_beard', 'service_premium'],
  },
];

export const AZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'İyun',
  'İyul',
  'Avqust',
  'Sentyabr',
  'Oktyabr',
  'Noyabr',
  'Dekabr',
];

export const AZ_WEEKDAYS_SHORT = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'];

export const WORKING_HOURS = [
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
];
