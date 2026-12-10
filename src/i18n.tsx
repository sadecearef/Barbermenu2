import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { BookingStatus } from './types';

export type LangCode = 'az' | 'tr' | 'en' | 'ru' | 'de' | 'fr';

export const LANGUAGES: {
  code: LangCode;
  short: string;
  label: string;
}[] = [
  { code: 'az', short: 'AZ', label: 'Azərbaycan' },
  { code: 'tr', short: 'TR', label: 'Türkçe' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'ru', short: 'RU', label: 'Русский' },
  { code: 'de', short: 'DE', label: 'Deutsch' },
  { code: 'fr', short: 'FR', label: 'Français' },
];

export interface Translations {
  // Navigation & Drawer
  menuOpen: string;
  menuClose: string;
  profile: string;
  mainMenu: string;
  reserveNow: string;
  addressLabel: string;
  addressValue: string;
  everyDay: string;
  sectionsLabel: string;
  infoLabel: string;
  languageLabel: string;
  navHome: string;
  navServices: string;
  navBarbers: string;
  navBooking: string;
  navProfile: string;
  navAdmin: string;
  navAbout: string;
  navGallery: string;
  navContact: string;
  signInRegister: string;
  accountAndBookings: string;
  signInShort: string;

  // Home Screen
  welcomePrefix: string;
  newSeason: string;
  heroTitle1: string;
  heroTitle2: string;
  heroDesc: string;
  proTeam: string;
  ourBarbers: string;
  barberCountUnit: string;
  cleanlinessTag: string;
  atmosphereTag: string;
  galleryHighlights: [string, string];

  // Services Screen
  serviceCatalog: string;
  allServices: string;
  servicesSubtitle: string;
  minutes: string;
  selectBtn: string;

  // Barbers Screen
  barbersSubtitle: string;
  barberServicesLabel: string;
  bookWithBarberBtn: string;
  noBarberServices: string;

  // Booking Screen
  onlineBooking: string;
  bookingTitle: string;
  step1Barber: string;
  step2Service: string;
  step3Date: string;
  step4Time: string;
  step5Confirm: string;
  prevMonth: string;
  nextMonth: string;
  checkingSlots: string;
  slotFull: string;
  phoneOptional: string;
  notesOptional: string;
  notesPlaceholder: string;
  submittingBooking: string;
  confirmBookingBtn: string;
  confirmedBadge: string;
  bookingAccepted: string;
  bookingAcceptedDesc: string;
  serviceLabel: string;
  barberLabel: string;
  dateTimeLabel: string;
  priceLabel: string;
  viewMyBookings: string;
  newBooking: string;
  errSelectServiceBarber: string;
  errSelectDate: string;
  errSelectTime: string;
  errSmsRequiredBooking: string;
  errBookingFailed: string;
  authModalSubtitle: string;
  smsRequiredTitle: string;
  smsRequiredHint: string;
  sendWhatsappNotifyBtn: string;
  whatsappHint: string;
  whatsappReplyBtn: string;
  whatsappNoNumber: string;

  // Auth & SMS Verification
  authLoginTitle: string;
  authRegisterTitle: string;
  authSmsTitle: string;
  authDefaultSubtitle: string;
  tabSms: string;
  tabLogin: string;
  tabRegister: string;
  continueGoogle: string;
  orDivider: string;
  fullNamePlaceholder: string;
  phonePlaceholder: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  smsCodePlaceholder: string;
  sendSmsBtn: string;
  sendingSmsBtn: string;
  verifySmsBtn: string;
  verifyingSmsBtn: string;
  changeNumberBtn: string;
  resendSmsBtn: string;
  smsSentHint: string;
  smsInfoNote: string;
  waitBtn: string;
  completeRegBtn: string;
  errEnterEmailPass: string;
  errEnterName: string;
  errEnterPhone: string;
  errEnterSmsCode: string;
  errInvalidEmail: string;
  errWrongCreds: string;
  errEmailUsed: string;
  errWeakPass: string;
  errPopupClosed: string;
  errOpNotAllowed: string;
  errInvalidPhone: string;
  errInvalidOtp: string;
  errOtpExpired: string;
  errTooManyReq: string;
  errPhoneBilling: string;
  errAuthGeneric: string;

  // Profile & SMS Verification Card
  profileAuthSubtitle: string;
  logoutBtn: string;
  phoneInputPlaceholder: string;
  saveBtn: string;
  savedMsg: string;
  smsStatusLabel: string;
  smsVerifiedBadge: string;
  smsUnverifiedBadge: string;
  verifyViaSmsBtn: string;
  changePhoneSmsBtn: string;
  phoneSmsOnlyHint: string;
  cancelBtn: string;
  upcomingBookings: string;
  noActiveBookings: string;
  pastBookings: string;
  cancellingBtn: string;
  adminEmailVerifyPrompt: string;
  sendVerifyEmailBtn: string;
  checkBtn: string;
  verifyEmailSent: string;
  verifyEmailErr: string;
  openAdminPanel: string;
  backToMyBookings: string;
  statusLabels: Record<BookingStatus, string>;

  // Secondary Pages
  goBack: string;
  ourStory: string;
  aboutP1: string;
  aboutP2: string;
  yearsExpStat: string;
  masterBarbersStat: string;
  sterileCareStat: string;
  contactUs: string;
  contactDetails: string;
  phoneLabel: string;
  emailLabel: string;
  workingHoursLabel: string;
  gallerySubtitle: string;

  // Admin Panel
  adminPanelTitle: string;
  adminPanelDesc: string;
  syncBtn: string;
  adminBookingsTab: string;
  adminBarbersTab: string;
  adminServicesTab: string;
  filterAll: string;
  noBookingsFound: string;
  confirmBtn: string;
  completedBtn: string;

  // Calendar
  months: string[];
  weekdaysShort: string[];
}

const TRANSLATIONS: Record<LangCode, Translations> = {
  az: {
    menuOpen: 'Menyunu aç',
    menuClose: 'Menyunu bağla',
    profile: 'Profil',
    mainMenu: 'Əsas menyu',
    reserveNow: 'Rezervasiya Et',
    addressLabel: 'Ünvan',
    addressValue: 'Bakı şəh., Nizami küç. 48',
    everyDay: 'Hər gün',
    sectionsLabel: 'Bölmələr',
    infoLabel: 'Məlumat',
    languageLabel: 'Dil seçimi',
    navHome: 'Əsas Səhifə',
    navServices: 'Xidmətlər',
    navBarbers: 'Ustalar',
    navBooking: 'Rezervasiya',
    navProfile: 'Profilim',
    navAdmin: 'Admin Panel',
    navAbout: 'Haqqımızda',
    navGallery: 'Qalereya',
    navContact: 'Əlaqə',
    signInRegister: 'Giriş / Qeydiyyat',
    accountAndBookings: 'Hesab və sifarişlər',
    signInShort: 'Daxil olun',

    welcomePrefix: 'Xoş gəldiniz',
    newSeason: 'YENİ MÖVSÜM',
    heroTitle1: 'Klassik Kəsim &',
    heroTitle2: 'VIP Baxım',
    heroDesc: 'İlk gəlişdə buxarlı isti dəsmal və italyan saqqal yağı baxımı hədiyyə.',
    proTeam: 'PEŞƏKAR KOMANDA',
    ourBarbers: 'Ustalarımız',
    barberCountUnit: 'Usta',
    cleanlinessTag: 'SƏLİQƏ',
    atmosphereTag: 'ATMOSFER',
    galleryHighlights: ['Dəqiq Fade Kəsimi', 'Memarlıq Saqqal Düzümü'],

    serviceCatalog: 'XİDMƏT KATALOQU',
    allServices: 'Bütün Xidmətlər',
    servicesSubtitle: 'İstədiyiniz xidməti seçərək uyğun usta və vaxt təyin edə bilərsiniz.',
    minutes: 'dəqiqə',
    selectBtn: 'Seç',

    barbersSubtitle: 'Ustanı seçin və yalnız onun göstərdiyi xidmətlərlə tanış olun.',
    barberServicesLabel: 'Ustanın Xidmətləri',
    bookWithBarberBtn: 'Bu usta ilə rezerv et',
    noBarberServices: 'Bu usta üçün aktiv xidmət tapılmadı.',

    onlineBooking: 'ONLAYN RANDEVU',
    bookingTitle: 'Rezervasiya',
    step1Barber: '1. Usta Seçimi',
    step2Service: '2. Ustanın Xidmətləri',
    step3Date: '3. Tarix Seçimi',
    step4Time: '4. Saat Seçimi',
    step5Confirm: '5. Təsdiq və Qeydlər',
    prevMonth: 'Əvvəlki ay',
    nextMonth: 'Növbəti ay',
    checkingSlots: 'Yoxlanılır...',
    slotFull: 'Dolu',
    phoneOptional: 'Əlaqə nömrəsi (istəyə bağlı)',
    notesOptional: 'Əlavə qeyd (istəyə bağlı)',
    notesPlaceholder: 'Stil və ya xüsusi istəyiniz varsa qeyd edin...',
    submittingBooking: 'Rezervasiya edilir...',
    confirmBookingBtn: 'Rezervasiya Et',
    confirmedBadge: 'TƏSDİQLƏNDİ',
    bookingAccepted: 'Rezervasiyanız Qəbul Edildi',
    bookingAcceptedDesc: 'Randevunuz sistemə qeyd edildi. Profil bölməsindən statusu izləyə bilərsiniz.',
    serviceLabel: 'Xidmət',
    barberLabel: 'Bərbər',
    dateTimeLabel: 'Tarix və Saat',
    priceLabel: 'Qiymət',
    viewMyBookings: 'Rezervasiyalarıma Bax',
    newBooking: 'Yeni Rezervasiya Et',
    errSelectServiceBarber: 'Zəhmət olmasa xidmət və usta seçin.',
    errSelectDate: 'Zəhmət olmasa tarix seçin.',
    errSelectTime: 'Zəhmət olmasa saat seçin.',
    errSmsRequiredBooking: 'Rezervasiya etmək üçün nömrənizi SMS ilə təsdiqləməlisiniz.',
    errBookingFailed: 'Rezervasiya alınmadı.',
    authModalSubtitle: 'Rezervasiyanı tamamlamaq üçün SMS, Google və ya e-poçt ilə daxil olun.',
    smsRequiredTitle: 'SMS Təsdiqi Vacibdir',
    smsRequiredHint: 'Randevunu təsdiqləmək üçün mobil nömrənizi SMS kodu ilə doğrulayın.',
    sendWhatsappNotifyBtn: 'WhatsApp ilə Ustaya Bildiriş Göndər',
    whatsappHint: 'Ustanın rezervasiyanızı dərhal görməsi və təsdiqləməsi üçün WhatsApp bildirişi göndərin.',
    whatsappReplyBtn: 'WhatsApp-da Yaz',
    whatsappNoNumber: 'Bu usta üçün WhatsApp nömrəsi hələ qeyd edilməyib.',

    authLoginTitle: 'Hesaba Giriş',
    authRegisterTitle: 'Qeydiyyat',
    authSmsTitle: 'SMS Doğrulama',
    authDefaultSubtitle: 'Rezervasiya etmək və randevularınızı idarə etmək üçün daxil olun.',
    tabSms: 'SMS',
    tabLogin: 'Giriş',
    tabRegister: 'Qeydiyyat',
    continueGoogle: 'Google ilə davam et',
    orDivider: 'və ya',
    fullNamePlaceholder: 'Ad və Soyad',
    phonePlaceholder: '+994 50 000 00 00',
    emailPlaceholder: 'E-poçt ünvanı',
    passwordPlaceholder: 'Şifrə (min. 6 simvol)',
    smsCodePlaceholder: '6 rəqəmli SMS kodu',
    sendSmsBtn: 'SMS Kodu Göndər',
    sendingSmsBtn: 'SMS göndərilir...',
    verifySmsBtn: 'Təsdiqlə və Daxil Ol',
    verifyingSmsBtn: 'Yoxlanılır...',
    changeNumberBtn: 'Nömrəni dəyiş',
    resendSmsBtn: 'Yenidən göndər',
    smsSentHint: 'Təsdiq kodu bu nömrəyə göndərildi:',
    smsInfoNote: 'Nömrənizi ölkə kodu ilə daxil edin (məs: +994501234567).',
    waitBtn: 'Gözləyin...',
    completeRegBtn: 'Qeydiyyatı tamamla',
    errEnterEmailPass: 'E-poçt və şifrə daxil edin.',
    errEnterName: 'Ad və soyadınızı daxil edin.',
    errEnterPhone: 'Telefon nömrəsini ölkə kodu ilə (+...) daxil edin.',
    errEnterSmsCode: 'SMS ilə gələn 6 rəqəmli kodu daxil edin.',
    errInvalidEmail: 'E-poçt ünvanı düzgün formatda deyil.',
    errWrongCreds: 'E-poçt və ya şifrə yanlışdır.',
    errEmailUsed: 'Bu e-poçt ünvanı artıq qeydiyyatdan keçib.',
    errWeakPass: 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.',
    errPopupClosed: 'Google giriş pəncərəsi bağlandı.',
    errOpNotAllowed: 'Bu giriş metodu Firebase Console-da aktiv edilməlidir.',
    errInvalidPhone: 'Telefon nömrəsi formatı düzgün deyil (məs: +994501234567).',
    errInvalidOtp: 'Daxil etdiyiniz SMS kodu yanlışdır.',
    errOtpExpired: 'SMS kodunun müddəti bitib. Yenidən göndərin.',
    errTooManyReq: 'Çox sayda cəhd edildi. Bir az sonra yenidən yoxlayın.',
    errPhoneBilling: 'Real SMS göndərişi üçün Firebase Layihəsində Phone Auth / Blaze planı aktiv olmalıdır.',
    errAuthGeneric: 'Doğrulama zamanı xəta baş verdi. Yenidən cəhd edin.',

    profileAuthSubtitle: 'Profilinizi, rezervasiyalarınızı görmək və SMS ilə daxil olmaq üçün seçin.',
    logoutBtn: 'Çıxış',
    phoneInputPlaceholder: 'Telefon nömrəsi (+994...)',
    saveBtn: 'Yadda saxla',
    savedMsg: 'Məlumat yeniləndi',
    smsStatusLabel: 'Telefon Doğrulaması',
    smsVerifiedBadge: 'SMS Təsdiqlənib',
    smsUnverifiedBadge: 'Təsdiqlənməyib',
    verifyViaSmsBtn: 'SMS ilə Təsdiqlə',
    changePhoneSmsBtn: 'Nömrəni SMS ilə Dəyiş',
    phoneSmsOnlyHint: 'Telefon nömrəsi yalnız SMS kodu təsdiqləndikdən sonra hesabda qeyd olunur.',
    cancelBtn: 'Ləğv Et',
    upcomingBookings: 'Gələcək Rezervasiyalarım',
    noActiveBookings: 'Hazırda aktiv rezervasiyanız yoxdur.',
    pastBookings: 'Keçmiş Rezervasiyalar',
    cancellingBtn: 'Ləğv edilir...',
    adminEmailVerifyPrompt: 'Admin panelinə giriş üçün e-poçt ünvanınız təsdiqlənməlidir.',
    sendVerifyEmailBtn: 'Təsdiq məktubu göndər',
    checkBtn: 'Yoxla',
    verifyEmailSent: 'Təsdiq məktubu göndərildi. Poçtunuzu yoxlayın.',
    verifyEmailErr: 'Məktub göndərilərkən xəta baş verdi.',
    openAdminPanel: 'Admin Panelini Aç',
    backToMyBookings: 'Müştəri Rezervasiyalarına Qayıt',
    statusLabels: {
      pending: 'Gözləyir',
      confirmed: 'Təsdiqlənib',
      cancelled: 'Ləğv edilib',
      completed: 'Tamamlanıb',
    },

    goBack: 'Geri Qayıt',
    ourStory: 'BİZİM HEKAYƏMİZ',
    aboutP1: 'Barber Club — Bakının mərkəzində klassik kişi bərbərliyi ənənəsini müasir dəqiqliklə birləşdirən premium kişi baxım salonudur.',
    aboutP2: 'Hər bir kəsim üz quruluşu və saç teksturasına əsasən fərdi planlanır. Steril alətlər, premium kosmetika və təcrübəli ustalarımızla xidmətinizdəyik.',
    yearsExpStat: 'İl təcrübə',
    masterBarbersStat: 'Baş usta',
    sterileCareStat: 'Steril qulluq',
    contactUs: 'BİZİMLƏ ƏLAQƏ',
    contactDetails: 'Əlaqə Məlumatları',
    phoneLabel: 'Telefon',
    emailLabel: 'E-poçt',
    workingHoursLabel: 'İş Saatları',
    gallerySubtitle: 'Salonumuzdan seçilmiş işlər və ustalarımız.',

    adminPanelTitle: 'Admin İdarəetmə Paneli',
    adminPanelDesc: 'Bütün rezervasiya, usta və xidmətlərə nəzarət',
    syncBtn: 'Sinxronlaşdır',
    adminBookingsTab: 'Rezervasiyalar',
    adminBarbersTab: 'Bərbərlər',
    adminServicesTab: 'Xidmətlər',
    filterAll: 'Hamısı',
    noBookingsFound: 'Bu filtrə uyğun rezervasiya tapılmadı.',
    confirmBtn: 'Təsdiqlə',
    completedBtn: 'Tamamlandı',

    months: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'],
    weekdaysShort: ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'],
  },

  tr: {
    menuOpen: 'Menüyü aç',
    menuClose: 'Menüyü kapat',
    profile: 'Profil',
    mainMenu: 'Ana menü',
    reserveNow: 'Randevu Al',
    addressLabel: 'Adres',
    addressValue: 'Bakü, Nizami Cad. 48',
    everyDay: 'Her gün',
    sectionsLabel: 'Bölümler',
    infoLabel: 'Bilgi',
    languageLabel: 'Dil Seçimi',
    navHome: 'Ana Sayfa',
    navServices: 'Hizmetler',
    navBarbers: 'Ustalar',
    navBooking: 'Rezervasyon',
    navProfile: 'Profilim',
    navAdmin: 'Admin Paneli',
    navAbout: 'Hakkımızda',
    navGallery: 'Galeri',
    navContact: 'İletişim',
    signInRegister: 'Giriş / Kayıt',
    accountAndBookings: 'Hesap ve randevular',
    signInShort: 'Giriş yap',

    welcomePrefix: 'Hoş geldiniz',
    newSeason: 'YENİ SEZON',
    heroTitle1: 'Klasik Kesim &',
    heroTitle2: 'VIP Bakım',
    heroDesc: 'İlk ziyaretinizde buharlı sıcak havlu ve İtalyan sakal yağı bakımı hediye.',
    proTeam: 'PROFESYONEL EKİP',
    ourBarbers: 'Ustalarımız',
    barberCountUnit: 'Usta',
    cleanlinessTag: 'TİTİZLİK',
    atmosphereTag: 'ATMOSFER',
    galleryHighlights: ['Kusursuz Fade Kesim', 'Sakal Tasarımı'],

    serviceCatalog: 'HİZMET KATALOĞU',
    allServices: 'Tüm Hizmetler',
    servicesSubtitle: 'İstediğiniz hizmeti seçerek uygun usta ve saat belirleyebilirsiniz.',
    minutes: 'dakika',
    selectBtn: 'Seç',

    barbersSubtitle: 'Bir usta seçerek yalnızca o ustanın sunduğu hizmetleri görün.',
    barberServicesLabel: 'Ustanın Hizmetleri',
    bookWithBarberBtn: 'Bu ustayla randevu al',
    noBarberServices: 'Bu usta için aktif hizmet bulunamadı.',

    onlineBooking: 'ONLINE RANDEVU',
    bookingTitle: 'Rezervasyon',
    step1Barber: '1. Usta Seçimi',
    step2Service: '2. Ustanın Hizmetleri',
    step3Date: '3. Tarih Seçimi',
    step4Time: '4. Saat Seçimi',
    step5Confirm: '5. Onay ve Notlar',
    prevMonth: 'Önceki ay',
    nextMonth: 'Sonraki ay',
    checkingSlots: 'Kontrol ediliyor...',
    slotFull: 'Dolu',
    phoneOptional: 'Telefon numarası (isteğe bağlı)',
    notesOptional: 'Ek not (isteğe bağlı)',
    notesPlaceholder: 'Stil veya özel isteğiniz varsa belirtin...',
    submittingBooking: 'Rezerve ediliyor...',
    confirmBookingBtn: 'Randevu Al',
    confirmedBadge: 'ONAYLANDI',
    bookingAccepted: 'Randevunuz Alındı',
    bookingAcceptedDesc: 'Randevunuz kaydedildi. Profil bölümünden durumu takip edebilirsiniz.',
    serviceLabel: 'Hizmet',
    barberLabel: 'Berber',
    dateTimeLabel: 'Tarih ve Saat',
    priceLabel: 'Ücret',
    viewMyBookings: 'Randevularıma Bak',
    newBooking: 'Yeni Randevu Al',
    errSelectServiceBarber: 'Lütfen hizmet ve usta seçin.',
    errSelectDate: 'Lütfen tarih seçin.',
    errSelectTime: 'Lütfen saat seçin.',
    errSmsRequiredBooking: 'Rezervasyon için numaranızı SMS ile doğrulamanız zorunludur.',
    errBookingFailed: 'Rezervasyon oluşturulamadı.',
    authModalSubtitle: 'Randevuyu tamamlamak için SMS, Google veya e-posta ile giriş yapın.',
    smsRequiredTitle: 'SMS Doğrulaması Zorunlu',
    smsRequiredHint: 'Randevuyu tamamlamak için telefon numaranızı SMS koduyla doğrulayın.',
    sendWhatsappNotifyBtn: 'WhatsApp ile Ustaya Bildir',
    whatsappHint: 'Ustanın randevunuzu hızlıca onaylaması için WhatsApp bildirimi gönderin.',
    whatsappReplyBtn: 'WhatsApp ile Yaz',
    whatsappNoNumber: 'Bu usta için henüz WhatsApp numarası eklenmemiş.',

    authLoginTitle: 'Hesaba Giriş',
    authRegisterTitle: 'Kayıt Ol',
    authSmsTitle: 'SMS Doğrulama',
    authDefaultSubtitle: 'Randevu almak ve işlemlerinizi yönetmek için giriş yapın.',
    tabSms: 'SMS',
    tabLogin: 'Giriş',
    tabRegister: 'Kayıt',
    continueGoogle: 'Google ile devam et',
    orDivider: 'veya',
    fullNamePlaceholder: 'Ad ve Soyad',
    phonePlaceholder: '+90 555 000 00 00',
    emailPlaceholder: 'E-posta adresi',
    passwordPlaceholder: 'Şifre (en az 6 karakter)',
    smsCodePlaceholder: '6 haneli SMS kodu',
    sendSmsBtn: 'SMS Kodu Gönder',
    sendingSmsBtn: 'SMS gönderiliyor...',
    verifySmsBtn: 'Doğrula ve Giriş Yap',
    verifyingSmsBtn: 'Doğrulanıyor...',
    changeNumberBtn: 'Numarayı değiştir',
    resendSmsBtn: 'Tekrar gönder',
    smsSentHint: 'Doğrulama kodu bu numaraya gönderildi:',
    smsInfoNote: 'Numaranızı ülke koduyla girin (örn: +905551234567).',
    waitBtn: 'Bekleyin...',
    completeRegBtn: 'Kaydı tamamla',
    errEnterEmailPass: 'E-posta ve şifre girin.',
    errEnterName: 'Ad ve soyadınızı girin.',
    errEnterPhone: 'Telefon numaranızı ülke koduyla (+...) girin.',
    errEnterSmsCode: 'SMS ile gelen 6 haneli kodu girin.',
    errInvalidEmail: 'E-posta adresi geçersiz.',
    errWrongCreds: 'E-posta veya şifre hatalı.',
    errEmailUsed: 'Bu e-posta adresi zaten kayıtlı.',
    errWeakPass: 'Şifre en az 6 karakter olmalıdır.',
    errPopupClosed: 'Google giriş penceresi kapatıldı.',
    errOpNotAllowed: 'Bu giriş yöntemi Firebase Console üzerinden etkinleştirilmelidir.',
    errInvalidPhone: 'Telefon formatı geçersiz (örn: +905551234567).',
    errInvalidOtp: 'Girdiğiniz SMS kodu hatalı.',
    errOtpExpired: 'SMS kodunun süresi doldu. Tekrar gönderin.',
    errTooManyReq: 'Çok fazla deneme yapıldı. Lütfen biraz sonra deneyin.',
    errPhoneBilling: 'Gerçek SMS gönderimi için Firebase Projesinde Phone Auth aktif olmalıdır.',
    errAuthGeneric: 'Doğrulama sırasında hata oluştu. Tekrar deneyin.',

    profileAuthSubtitle: 'Profilinizi, randevularınızı görmek ve SMS ile giriş yapmak için seçin.',
    logoutBtn: 'Çıkış',
    phoneInputPlaceholder: 'Telefon numarası (+90 / +994...)',
    saveBtn: 'Kaydet',
    savedMsg: 'Bilgiler güncellendi',
    smsStatusLabel: 'Telefon Doğrulaması',
    smsVerifiedBadge: 'SMS Doğrulandı',
    smsUnverifiedBadge: 'Doğrulanmadı',
    verifyViaSmsBtn: 'SMS ile Doğrula',
    changePhoneSmsBtn: 'Numarayı SMS ile Değiştir',
    phoneSmsOnlyHint: 'Telefon numarası yalnızca SMS kodu doğrulandıktan sonra kaydedilir.',
    cancelBtn: 'İptal Et',
    upcomingBookings: 'Gelecek Randevularım',
    noActiveBookings: 'Şu anda aktif randevunuz bulunmuyor.',
    pastBookings: 'Geçmiş Randevular',
    cancellingBtn: 'İptal ediliyor...',
    adminEmailVerifyPrompt: 'Admin paneline giriş için e-posta adresiniz doğrulanmalıdır.',
    sendVerifyEmailBtn: 'Doğrulama maili gönder',
    checkBtn: 'Kontrol et',
    verifyEmailSent: 'Doğrulama bağlantısı gönderildi.',
    verifyEmailErr: 'E-posta gönderilirken hata oluştu.',
    openAdminPanel: 'Admin Panelini Aç',
    backToMyBookings: 'Müşteri Randevularına Dön',
    statusLabels: {
      pending: 'Bekliyor',
      confirmed: 'Onaylandı',
      cancelled: 'İptal edildi',
      completed: 'Tamamlandı',
    },

    goBack: 'Geri Dön',
    ourStory: 'HİKAYEMİZ',
    aboutP1: 'Barber Club — Bakü merkezinde klasik erkek berberliği geleneğini modern ustalıkla birleştiren seçkin bakım salonudur.',
    aboutP2: 'Her kesim yüz yapısına ve saç dokusuna göre özel planlanır. Steril ekipmanlar ve deneyimli ustalarla hizmetinizdeyiz.',
    yearsExpStat: 'Yıl deneyim',
    masterBarbersStat: 'Baş usta',
    sterileCareStat: 'Steril bakım',
    contactUs: 'BİZE ULAŞIN',
    contactDetails: 'İletişim Bilgileri',
    phoneLabel: 'Telefon',
    emailLabel: 'E-posta',
    workingHoursLabel: 'Çalışma Saatleri',
    gallerySubtitle: 'Salonumuzdan seçilmiş çalışmalar ve ustalarımız.',

    adminPanelTitle: 'Admin Yönetim Paneli',
    adminPanelDesc: 'Tüm randevu, usta ve hizmet yönetimi',
    syncBtn: 'Senkronize Et',
    adminBookingsTab: 'Randevular',
    adminBarbersTab: 'Berberler',
    adminServicesTab: 'Hizmetler',
    filterAll: 'Tümü',
    noBookingsFound: 'Bu filtreye uygun randevu bulunamadı.',
    confirmBtn: 'Onayla',
    completedBtn: 'Tamamlandı',

    months: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
    weekdaysShort: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
  },

  en: {
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    profile: 'Profile',
    mainMenu: 'Main menu',
    reserveNow: 'Book Appointment',
    addressLabel: 'Address',
    addressValue: '48 Nizami St, Baku',
    everyDay: 'Daily',
    sectionsLabel: 'Sections',
    infoLabel: 'Info',
    languageLabel: 'Language',
    navHome: 'Home',
    navServices: 'Services',
    navBarbers: 'Barbers',
    navBooking: 'Booking',
    navProfile: 'My Profile',
    navAdmin: 'Admin Panel',
    navAbout: 'About Us',
    navGallery: 'Gallery',
    navContact: 'Contact',
    signInRegister: 'Sign In / Register',
    accountAndBookings: 'Account & bookings',
    signInShort: 'Sign in',

    welcomePrefix: 'Welcome',
    newSeason: 'NEW SEASON',
    heroTitle1: 'Classic Cut &',
    heroTitle2: 'VIP Grooming',
    heroDesc: 'Complimentary hot towel steam and Italian beard oil care on your first visit.',
    proTeam: 'MASTER TEAM',
    ourBarbers: 'Our Barbers',
    barberCountUnit: 'Barbers',
    cleanlinessTag: 'PRECISION',
    atmosphereTag: 'LOUNGE',
    galleryHighlights: ['Precision Skin Fade', 'Sculpted Beard Styling'],

    serviceCatalog: 'SERVICE MENU',
    allServices: 'All Services',
    servicesSubtitle: 'Choose a service to pick your preferred barber and time slot.',
    minutes: 'min',
    selectBtn: 'Select',

    barbersSubtitle: 'Select a master barber to view their dedicated services.',
    barberServicesLabel: 'Barber Services',
    bookWithBarberBtn: 'Book with this barber',
    noBarberServices: 'No active services assigned to this barber.',

    onlineBooking: 'ONLINE BOOKING',
    bookingTitle: 'Appointment',
    step1Barber: '1. Select Barber',
    step2Service: '2. Barber Services',
    step3Date: '3. Select Date',
    step4Time: '4. Select Time',
    step5Confirm: '5. Confirm & Notes',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    checkingSlots: 'Checking...',
    slotFull: 'Booked',
    phoneOptional: 'Phone number (optional)',
    notesOptional: 'Notes (optional)',
    notesPlaceholder: 'Share style preferences or special requests...',
    submittingBooking: 'Booking...',
    confirmBookingBtn: 'Confirm Booking',
    confirmedBadge: 'CONFIRMED',
    bookingAccepted: 'Booking Confirmed',
    bookingAcceptedDesc: 'Your appointment is scheduled. Track its status anytime in your profile.',
    serviceLabel: 'Service',
    barberLabel: 'Barber',
    dateTimeLabel: 'Date & Time',
    priceLabel: 'Price',
    viewMyBookings: 'View My Bookings',
    newBooking: 'Book Another',
    errSelectServiceBarber: 'Please select both a service and a barber.',
    errSelectDate: 'Please select a date.',
    errSelectTime: 'Please select a time slot.',
    errSmsRequiredBooking: 'SMS phone verification is required to complete a booking.',
    errBookingFailed: 'Could not complete booking.',
    authModalSubtitle: 'Sign in with SMS, Google, or email to confirm your booking.',
    smsRequiredTitle: 'SMS Verification Required',
    smsRequiredHint: 'Verify your phone number via SMS to confirm your appointment.',
    sendWhatsappNotifyBtn: 'Notify Barber on WhatsApp',
    whatsappHint: 'Send a WhatsApp message so your barber can confirm your appointment right away.',
    whatsappReplyBtn: 'Message on WhatsApp',
    whatsappNoNumber: 'No WhatsApp number configured for this barber yet.',

    authLoginTitle: 'Sign In',
    authRegisterTitle: 'Create Account',
    authSmsTitle: 'SMS Verification',
    authDefaultSubtitle: 'Sign in to schedule appointments and manage your bookings.',
    tabSms: 'SMS',
    tabLogin: 'Sign In',
    tabRegister: 'Register',
    continueGoogle: 'Continue with Google',
    orDivider: 'or',
    fullNamePlaceholder: 'Full Name',
    phonePlaceholder: '+994 50 000 00 00',
    emailPlaceholder: 'Email address',
    passwordPlaceholder: 'Password (min. 6 chars)',
    smsCodePlaceholder: '6-digit SMS code',
    sendSmsBtn: 'Send SMS Code',
    sendingSmsBtn: 'Sending SMS...',
    verifySmsBtn: 'Verify & Sign In',
    verifyingSmsBtn: 'Verifying...',
    changeNumberBtn: 'Change number',
    resendSmsBtn: 'Resend code',
    smsSentHint: 'Verification code sent to:',
    smsInfoNote: 'Enter your phone number with country code (e.g. +994501234567).',
    waitBtn: 'Please wait...',
    completeRegBtn: 'Complete Registration',
    errEnterEmailPass: 'Please enter email and password.',
    errEnterName: 'Please enter your full name.',
    errEnterPhone: 'Enter phone number with country code (+...).',
    errEnterSmsCode: 'Enter the 6-digit SMS verification code.',
    errInvalidEmail: 'Invalid email address format.',
    errWrongCreds: 'Incorrect email or password.',
    errEmailUsed: 'This email is already registered.',
    errWeakPass: 'Password must be at least 6 characters.',
    errPopupClosed: 'Google sign-in popup was closed.',
    errOpNotAllowed: 'This sign-in provider must be enabled in Firebase Console.',
    errInvalidPhone: 'Invalid phone number format (e.g. +994501234567).',
    errInvalidOtp: 'The SMS verification code is incorrect.',
    errOtpExpired: 'SMS code expired. Please request a new one.',
    errTooManyReq: 'Too many attempts. Please try again shortly.',
    errPhoneBilling: 'Phone Auth requires SMS billing/quota enabled in Firebase Console.',
    errAuthGeneric: 'Verification failed. Please try again.',

    profileAuthSubtitle: 'Sign in via SMS, Google, or email to manage your bookings.',
    logoutBtn: 'Sign Out',
    phoneInputPlaceholder: 'Phone number (+...)',
    saveBtn: 'Save',
    savedMsg: 'Updated',
    smsStatusLabel: 'Phone Verification',
    smsVerifiedBadge: 'SMS Verified',
    smsUnverifiedBadge: 'Not Verified',
    verifyViaSmsBtn: 'Verify via SMS',
    changePhoneSmsBtn: 'Change via SMS',
    phoneSmsOnlyHint: 'Your phone number is saved only after confirming the SMS code.',
    cancelBtn: 'Cancel',
    upcomingBookings: 'Upcoming Bookings',
    noActiveBookings: 'You have no active bookings yet.',
    pastBookings: 'Past Bookings',
    cancellingBtn: 'Cancelling...',
    adminEmailVerifyPrompt: 'Your email must be verified to access the admin panel.',
    sendVerifyEmailBtn: 'Send Verification Email',
    checkBtn: 'Check',
    verifyEmailSent: 'Verification email sent. Check your inbox.',
    verifyEmailErr: 'Could not send verification email.',
    openAdminPanel: 'Open Admin Panel',
    backToMyBookings: 'Back to My Bookings',
    statusLabels: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      cancelled: 'Cancelled',
      completed: 'Completed',
    },

    goBack: 'Go Back',
    ourStory: 'OUR STORY',
    aboutP1: 'Barber Club is a modern grooming lounge in central Baku combining classic barbershop craft with contemporary precision.',
    aboutP2: 'Every haircut is tailored to face shape and hair texture using sterile tools, premium cosmetics, and seasoned master barbers.',
    yearsExpStat: 'Years exp.',
    masterBarbersStat: 'Master barbers',
    sterileCareStat: 'Sterile care',
    contactUs: 'CONTACT US',
    contactDetails: 'Contact Information',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    workingHoursLabel: 'Hours',
    gallerySubtitle: 'Selected cuts and moments from our studio.',

    adminPanelTitle: 'Admin Control Panel',
    adminPanelDesc: 'Manage all bookings, barbers, and services',
    syncBtn: 'Sync',
    adminBookingsTab: 'Bookings',
    adminBarbersTab: 'Barbers',
    adminServicesTab: 'Services',
    filterAll: 'All',
    noBookingsFound: 'No bookings match this filter.',
    confirmBtn: 'Confirm',
    completedBtn: 'Complete',

    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },

  ru: {
    menuOpen: 'Открыть меню',
    menuClose: 'Закрыть меню',
    profile: 'Профиль',
    mainMenu: 'Главное меню',
    reserveNow: 'Записаться',
    addressLabel: 'Адрес',
    addressValue: 'Баку, ул. Низами 48',
    everyDay: 'Ежедневно',
    sectionsLabel: 'Разделы',
    infoLabel: 'Информация',
    languageLabel: 'Выбор языка',
    navHome: 'Главная',
    navServices: 'Услуги',
    navBarbers: 'Мастера',
    navBooking: 'Запись',
    navProfile: 'Профиль',
    navAdmin: 'Админ-панель',
    navAbout: 'О нас',
    navGallery: 'Галерея',
    navContact: 'Контакты',
    signInRegister: 'Вход / Регистрация',
    accountAndBookings: 'Аккаунт и записи',
    signInShort: 'Войти',

    welcomePrefix: 'Добро пожаловать',
    newSeason: 'НОВЫЙ СЕЗОН',
    heroTitle1: 'Классика &',
    heroTitle2: 'VIP Уход',
    heroDesc: 'При первом визите горячее полотенце и итальянское масло для бороды в подарок.',
    proTeam: 'КОМАНДА МАСТЕРОВ',
    ourBarbers: 'Наши мастера',
    barberCountUnit: 'Мастера',
    cleanlinessTag: 'ТОЧНОСТЬ',
    atmosphereTag: 'АТМОСФЕРА',
    galleryHighlights: ['Точный Fade', 'Архитектура бороды'],

    serviceCatalog: 'КАТАЛОГ УСЛУГ',
    allServices: 'Все услуги',
    servicesSubtitle: 'Выберите услугу, чтобы подобрать мастера и удобное время.',
    minutes: 'мин',
    selectBtn: 'Выбрать',

    barbersSubtitle: 'Выберите мастера, чтобы увидеть только его услуги.',
    barberServicesLabel: 'Услуги мастера',
    bookWithBarberBtn: 'Записаться к мастеру',
    noBarberServices: 'Для этого мастера пока нет активных услуг.',

    onlineBooking: 'ОНЛАЙН ЗАПИСЬ',
    bookingTitle: 'Бронирование',
    step1Barber: '1. Выбор мастера',
    step2Service: '2. Услуги мастера',
    step3Date: '3. Выбор даты',
    step4Time: '4. Выбор времени',
    step5Confirm: '5. Подтверждение',
    prevMonth: 'Пред. месяц',
    nextMonth: 'След. месяц',
    checkingSlots: 'Проверка...',
    slotFull: 'Занято',
    phoneOptional: 'Телефон (необязательно)',
    notesOptional: 'Комментарий (необязательно)',
    notesPlaceholder: 'Укажите пожелания к стрижке...',
    submittingBooking: 'Оформление...',
    confirmBookingBtn: 'Записаться',
    confirmedBadge: 'ПОДТВЕРЖДЕНО',
    bookingAccepted: 'Запись оформлена',
    bookingAcceptedDesc: 'Ваша запись сохранена. Отслеживайте статус в профиле.',
    serviceLabel: 'Услуга',
    barberLabel: 'Мастер',
    dateTimeLabel: 'Дата и время',
    priceLabel: 'Цена',
    viewMyBookings: 'Мои записи',
    newBooking: 'Новая запись',
    errSelectServiceBarber: 'Пожалуйста, выберите услугу и мастера.',
    errSelectDate: 'Пожалуйста, выберите дату.',
    errSelectTime: 'Пожалуйста, выберите время.',
    errSmsRequiredBooking: 'Для записи обязательно подтвердите номер по SMS.',
    errBookingFailed: 'Не удалось оформить запись.',
    authModalSubtitle: 'Войдите через SMS, Google или email для подтверждения записи.',
    smsRequiredTitle: 'Требуется SMS-проверка',
    smsRequiredHint: 'Подтвердите номер телефона по SMS, чтобы завершить запись.',
    sendWhatsappNotifyBtn: 'Уведомить мастера в WhatsApp',
    whatsappHint: 'Отправьте сообщение в WhatsApp, чтобы мастер сразу подтвердил вашу запись.',
    whatsappReplyBtn: 'Написать в WhatsApp',
    whatsappNoNumber: 'Номер WhatsApp для этого мастера ещё не указан.',

    authLoginTitle: 'Вход',
    authRegisterTitle: 'Регистрация',
    authSmsTitle: 'SMS Проверка',
    authDefaultSubtitle: 'Войдите для записи и управления визитами.',
    tabSms: 'SMS',
    tabLogin: 'Вход',
    tabRegister: 'Регистрация',
    continueGoogle: 'Продолжить с Google',
    orDivider: 'или',
    fullNamePlaceholder: 'Имя и Фамилия',
    phonePlaceholder: '+994 50 000 00 00',
    emailPlaceholder: 'Электронная почта',
    passwordPlaceholder: 'Пароль (мин. 6 символов)',
    smsCodePlaceholder: '6-значный SMS код',
    sendSmsBtn: 'Отправить SMS код',
    sendingSmsBtn: 'Отправка SMS...',
    verifySmsBtn: 'Подтвердить и войти',
    verifyingSmsBtn: 'Проверка...',
    changeNumberBtn: 'Изменить номер',
    resendSmsBtn: 'Отправить снова',
    smsSentHint: 'Код подтверждения отправлен на:',
    smsInfoNote: 'Введите номер с кодом страны (напр. +994501234567).',
    waitBtn: 'Подождите...',
    completeRegBtn: 'Завершить регистрацию',
    errEnterEmailPass: 'Введите email и пароль.',
    errEnterName: 'Введите имя и фамилию.',
    errEnterPhone: 'Введите номер телефона с кодом страны (+...).',
    errEnterSmsCode: 'Введите 6-значный код из SMS.',
    errInvalidEmail: 'Некорректный формат email.',
    errWrongCreds: 'Неверный email или пароль.',
    errEmailUsed: 'Этот email уже зарегистрирован.',
    errWeakPass: 'Пароль должен быть не менее 6 символов.',
    errPopupClosed: 'Окно входа Google закрыто.',
    errOpNotAllowed: 'Этот метод входа должен быть включён в Firebase Console.',
    errInvalidPhone: 'Неверный формат номера (напр. +994501234567).',
    errInvalidOtp: 'Неверный код подтверждения SMS.',
    errOtpExpired: 'Срок действия кода истёк. Запросите новый.',
    errTooManyReq: 'Слишком много попыток. Попробуйте позже.',
    errPhoneBilling: 'Для реальной отправки SMS включите Phone Auth в Firebase Console.',
    errAuthGeneric: 'Ошибка проверки. Попробуйте ещё раз.',

    profileAuthSubtitle: 'Войдите через SMS, Google или email для доступа к профилю.',
    logoutBtn: 'Выйти',
    phoneInputPlaceholder: 'Номер телефона (+...)',
    saveBtn: 'Сохранить',
    savedMsg: 'Сохранено',
    smsStatusLabel: 'Подтверждение номера',
    smsVerifiedBadge: 'SMS подтвержден',
    smsUnverifiedBadge: 'Не подтвержден',
    verifyViaSmsBtn: 'Подтвердить по SMS',
    changePhoneSmsBtn: 'Изменить через SMS',
    phoneSmsOnlyHint: 'Номер телефона сохраняется только после подтверждения SMS-кодом.',
    cancelBtn: 'Отменить',
    upcomingBookings: 'Предстоящие записи',
    noActiveBookings: 'У вас пока нет активных записей.',
    pastBookings: 'Прошлые записи',
    cancellingBtn: 'Отмена...',
    adminEmailVerifyPrompt: 'Подтвердите email для доступа к админ-панели.',
    sendVerifyEmailBtn: 'Отправить письмо',
    checkBtn: 'Проверить',
    verifyEmailSent: 'Письмо отправлено. Проверьте почту.',
    verifyEmailErr: 'Ошибка при отправке письма.',
    openAdminPanel: 'Открыть админ-панель',
    backToMyBookings: 'К моим записям',
    statusLabels: {
      pending: 'Ожидает',
      confirmed: 'Подтверждено',
      cancelled: 'Отменено',
      completed: 'Завершено',
    },

    goBack: 'Назад',
    ourStory: 'НАША ИСТОРИЯ',
    aboutP1: 'Barber Club — мужской салон в центре Баку, объединяющий традиции классического барберинга и современную точность.',
    aboutP2: 'Каждая стрижка подбирается индивидуально. Стерильные инструменты, премиальная косметика и опытные мастера.',
    yearsExpStat: 'Лет опыта',
    masterBarbersStat: 'Топ-мастера',
    sterileCareStat: 'Стерильность',
    contactUs: 'СВЯЗАТЬСЯ',
    contactDetails: 'Контакты',
    phoneLabel: 'Телефон',
    emailLabel: 'Email',
    workingHoursLabel: 'Часы работы',
    gallerySubtitle: 'Избранные работы и атмосфера нашего салона.',

    adminPanelTitle: 'Панель администратора',
    adminPanelDesc: 'Управление записями, мастерами и услугами',
    syncBtn: 'Синхронизация',
    adminBookingsTab: 'Записи',
    adminBarbersTab: 'Мастера',
    adminServicesTab: 'Услуги',
    filterAll: 'Все',
    noBookingsFound: 'Записи не найдены.',
    confirmBtn: 'Подтвердить',
    completedBtn: 'Завершить',

    months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  },

  de: {
    menuOpen: 'Menü öffnen',
    menuClose: 'Menü schließen',
    profile: 'Profil',
    mainMenu: 'Hauptmenü',
    reserveNow: 'Termin buchen',
    addressLabel: 'Adresse',
    addressValue: 'Nizami Str. 48, Baku',
    everyDay: 'Täglich',
    sectionsLabel: 'Bereiche',
    infoLabel: 'Info',
    languageLabel: 'Sprache',
    navHome: 'Startseite',
    navServices: 'Leistungen',
    navBarbers: 'Barbiere',
    navBooking: 'Buchung',
    navProfile: 'Mein Profil',
    navAdmin: 'Admin-Panel',
    navAbout: 'Über uns',
    navGallery: 'Galerie',
    navContact: 'Kontakt',
    signInRegister: 'Anmelden / Registrieren',
    accountAndBookings: 'Konto & Termine',
    signInShort: 'Anmelden',

    welcomePrefix: 'Willkommen',
    newSeason: 'NEUE SAISON',
    heroTitle1: 'Klassik-Schnitt &',
    heroTitle2: 'VIP Pflege',
    heroDesc: 'Beim ersten Besuch heißes Handtuch & italienisches Bartöl gratis dazu.',
    proTeam: 'MEISTER-TEAM',
    ourBarbers: 'Unsere Barbiere',
    barberCountUnit: 'Meister',
    cleanlinessTag: 'PRÄZISION',
    atmosphereTag: 'LOUNGE',
    galleryHighlights: ['Präzisions-Fade', 'Bart-Architektur'],

    serviceCatalog: 'LEISTUNGEN',
    allServices: 'Alle Leistungen',
    servicesSubtitle: 'Wählen Sie eine Leistung für Ihren Wunschtermin.',
    minutes: 'Min',
    selectBtn: 'Wählen',

    barbersSubtitle: 'Wählen Sie einen Barbier, um seine speziellen Leistungen zu sehen.',
    barberServicesLabel: 'Leistungen dieses Barbiers',
    bookWithBarberBtn: 'Termin bei diesem Barbier',
    noBarberServices: 'Diesem Barbier sind keine aktiven Leistungen zugewiesen.',

    onlineBooking: 'ONLINE-TERMIN',
    bookingTitle: 'Reservierung',
    step1Barber: '1. Barbier wählen',
    step2Service: '2. Leistungen des Barbiers',
    step3Date: '3. Datum wählen',
    step4Time: '4. Uhrzeit wählen',
    step5Confirm: '5. Bestätigung',
    prevMonth: 'Vorheriger Monat',
    nextMonth: 'Nächster Monat',
    checkingSlots: 'Prüfung...',
    slotFull: 'Belegt',
    phoneOptional: 'Telefonnummer (optional)',
    notesOptional: 'Notiz (optional)',
    notesPlaceholder: 'Stilwünsche oder Anmerkungen...',
    submittingBooking: 'Wird gebucht...',
    confirmBookingBtn: 'Termin buchen',
    confirmedBadge: 'BESTÄTIGT',
    bookingAccepted: 'Termin bestätigt',
    bookingAcceptedDesc: 'Ihr Termin wurde gespeichert. Den Status sehen Sie im Profil.',
    serviceLabel: 'Leistung',
    barberLabel: 'Barbier',
    dateTimeLabel: 'Datum & Zeit',
    priceLabel: 'Preis',
    viewMyBookings: 'Meine Termine',
    newBooking: 'Neuer Termin',
    errSelectServiceBarber: 'Bitte Leistung und Barbier wählen.',
    errSelectDate: 'Bitte ein Datum wählen.',
    errSelectTime: 'Bitte eine Uhrzeit wählen.',
    errSmsRequiredBooking: 'Für die Buchung ist eine SMS-Verifizierung erforderlich.',
    errBookingFailed: 'Buchung fehlgeschlagen.',
    authModalSubtitle: 'Melden Sie sich per SMS, Google oder E-Mail an.',
    smsRequiredTitle: 'SMS-Verifizierung erforderlich',
    smsRequiredHint: 'Bestätigen Sie Ihre Telefonnummer per SMS, um zu buchen.',
    sendWhatsappNotifyBtn: 'Barbier per WhatsApp informieren',
    whatsappHint: 'Senden Sie eine WhatsApp-Nachricht zur schnellen Bestätigung.',
    whatsappReplyBtn: 'WhatsApp-Nachricht',
    whatsappNoNumber: 'Für diesen Barbier ist noch keine WhatsApp-Nummer hinterlegt.',

    authLoginTitle: 'Anmelden',
    authRegisterTitle: 'Registrieren',
    authSmsTitle: 'SMS-Bestätigung',
    authDefaultSubtitle: 'Melden Sie sich an, um Termine zu verwalten.',
    tabSms: 'SMS',
    tabLogin: 'Login',
    tabRegister: 'Konto',
    continueGoogle: 'Mit Google fortfahren',
    orDivider: 'oder',
    fullNamePlaceholder: 'Vor- und Nachname',
    phonePlaceholder: '+49 170 000 00 00',
    emailPlaceholder: 'E-Mail-Adresse',
    passwordPlaceholder: 'Passwort (min. 6 Zeichen)',
    smsCodePlaceholder: '6-stelliger SMS-Code',
    sendSmsBtn: 'SMS-Code senden',
    sendingSmsBtn: 'Sende SMS...',
    verifySmsBtn: 'Bestätigen & Anmelden',
    verifyingSmsBtn: 'Wird geprüft...',
    changeNumberBtn: 'Nummer ändern',
    resendSmsBtn: 'Erneut senden',
    smsSentHint: 'Bestätigungscode gesendet an:',
    smsInfoNote: 'Telefonnummer mit Landesvorwahl eingeben (z.B. +994501234567).',
    waitBtn: 'Bitte warten...',
    completeRegBtn: 'Registrierung abschließen',
    errEnterEmailPass: 'E-Mail und Passwort eingeben.',
    errEnterName: 'Bitte vollständigen Namen eingeben.',
    errEnterPhone: 'Telefonnummer mit Landesvorwahl (+...) eingeben.',
    errEnterSmsCode: '6-stelligen SMS-Code eingeben.',
    errInvalidEmail: 'Ungültige E-Mail-Adresse.',
    errWrongCreds: 'E-Mail oder Passwort falsch.',
    errEmailUsed: 'Diese E-Mail ist bereits registriert.',
    errWeakPass: 'Passwort muss mindestens 6 Zeichen haben.',
    errPopupClosed: 'Google-Anmeldefenster geschlossen.',
    errOpNotAllowed: 'Anmeldemethode muss in der Firebase Console aktiviert sein.',
    errInvalidPhone: 'Ungültiges Telefonformat (z.B. +994501234567).',
    errInvalidOtp: 'Der SMS-Code ist falsch.',
    errOtpExpired: 'SMS-Code abgelaufen. Bitte erneut senden.',
    errTooManyReq: 'Zu viele Versuche. Bitte später erneut versuchen.',
    errPhoneBilling: 'Für echten SMS-Versand Phone Auth in Firebase aktivieren.',
    errAuthGeneric: 'Verifizierung fehlgeschlagen.',

    profileAuthSubtitle: 'Per SMS, Google oder E-Mail anmelden.',
    logoutBtn: 'Abmelden',
    phoneInputPlaceholder: 'Telefonnummer (+...)',
    saveBtn: 'Speichern',
    savedMsg: 'Gespeichert',
    smsStatusLabel: 'Telefon-Verifizierung',
    smsVerifiedBadge: 'SMS Bestätigt',
    smsUnverifiedBadge: 'Nicht bestätigt',
    verifyViaSmsBtn: 'Per SMS bestätigen',
    changePhoneSmsBtn: 'Per SMS ändern',
    phoneSmsOnlyHint: 'Die Nummer wird erst nach SMS-Code-Bestätigung gespeichert.',
    cancelBtn: 'Stornieren',
    upcomingBookings: 'Kommende Termine',
    noActiveBookings: 'Keine aktiven Termine vorhanden.',
    pastBookings: 'Vergangene Termine',
    cancellingBtn: 'Storniere...',
    adminEmailVerifyPrompt: 'E-Mail muss für das Admin-Panel bestätigt sein.',
    sendVerifyEmailBtn: 'Bestätigungsmail senden',
    checkBtn: 'Prüfen',
    verifyEmailSent: 'Bestätigungsmail gesendet.',
    verifyEmailErr: 'Fehler beim Senden.',
    openAdminPanel: 'Admin-Panel öffnen',
    backToMyBookings: 'Zurück zu meinen Terminen',
    statusLabels: {
      pending: 'Ausstehend',
      confirmed: 'Bestätigt',
      cancelled: 'Storniert',
      completed: 'Erledigt',
    },

    goBack: 'Zurück',
    ourStory: 'UNSERE GESCHICHTE',
    aboutP1: 'Barber Club verbindet klassische Barbierkunst mit moderner Präzision im Herzen von Baku.',
    aboutP2: 'Jeder Schnitt wird individuell abgestimmt — mit sterilen Werkzeugen und erfahrenen Meistern.',
    yearsExpStat: 'Jahre Erf.',
    masterBarbersStat: 'Meister',
    sterileCareStat: 'Sterilpflege',
    contactUs: 'KONTAKT',
    contactDetails: 'Kontaktdaten',
    phoneLabel: 'Telefon',
    emailLabel: 'E-Mail',
    workingHoursLabel: 'Öffnungszeiten',
    gallerySubtitle: 'Ausgewählte Schnitte aus unserem Studio.',

    adminPanelTitle: 'Admin-Steuerung',
    adminPanelDesc: 'Alle Termine, Barbiere und Leistungen verwalten',
    syncBtn: 'Sync',
    adminBookingsTab: 'Termine',
    adminBarbersTab: 'Barbiere',
    adminServicesTab: 'Leistungen',
    filterAll: 'Alle',
    noBookingsFound: 'Keine Termine gefunden.',
    confirmBtn: 'Bestätigen',
    completedBtn: 'Abschließen',

    months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    weekdaysShort: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  },

  fr: {
    menuOpen: 'Ouvrir le menu',
    menuClose: 'Fermer le menu',
    profile: 'Profil',
    mainMenu: 'Menu principal',
    reserveNow: 'Réserver',
    addressLabel: 'Adresse',
    addressValue: '48 rue Nizami, Bakou',
    everyDay: 'Tous les jours',
    sectionsLabel: 'Sections',
    infoLabel: 'Infos',
    languageLabel: 'Langue',
    navHome: 'Accueil',
    navServices: 'Services',
    navBarbers: 'Barbiers',
    navBooking: 'Réservation',
    navProfile: 'Mon Profil',
    navAdmin: 'Panneau Admin',
    navAbout: 'À propos',
    navGallery: 'Galerie',
    navContact: 'Contact',
    signInRegister: 'Connexion / Inscription',
    accountAndBookings: 'Compte et réservations',
    signInShort: 'Se connecter',

    welcomePrefix: 'Bienvenue',
    newSeason: 'NOUVELLE SAISON',
    heroTitle1: 'Coupe Classique &',
    heroTitle2: 'Soin VIP',
    heroDesc: 'Serviette chaude à la vapeur et huile à barbe italienne offertes lors de votre première visite.',
    proTeam: 'ÉQUIPE D’EXPERTS',
    ourBarbers: 'Nos Barbiers',
    barberCountUnit: 'Maîtres',
    cleanlinessTag: 'PRÉCISION',
    atmosphereTag: 'SALON',
    galleryHighlights: ['Dégradé de Précision', 'Taille de Barbe'],

    serviceCatalog: 'CARTE DES SOINS',
    allServices: 'Tous les Services',
    servicesSubtitle: 'Choisissez votre prestation pour réserver un créneau.',
    minutes: 'min',
    selectBtn: 'Choisir',

    barbersSubtitle: 'Choisissez un barbier pour voir uniquement ses prestations.',
    barberServicesLabel: 'Services de ce barbier',
    bookWithBarberBtn: 'Réserver avec ce barbier',
    noBarberServices: 'Aucun service actif attribué à ce barbier.',

    onlineBooking: 'RENDEZ-VOUS EN LIGNE',
    bookingTitle: 'Réservation',
    step1Barber: '1. Barbier',
    step2Service: '2. Services du barbier',
    step3Date: '3. Date',
    step4Time: '4. Heure',
    step5Confirm: '5. Confirmation',
    prevMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    checkingSlots: 'Vérification...',
    slotFull: 'Complet',
    phoneOptional: 'Téléphone (optionnel)',
    notesOptional: 'Notes (optionnel)',
    notesPlaceholder: 'Précisez vos préférences de coupe...',
    submittingBooking: 'Réservation...',
    confirmBookingBtn: 'Confirmer',
    confirmedBadge: 'CONFIRMÉ',
    bookingAccepted: 'Rendez-vous confirmé',
    bookingAcceptedDesc: 'Votre réservation est enregistrée dans votre profil.',
    serviceLabel: 'Service',
    barberLabel: 'Barbier',
    dateTimeLabel: 'Date et heure',
    priceLabel: 'Tarif',
    viewMyBookings: 'Mes réservations',
    newBooking: 'Nouveau rendez-vous',
    errSelectServiceBarber: 'Veuillez choisir un service et un barbier.',
    errSelectDate: 'Veuillez choisir une date.',
    errSelectTime: 'Veuillez choisir une heure.',
    errSmsRequiredBooking: 'La vérification SMS est obligatoire pour réserver.',
    errBookingFailed: 'La réservation a échoué.',
    authModalSubtitle: 'Connectez-vous par SMS, Google ou e-mail pour confirmer.',
    smsRequiredTitle: 'Vérification SMS requise',
    smsRequiredHint: 'Confirmez votre numéro par SMS pour finaliser le rendez-vous.',
    sendWhatsappNotifyBtn: 'Notifier le barbier sur WhatsApp',
    whatsappHint: 'Envoyez un message WhatsApp pour que votre barbier confirme vite.',
    whatsappReplyBtn: 'Écrire sur WhatsApp',
    whatsappNoNumber: 'Aucun numéro WhatsApp configuré pour ce barbier.',

    authLoginTitle: 'Connexion',
    authRegisterTitle: 'Inscription',
    authSmsTitle: 'Vérification SMS',
    authDefaultSubtitle: 'Connectez-vous pour gérer vos rendez-vous.',
    tabSms: 'SMS',
    tabLogin: 'Connexion',
    tabRegister: 'Créer',
    continueGoogle: 'Continuer avec Google',
    orDivider: 'ou',
    fullNamePlaceholder: 'Nom complet',
    phonePlaceholder: '+33 6 00 00 00 00',
    emailPlaceholder: 'Adresse e-mail',
    passwordPlaceholder: 'Mot de passe (min. 6 car.)',
    smsCodePlaceholder: 'Code SMS à 6 chiffres',
    sendSmsBtn: 'Envoyer le code SMS',
    sendingSmsBtn: 'Envoi...',
    verifySmsBtn: 'Vérifier et entrer',
    verifyingSmsBtn: 'Vérification...',
    changeNumberBtn: 'Changer de numéro',
    resendSmsBtn: 'Renvoyer',
    smsSentHint: 'Code envoyé au :',
    smsInfoNote: 'Entrez le numéro avec indicatif pays (ex: +994501234567).',
    waitBtn: 'Patientez...',
    completeRegBtn: 'Finaliser',
    errEnterEmailPass: 'Entrez votre e-mail et mot de passe.',
    errEnterName: 'Entrez votre nom complet.',
    errEnterPhone: 'Entrez le numéro avec indicatif (+...).',
    errEnterSmsCode: 'Entrez le code SMS à 6 chiffres.',
    errInvalidEmail: 'Format d’e-mail invalide.',
    errWrongCreds: 'E-mail ou mot de passe incorrect.',
    errEmailUsed: 'Cet e-mail est déjà enregistré.',
    errWeakPass: 'Minimum 6 caractères requis.',
    errPopupClosed: 'Fenêtre Google fermée.',
    errOpNotAllowed: 'Méthode non activée dans Firebase Console.',
    errInvalidPhone: 'Format de numéro invalide (ex: +994501234567).',
    errInvalidOtp: 'Code SMS incorrect.',
    errOtpExpired: 'Code expiré. Veuillez renvoyer.',
    errTooManyReq: 'Trop de tentatives. Réessayez plus tard.',
    errPhoneBilling: 'Activez Phone Auth dans Firebase Console pour les SMS réels.',
    errAuthGeneric: 'Erreur de vérification.',

    profileAuthSubtitle: 'Connectez-vous par SMS, Google ou e-mail.',
    logoutBtn: 'Déconnexion',
    phoneInputPlaceholder: 'Téléphone (+...)',
    saveBtn: 'Enregistrer',
    savedMsg: 'Mis à jour',
    smsStatusLabel: 'Vérification téléphone',
    smsVerifiedBadge: 'SMS Vérifié',
    smsUnverifiedBadge: 'Non vérifié',
    verifyViaSmsBtn: 'Vérifier par SMS',
    changePhoneSmsBtn: 'Changer par SMS',
    phoneSmsOnlyHint: 'Le numéro n’est enregistré qu’après vérification par code SMS.',
    cancelBtn: 'Annuler',
    upcomingBookings: 'Rendez-vous à venir',
    noActiveBookings: 'Aucune réservation active.',
    pastBookings: 'Historique',
    cancellingBtn: 'Annulation...',
    adminEmailVerifyPrompt: 'Vérifiez votre e-mail pour accéder au panneau admin.',
    sendVerifyEmailBtn: 'Envoyer l’e-mail',
    checkBtn: 'Vérifier',
    verifyEmailSent: 'E-mail de vérification envoyé.',
    verifyEmailErr: 'Erreur lors de l’envoi.',
    openAdminPanel: 'Ouvrir le panneau Admin',
    backToMyBookings: 'Retour aux réservations',
    statusLabels: {
      pending: 'En attente',
      confirmed: 'Confirmé',
      cancelled: 'Annulé',
      completed: 'Terminé',
    },

    goBack: 'Retour',
    ourStory: 'NOTRE HISTOIRE',
    aboutP1: 'Barber Club allie l’art du barbier classique et la précision moderne au cœur de Bakou.',
    aboutP2: 'Chaque coupe est adaptée à votre visage avec des outils stérilisés et des maîtres expérimentés.',
    yearsExpStat: 'Ans d’exp.',
    masterBarbersStat: 'Maîtres',
    sterileCareStat: 'Soin stérile',
    contactUs: 'CONTACTEZ-NOUS',
    contactDetails: 'Coordonnées',
    phoneLabel: 'Téléphone',
    emailLabel: 'E-mail',
    workingHoursLabel: 'Horaires',
    gallerySubtitle: 'Sélection de coupes et ambiance du salon.',

    adminPanelTitle: 'Panneau Admin',
    adminPanelDesc: 'Gestion des rendez-vous, barbiers et services',
    syncBtn: 'Synchro',
    adminBookingsTab: 'Rendez-vous',
    adminBarbersTab: 'Barbiers',
    adminServicesTab: 'Services',
    filterAll: 'Tous',
    noBookingsFound: 'Aucune réservation trouvée.',
    confirmBtn: 'Confirmer',
    completedBtn: 'Terminer',

    months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
    weekdaysShort: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  },
};

export const LOCALIZED_DEFAULT_SERVICES: Record<
  string,
  Partial<Record<LangCode, { name: string; description: string }>>
> = {
  service_haircut: {
    tr: {
      name: 'Saç Kesimi',
      description: 'Yüz şeklinize özel danışmanlık, makas ve makine kesimi, yıkama ve şekillendirme.',
    },
    en: {
      name: 'Haircut',
      description: 'Tailored consultation, precision scissor & clipper cut, wash, and signature styling.',
    },
    ru: {
      name: 'Стрижка волос',
      description: 'Индивидуальная консультация, точная стрижка ножницами и машинкой, мытьё и укладка.',
    },
    de: {
      name: 'Haarschnitt',
      description: 'Individuelle Beratung, präziser Scheren- & Maschinenschnitt, Waschen und Styling.',
    },
    fr: {
      name: 'Coupe de cheveux',
      description: 'Consultation personnalisée, coupe précise aux ciseaux et tondeuse, shampoing et coiffage.',
    },
  },
  service_beard: {
    tr: {
      name: 'Sakal Düzenleme',
      description: 'Ustura ile kontur, sıcak havlu kompresi, yatıştırıcı balsam ve doğal yağ bakımı.',
    },
    en: {
      name: 'Beard Trim',
      description: 'Razor contour shaping, hot towel compress, soothing balm, and natural beard oil care.',
    },
    ru: {
      name: 'Оформление бороды',
      description: 'Окантовка бритвой, горячее полотенце, успокаивающий бальзам и уход натуральным маслом.',
    },
    de: {
      name: 'Bartpflege',
      description: 'Rasiermesser-Kontur, heiße Kompresse, beruhigender Balsam und natürliches Bartöl.',
    },
    fr: {
      name: 'Taille de barbe',
      description: 'Contours au coupe-chou, serviette chaude, baume apaisant et huile naturelle.',
    },
  },
  service_styling: {
    tr: {
      name: 'Saç Şekillendirme',
      description: 'Saç yıkama, besleyici tonik, fön ile hacim ve mat/parlak ürünlerle şekillendirme.',
    },
    en: {
      name: 'Hair Styling',
      description: 'Wash, nourishing tonic, blow-dry volume, and finish with premium matte or gloss pomade.',
    },
    ru: {
      name: 'Укладка волос',
      description: 'Мытьё головы, питательный тоник, объёмная сушка феном и стайлинг премиум-средствами.',
    },
    de: {
      name: 'Haarstyling',
      description: 'Waschen, pflegendes Tonikum, Föhn-Volumen und Finish mit Premium-Pomade.',
    },
    fr: {
      name: 'Coiffage',
      description: 'Shampoing, tonique nourrissant, brushing et finition mate ou brillante.',
    },
  },
  service_premium: {
    tr: {
      name: 'Premium VIP Paket',
      description: 'Saç kesimi, sakal tasarımı, buhar maskesi, baş masajı ve tam VIP bakım ritüeli.',
    },
    en: {
      name: 'VIP Full Ritual',
      description: 'Haircut, beard architecture, steam mask, relaxing head massage, and full VIP grooming.',
    },
    ru: {
      name: 'Премиум VIP пакет',
      description: 'Стрижка, архитектура бороды, паровая маска, массаж головы и полный VIP-уход.',
    },
    de: {
      name: 'Premium VIP Paket',
      description: 'Haarschnitt, Bartdesign, Dampfmaske, Kopfmassage und komplettes VIP-Pflegeritual.',
    },
    fr: {
      name: 'Forfait VIP Premium',
      description: 'Coupe, architecture barbe, masque vapeur, massage crânien et soin complet VIP.',
    },
  },
};

export const LOCALIZED_DEFAULT_BARBERS: Record<
  string,
  Partial<Record<LangCode, { specialty: string; experience: string }>>
> = {
  barber_aref: {
    tr: { specialty: 'Skin Fade ve Klasik Kesim', experience: '8 yıl deneyim' },
    en: { specialty: 'Skin Fade & Classic Cut', experience: '8 yrs exp.' },
    ru: { specialty: 'Skin Fade и классика', experience: '8 лет опыта' },
    de: { specialty: 'Skin Fade & Klassik', experience: '8 Jahre Erf.' },
    fr: { specialty: 'Skin Fade & Classique', experience: '8 ans d’exp.' },
  },
  barber_omer: {
    tr: { specialty: 'Modern Saç Tasarımı', experience: '6 yıl deneyim' },
    en: { specialty: 'Modern Hair Styling', experience: '6 yrs exp.' },
    ru: { specialty: 'Современная укладка', experience: '6 лет опыта' },
    de: { specialty: 'Modernes Styling', experience: '6 Jahre Erf.' },
    fr: { specialty: 'Coiffure Moderne', experience: '6 ans d’exp.' },
  },
  barber_ali: {
    tr: { specialty: 'Sakal Tasarımı ve VIP Bakım', experience: '10 yıl deneyim' },
    en: { specialty: 'Beard Architecture & VIP', experience: '10 yrs exp.' },
    ru: { specialty: 'Борода и VIP ритуал', experience: '10 лет опыта' },
    de: { specialty: 'Bartdesign & VIP Pflege', experience: '10 Jahre Erf.' },
    fr: { specialty: 'Barbe & Rituel VIP', experience: '10 ans d’exp.' },
  },
};

interface LanguageContextValue {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const PROFILE_ADMIN_UI: Record<
  LangCode,
  {
    memberPass: string;
    tabBookings: string;
    tabSettings: string;
    tabAdmin: string;
    upcomingShort: string;
    completedShort: string;
    totalShort: string;
    personalInfo: string;
    displayNameLabel: string;
    phoneLabel: string;
    pendingCount: string;
    confirmedCount: string;
    revenueLabel: string;
    myProfileTab: string;
    myPanelTag: string;
    photoUrlLabel: string;
    photoUrlPlaceholder: string;
    uploadPhotoBtn: string;
    uploadingPhotoBtn: string;
    photoPresetsLabel: string;
    photoUploadFallbackErr: string;
    whatsappNumberLabel: string;
    whatsappNumberPlaceholder: string;
    barberVisibilityLabel: string;
    barberActiveDesc: string;
    barberHiddenDesc: string;
    newService: string;
    editServiceTitle: string;
    addBtn: string;
    addingBtn: string;
    saveChangesBtn: string;
    savingBtn: string;
    cancelEditBtn: string;
    editAction: string;
    activeStatus: string;
    hiddenStatus: string;
    hideAction: string;
    showAction: string;
    assignedServicesLabel: string;
    allServicesHint: string;
    namePlaceholder: string;
    specialtyPlaceholder: string;
    expPlaceholder: string;
    bioPlaceholder: string;
    serviceNamePlaceholder: string;
    serviceDescPlaceholder: string;
    catLabels: Record<'haircut' | 'beard' | 'styling' | 'premium', string>;
  }
> = {
  az: {
    memberPass: 'KLUB ÜZVÜ',
    tabBookings: 'Randevular',
    tabSettings: 'Hesab & SMS',
    tabAdmin: 'Admin',
    upcomingShort: 'Gələcək',
    completedShort: 'Tamamlanan',
    totalShort: 'Cəmi',
    personalInfo: 'Şəxsi Məlumatlar',
    displayNameLabel: 'Ad və Soyad',
    phoneLabel: 'Təsdiqlənmiş Nömrə',
    pendingCount: 'Gözləyən',
    confirmedCount: 'Təsdiqli',
    revenueLabel: 'Dövriyyə',
    myProfileTab: 'Profil & Şəkil',
    myPanelTag: 'Şəxsi Usta Paneli',
    photoUrlLabel: 'Profil Şəkli (URL)',
    photoUrlPlaceholder: 'https://... şəkil linki daxil edin',
    uploadPhotoBtn: 'Cihazdan Şəkil Seç',
    uploadingPhotoBtn: 'Yüklənir...',
    photoPresetsLabel: 'Hazır Studio Şəkilləri',
    photoUploadFallbackErr: 'Şəkil yüklənə bilmədi. Zəhmət olmasa şəkil linki (URL) və ya hazır şəkil seçin.',
    whatsappNumberLabel: 'WhatsApp Bildiriş Nömrəsi',
    whatsappNumberPlaceholder: '+994 50 000 00 00',
    barberVisibilityLabel: 'Müştəri Görünüş Statusu',
    barberActiveDesc: 'Aktiv — müştərilər sizi seçib rezerv edə bilər',
    barberHiddenDesc: 'Deaktiv — müvəqqəti olaraq siyahıda gizlidir',
    newService: 'Yeni Xidmət Əlavə Et',
    editServiceTitle: 'Xidməti Redaktə Et',
    addBtn: 'Əlavə Et',
    addingBtn: 'Əlavə edilir...',
    saveChangesBtn: 'Dəyişiklikləri Saxla',
    savingBtn: 'Saxlanılır...',
    cancelEditBtn: 'Ləğv et',
    editAction: 'Düzəliş',
    activeStatus: 'Aktiv',
    hiddenStatus: 'Deaktiv',
    hideAction: 'Deaktiv et',
    showAction: 'Aktiv et',
    assignedServicesLabel: 'Göstərdiyiniz xidmətlər',
    allServicesHint: 'Seçilməzsə bütün aktiv xidmətlər görünər',
    namePlaceholder: 'Usta adı',
    specialtyPlaceholder: 'İxtisas (məs: Skin Fade)',
    expPlaceholder: 'Təcrübə (məs: 8 il təcrübə)',
    bioPlaceholder: 'Qısa təqdimat...',
    serviceNamePlaceholder: 'Xidmətin adı',
    serviceDescPlaceholder: 'Qısa təsvir...',
    catLabels: { haircut: 'Saç', beard: 'Saqqal', styling: 'Düzüm', premium: 'VIP' },
  },
  tr: {
    memberPass: 'KULÜP ÜYESİ',
    tabBookings: 'Randevular',
    tabSettings: 'Hesap & SMS',
    tabAdmin: 'Admin',
    upcomingShort: 'Yaklaşan',
    completedShort: 'Tamamlanan',
    totalShort: 'Toplam',
    personalInfo: 'Kişisel Bilgiler',
    displayNameLabel: 'Ad ve Soyad',
    phoneLabel: 'Doğrulanmış Numara',
    pendingCount: 'Bekleyen',
    confirmedCount: 'Onaylı',
    revenueLabel: 'Gelir',
    myProfileTab: 'Profil & Foto',
    myPanelTag: 'Kişisel Usta Paneli',
    photoUrlLabel: 'Profil Fotoğrafı (URL)',
    photoUrlPlaceholder: 'https://... görsel linki girin',
    uploadPhotoBtn: 'Cihazdan Fotoğraf Seç',
    uploadingPhotoBtn: 'Yükleniyor...',
    photoPresetsLabel: 'Hazır Stüdyo Görselleri',
    photoUploadFallbackErr: 'Yükleme başarısız. Lütfen görsel URL girin veya hazır görsel seçin.',
    whatsappNumberLabel: 'WhatsApp Bildirim Numarası',
    whatsappNumberPlaceholder: '+994 50 000 00 00',
    barberVisibilityLabel: 'Görünürlük Durumu',
    barberActiveDesc: 'Aktif — müşteriler sizinle randevu alabilir',
    barberHiddenDesc: 'Pasif — geçici olarak listede gizli',
    newService: 'Yeni Hizmet Ekle',
    editServiceTitle: 'Hizmeti Düzenle',
    addBtn: 'Ekle',
    addingBtn: 'Ekleniyor...',
    saveChangesBtn: 'Değişiklikleri Kaydet',
    savingBtn: 'Kaydediliyor...',
    cancelEditBtn: 'İptal',
    editAction: 'Düzenle',
    activeStatus: 'Aktif',
    hiddenStatus: 'Pasif',
    hideAction: 'Pasifleştir',
    showAction: 'Aktifleştir',
    assignedServicesLabel: 'Sunduğunuz hizmetler',
    allServicesHint: 'Seçilmezse tüm aktif hizmetler gösterilir',
    namePlaceholder: 'Usta adı',
    specialtyPlaceholder: 'Uzmanlık (örn: Skin Fade)',
    expPlaceholder: 'Deneyim (örn: 8 yıl)',
    bioPlaceholder: 'Kısa biyografi...',
    serviceNamePlaceholder: 'Hizmet adı',
    serviceDescPlaceholder: 'Kısa açıklama...',
    catLabels: { haircut: 'Saç', beard: 'Sakal', styling: 'Fön/Stil', premium: 'VIP' },
  },
  en: {
    memberPass: 'CLUB MEMBER',
    tabBookings: 'Bookings',
    tabSettings: 'Account & SMS',
    tabAdmin: 'Admin',
    upcomingShort: 'Upcoming',
    completedShort: 'Completed',
    totalShort: 'Total',
    personalInfo: 'Personal Details',
    displayNameLabel: 'Full Name',
    phoneLabel: 'Verified Phone',
    pendingCount: 'Pending',
    confirmedCount: 'Confirmed',
    revenueLabel: 'Revenue',
    myProfileTab: 'Profile & Photo',
    myPanelTag: 'Personal Barber Panel',
    photoUrlLabel: 'Profile Photo URL',
    photoUrlPlaceholder: 'https://... paste photo URL',
    uploadPhotoBtn: 'Upload Photo',
    uploadingPhotoBtn: 'Uploading...',
    photoPresetsLabel: 'Studio Presets',
    photoUploadFallbackErr: 'Upload failed. Please paste an image URL or choose a studio preset.',
    whatsappNumberLabel: 'WhatsApp Notification Number',
    whatsappNumberPlaceholder: '+994 50 000 00 00',
    barberVisibilityLabel: 'Booking Visibility',
    barberActiveDesc: 'Active — visible to customers for booking',
    barberHiddenDesc: 'Inactive — hidden from booking temporarily',
    newService: 'Add New Service',
    editServiceTitle: 'Edit Service',
    addBtn: 'Add Item',
    addingBtn: 'Adding...',
    saveChangesBtn: 'Save Changes',
    savingBtn: 'Saving...',
    cancelEditBtn: 'Cancel',
    editAction: 'Edit',
    activeStatus: 'Active',
    hiddenStatus: 'Inactive',
    hideAction: 'Deactivate',
    showAction: 'Activate',
    assignedServicesLabel: 'Your assigned services',
    allServicesHint: 'If none selected, all active services apply',
    namePlaceholder: 'Barber name',
    specialtyPlaceholder: 'Specialty (e.g. Skin Fade)',
    expPlaceholder: 'Experience (e.g. 8 yrs)',
    bioPlaceholder: 'Short bio...',
    serviceNamePlaceholder: 'Service name',
    serviceDescPlaceholder: 'Short description...',
    catLabels: { haircut: 'Hair', beard: 'Beard', styling: 'Style', premium: 'VIP' },
  },
  ru: {
    memberPass: 'ЧЛЕН КЛУБА',
    tabBookings: 'Записи',
    tabSettings: 'Профиль & SMS',
    tabAdmin: 'Админ',
    upcomingShort: 'Скоро',
    completedShort: 'Готово',
    totalShort: 'Всего',
    personalInfo: 'Личные данные',
    displayNameLabel: 'Имя и Фамилия',
    phoneLabel: 'Подтверждённый номер',
    pendingCount: 'Ожидают',
    confirmedCount: 'Подтверж.',
    revenueLabel: 'Выручка',
    myProfileTab: 'Профиль & Фото',
    myPanelTag: 'Личный кабинет мастера',
    photoUrlLabel: 'URL фото профиля',
    photoUrlPlaceholder: 'https://... ссылка на фото',
    uploadPhotoBtn: 'Загрузить фото',
    uploadingPhotoBtn: 'Загрузка...',
    photoPresetsLabel: 'Готовые фото студии',
    photoUploadFallbackErr: 'Не удалось загрузить фото. Вставьте ссылку URL или выберите готовое фото.',
    whatsappNumberLabel: 'Номер WhatsApp для уведомлений',
    whatsappNumberPlaceholder: '+994 50 000 00 00',
    barberVisibilityLabel: 'Статус видимости',
    barberActiveDesc: 'Активен — клиенты могут записываться к вам',
    barberHiddenDesc: 'Отключён — временно скрыт из записи',
    newService: 'Добавить услугу',
    editServiceTitle: 'Редактировать услугу',
    addBtn: 'Добавить',
    addingBtn: 'Сохранение...',
    saveChangesBtn: 'Сохранить изменения',
    savingBtn: 'Сохранение...',
    cancelEditBtn: 'Отмена',
    editAction: 'Изменить',
    activeStatus: 'Активен',
    hiddenStatus: 'Отключён',
    hideAction: 'Отключить',
    showAction: 'Включить',
    assignedServicesLabel: 'Ваши услуги',
    allServicesHint: 'Если не выбрано — доступны все услуги',
    namePlaceholder: 'Имя мастера',
    specialtyPlaceholder: 'Специализация (Skin Fade)',
    expPlaceholder: 'Опыт (напр: 8 лет)',
    bioPlaceholder: 'Кратко о мастере...',
    serviceNamePlaceholder: 'Название услуги',
    serviceDescPlaceholder: 'Краткое описание...',
    catLabels: { haircut: 'Стрижка', beard: 'Борода', styling: 'Укладка', premium: 'VIP' },
  },
  de: {
    memberPass: 'CLUBMITGLIED',
    tabBookings: 'Termine',
    tabSettings: 'Konto & SMS',
    tabAdmin: 'Admin',
    upcomingShort: 'Aktuell',
    completedShort: 'Erledigt',
    totalShort: 'Gesamt',
    personalInfo: 'Persönliche Daten',
    displayNameLabel: 'Vollständiger Name',
    phoneLabel: 'Bestätigte Nummer',
    pendingCount: 'Offen',
    confirmedCount: 'Bestätigt',
    revenueLabel: 'Umsatz',
    myProfileTab: 'Profil & Foto',
    myPanelTag: 'Persönliches Barbier-Panel',
    photoUrlLabel: 'Profilfoto-URL',
    photoUrlPlaceholder: 'https://... Bild-URL eingeben',
    uploadPhotoBtn: 'Foto hochladen',
    uploadingPhotoBtn: 'Wird hochgeladen...',
    photoPresetsLabel: 'Studio-Vorlagen',
    photoUploadFallbackErr: 'Upload fehlgeschlagen. Bitte Bild-URL einfügen oder Vorlage wählen.',
    whatsappNumberLabel: 'WhatsApp-Benachrichtigungsnummer',
    whatsappNumberPlaceholder: '+994 50 000 00 00',
    barberVisibilityLabel: 'Sichtbarkeit',
    barberActiveDesc: 'Aktiv — für Buchungen sichtbar',
    barberHiddenDesc: 'Inaktiv — vorübergehend ausgeblendet',
    newService: 'Neue Leistung anlegen',
    editServiceTitle: 'Leistung bearbeiten',
    addBtn: 'Hinzufügen',
    addingBtn: 'Speichern...',
    saveChangesBtn: 'Änderungen speichern',
    savingBtn: 'Speichern...',
    cancelEditBtn: 'Abbrechen',
    editAction: 'Ändern',
    activeStatus: 'Aktiv',
    hiddenStatus: 'Inaktiv',
    hideAction: 'Deaktivieren',
    showAction: 'Aktivieren',
    assignedServicesLabel: 'Ihre zugewiesenen Leistungen',
    allServicesHint: 'Ohne Auswahl gelten alle aktiven Leistungen',
    namePlaceholder: 'Name des Barbiers',
    specialtyPlaceholder: 'Spezialgebiet (z.B. Fade)',
    expPlaceholder: 'Erfahrung (z.B. 8 J.)',
    bioPlaceholder: 'Kurze Beschreibung...',
    serviceNamePlaceholder: 'Leistungsname',
    serviceDescPlaceholder: 'Kurzbeschreibung...',
    catLabels: { haircut: 'Haare', beard: 'Bart', styling: 'Styling', premium: 'VIP' },
  },
  fr: {
    memberPass: 'MEMBRE CLUB',
    tabBookings: 'Rendez-vous',
    tabSettings: 'Compte & SMS',
    tabAdmin: 'Admin',
    upcomingShort: 'À venir',
    completedShort: 'Terminés',
    totalShort: 'Total',
    personalInfo: 'Infos Personnelles',
    displayNameLabel: 'Nom complet',
    phoneLabel: 'Numéro vérifié',
    pendingCount: 'En attente',
    confirmedCount: 'Confirmés',
    revenueLabel: 'Revenus',
    myProfileTab: 'Profil & Photo',
    myPanelTag: 'Espace Personnel Barbier',
    photoUrlLabel: 'URL Photo de Profil',
    photoUrlPlaceholder: 'https://... coller le lien image',
    uploadPhotoBtn: 'Choisir une photo',
    uploadingPhotoBtn: 'Envoi...',
    photoPresetsLabel: 'Photos du Studio',
    photoUploadFallbackErr: 'Échec de l’envoi. Collez une URL ou choisissez une photo studio.',
    whatsappNumberLabel: 'Numéro WhatsApp (notifications)',
    whatsappNumberPlaceholder: '+994 50 000 00 00',
    barberVisibilityLabel: 'Visibilité client',
    barberActiveDesc: 'Actif — visible pour les réservations',
    barberHiddenDesc: 'Inactif — masqué temporairement',
    newService: 'Ajouter un service',
    editServiceTitle: 'Modifier le service',
    addBtn: 'Ajouter',
    addingBtn: 'Ajout...',
    saveChangesBtn: 'Enregistrer',
    savingBtn: 'Enregistrement...',
    cancelEditBtn: 'Annuler',
    editAction: 'Modifier',
    activeStatus: 'Actif',
    hiddenStatus: 'Inactif',
    hideAction: 'Désactiver',
    showAction: 'Activer',
    assignedServicesLabel: 'Vos services proposés',
    allServicesHint: 'Si vide, tous les services actifs s’appliquent',
    namePlaceholder: 'Nom du barbier',
    specialtyPlaceholder: 'Spécialité (ex: Skin Fade)',
    expPlaceholder: 'Expérience (ex: 8 ans)',
    bioPlaceholder: 'Courte bio...',
    serviceNamePlaceholder: 'Nom du service',
    serviceDescPlaceholder: 'Description courte...',
    catLabels: { haircut: 'Cheveux', beard: 'Barbe', styling: 'Coiffage', premium: 'VIP' },
  },
};

const STORAGE_KEY = 'barber_club_lang';

function getInitialLang(): LangCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as LangCode | null;
    if (saved && saved in TRANSLATIONS) {
      return saved;
    }
  } catch {
    // Ignore storage issues
  }
  return 'az';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(getInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage issues
    }
  }, [lang]);

  const setLang = (next: LangCode) => {
    setLangState(next);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const GALLERY_UI: Record<
  LangCode,
  {
    allBarbers: string;
    viewAll: string;
    emptyTitle: string;
    emptyDesc: string;
    homeEmptyHint: string;
    adminTab: string;
    adminSectionTitle: string;
    adminSectionHint: string;
    adminAddBtn: string;
    adminAddingBtn: string;
    adminUploadBtn: string;
    adminUploadingBtn: string;
    adminUrlPlaceholder: string;
    adminTitlePlaceholder: string;
    adminEmpty: string;
    adminAddedMsg: string;
    adminUrlRequiredErr: string;
    bookWithBarber: string;
    photosCountUnit: string;
  }
> = {
  az: {
    allBarbers: 'Hamısı',
    viewAll: 'Hamısına bax',
    emptyTitle: 'Qalereya hələ boşdur',
    emptyDesc: 'Ustalarımız gördüyü işlərin şəkillərini tezliklə əlavə edəcək.',
    homeEmptyHint: 'Ustaların əl işləri əlavə olunduqca burada paylaşılacaq',
    adminTab: 'Qalereya',
    adminSectionTitle: 'İş Qalereyam',
    adminSectionHint: 'Yalnız öz işlərinizin şəkillərini əlavə edin və ya silin',
    adminAddBtn: 'Qalereyaya Əlavə Et',
    adminAddingBtn: 'Əlavə edilir...',
    adminUploadBtn: 'Cihazdan Şəkil Yüklə',
    adminUploadingBtn: 'Yüklənir...',
    adminUrlPlaceholder: 'https://... iş şəkli linki (və ya yuxarıdan yükləyin)',
    adminTitlePlaceholder: 'İşin adı / qısa qeyd (məs: Skin Fade)',
    adminEmpty: 'Hələ qalereyanıza şəkil əlavə etməmisiniz.',
    adminAddedMsg: 'Şəkil qalereyaya əlavə olundu.',
    adminUrlRequiredErr: 'Zəhmət olmasa şəkil yükləyin və ya link daxil edin.',
    bookWithBarber: 'Bu usta ilə rezerv et',
    photosCountUnit: 'şəkil',
  },
  tr: {
    allBarbers: 'Tümü',
    viewAll: 'Tümünü gör',
    emptyTitle: 'Galeri henüz boş',
    emptyDesc: 'Ustalarımız yaptığı çalışmaların fotoğraflarını yakında ekleyecek.',
    homeEmptyHint: 'Ustaların çalışmaları eklendikçe burada paylaşılacak',
    adminTab: 'Galeri',
    adminSectionTitle: 'Çalışma Galerim',
    adminSectionHint: 'Yalnızca kendi çalışmalarınızın fotoğraflarını ekleyin veya silin',
    adminAddBtn: 'Galeriye Ekle',
    adminAddingBtn: 'Ekleniyor...',
    adminUploadBtn: 'Cihazdan Fotoğraf Yükle',
    adminUploadingBtn: 'Yükleniyor...',
    adminUrlPlaceholder: 'https://... çalışma görseli linki (veya yukarıdan yükleyin)',
    adminTitlePlaceholder: 'Çalışma adı / kısa not (örn: Skin Fade)',
    adminEmpty: 'Henüz galerinize fotoğraf eklemediniz.',
    adminAddedMsg: 'Fotoğraf galeriye eklendi.',
    adminUrlRequiredErr: 'Lütfen fotoğraf yükleyin veya link girin.',
    bookWithBarber: 'Bu ustayla randevu al',
    photosCountUnit: 'fotoğraf',
  },
  en: {
    allBarbers: 'All',
    viewAll: 'View all',
    emptyTitle: 'Gallery is empty',
    emptyDesc: 'Our barbers will publish photos of their recent cuts here soon.',
    homeEmptyHint: 'Fresh cuts will appear here as barbers upload their work',
    adminTab: 'Gallery',
    adminSectionTitle: 'My Work Gallery',
    adminSectionHint: 'Add or remove photos showcasing your own barber work',
    adminAddBtn: 'Add to Gallery',
    adminAddingBtn: 'Adding...',
    adminUploadBtn: 'Upload Photo from Device',
    adminUploadingBtn: 'Uploading...',
    adminUrlPlaceholder: 'https://... image link (or upload above)',
    adminTitlePlaceholder: 'Work title / short note (e.g. Skin Fade)',
    adminEmpty: 'You have not added any photos to your gallery yet.',
    adminAddedMsg: 'Photo added to gallery.',
    adminUrlRequiredErr: 'Please upload a photo or paste an image URL.',
    bookWithBarber: 'Book with this barber',
    photosCountUnit: 'photos',
  },
  ru: {
    allBarbers: 'Все',
    viewAll: 'Смотреть все',
    emptyTitle: 'Галерея пока пуста',
    emptyDesc: 'Наши мастера скоро добавят фотографии своих работ.',
    homeEmptyHint: 'Работы мастеров появятся здесь сразу после публикации',
    adminTab: 'Галерея',
    adminSectionTitle: 'Моя галерея работ',
    adminSectionHint: 'Добавляйте и удаляйте только свои фотографии работ',
    adminAddBtn: 'Добавить в галерею',
    adminAddingBtn: 'Добавление...',
    adminUploadBtn: 'Загрузить с устройства',
    adminUploadingBtn: 'Загрузка...',
    adminUrlPlaceholder: 'https://... ссылка на фото (или загрузите выше)',
    adminTitlePlaceholder: 'Название работы (напр. Skin Fade)',
    adminEmpty: 'Вы ещё не добавили фотографии в свою галерею.',
    adminAddedMsg: 'Фотография добавлена в галерею.',
    adminUrlRequiredErr: 'Загрузите фото или укажите ссылку.',
    bookWithBarber: 'Записаться к мастеру',
    photosCountUnit: 'фото',
  },
  de: {
    allBarbers: 'Alle',
    viewAll: 'Alle ansehen',
    emptyTitle: 'Galerie ist noch leer',
    emptyDesc: 'Unsere Barbiere laden bald Fotos ihrer Arbeiten hier hoch.',
    homeEmptyHint: 'Neue Arbeiten erscheinen hier, sobald Barbiere sie hochladen',
    adminTab: 'Galerie',
    adminSectionTitle: 'Meine Arbeitsgalerie',
    adminSectionHint: 'Nur Fotos Ihrer eigenen Arbeiten hinzufügen oder löschen',
    adminAddBtn: 'Zur Galerie hinzufügen',
    adminAddingBtn: 'Wird hinzugefügt...',
    adminUploadBtn: 'Foto vom Gerät hochladen',
    adminUploadingBtn: 'Wird hochgeladen...',
    adminUrlPlaceholder: 'https://... Bild-URL (oder oben hochladen)',
    adminTitlePlaceholder: 'Titel / Notiz (z.B. Skin Fade)',
    adminEmpty: 'Sie haben noch keine Fotos in Ihrer Galerie.',
    adminAddedMsg: 'Foto zur Galerie hinzugefügt.',
    adminUrlRequiredErr: 'Bitte ein Foto hochladen oder eine Bild-URL eingeben.',
    bookWithBarber: 'Bei diesem Barbier buchen',
    photosCountUnit: 'Fotos',
  },
  fr: {
    allBarbers: 'Tous',
    viewAll: 'Tout voir',
    emptyTitle: 'La galerie est vide',
    emptyDesc: 'Nos barbiers publieront bientôt des photos de leurs réalisations.',
    homeEmptyHint: 'Les créations apparaîtront ici dès leur publication',
    adminTab: 'Galerie',
    adminSectionTitle: 'Ma Galerie de Travaux',
    adminSectionHint: 'Ajoutez ou supprimez uniquement vos propres photos',
    adminAddBtn: 'Ajouter à la galerie',
    adminAddingBtn: 'Ajout...',
    adminUploadBtn: 'Importer depuis l’appareil',
    adminUploadingBtn: 'Envoi...',
    adminUrlPlaceholder: 'https://... lien image (ou importez ci-dessus)',
    adminTitlePlaceholder: 'Titre / note (ex: Skin Fade)',
    adminEmpty: 'Vous n’avez pas encore ajouté de photos à votre galerie.',
    adminAddedMsg: 'Photo ajoutée à la galerie.',
    adminUrlRequiredErr: 'Veuillez importer une photo ou coller un lien.',
    bookWithBarber: 'Réserver avec ce barbier',
    photosCountUnit: 'photos',
  },
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
