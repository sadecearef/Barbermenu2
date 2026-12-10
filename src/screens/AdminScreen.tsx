import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  Clock,
  Database,
  Eye,
  EyeOff,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Scissors,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { BARBER_PHOTO_PRESETS, DEFAULT_BARBERS } from '../data/defaults';
import { GALLERY_UI, PROFILE_ADMIN_UI, useLanguage } from '../i18n';
import {
  adminAddGalleryItem,
  adminDeleteGalleryItem,
  adminDeleteService,
  adminSaveOwnBarber,
  adminSaveService,
  adminUpdateBookingStatus,
  buildWhatsAppUrl,
  seedCatalogForBarberAdmin,
  subscribeBarberBookingsAdmin,
  uploadBarberPhoto,
  uploadGalleryPhoto,
} from '../services/firestoreService';
import type {
  Barber,
  Booking,
  BookingStatus,
  FixedBarberId,
  GalleryItem,
  Service,
  ServiceCategoryKey,
} from '../types';
import { EditorialImage } from '../components/Icons';

interface AdminScreenProps {
  user: FirebaseUser;
  adminBarberId: FixedBarberId;
  barber: Barber;
  services: Service[];
  galleryItems: GalleryItem[];
  onCatalogRefresh: () => void;
  onBackHome: () => void;
}

const STATUS_BADGE_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-[#E2B466]/14 text-[#ECC98A] border-[#E2B466]/35',
  confirmed: 'bg-[#10B981]/14 text-[#6EE7B7] border-[#10B981]/35',
  cancelled: 'bg-[#F43F5E]/12 text-[#FDA4AF] border-[#F43F5E]/30',
  completed: 'bg-[#3B82F6]/14 text-[#93C5FD] border-[#3B82F6]/35',
};

const STATUS_LEFT_BORDER: Record<BookingStatus, string> = {
  pending: 'border-l-[#E2B466]',
  confirmed: 'border-l-[#6EE7B7]',
  cancelled: 'border-l-[#F43F5E]',
  completed: 'border-l-[#7CB7FF]',
};

const CATEGORIES: ServiceCategoryKey[] = ['haircut', 'beard', 'styling', 'premium'];

export function AdminScreen({
  user,
  adminBarberId,
  barber,
  services,
  galleryItems,
  onCatalogRefresh,
  onBackHome,
}: AdminScreenProps) {
  const { lang, t } = useLanguage();
  const ui = PROFILE_ADMIN_UI[lang];
  const gUi = GALLERY_UI[lang];

  const [section, setSection] = useState<'bookings' | 'profile' | 'gallery' | 'services'>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<'all' | BookingStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState('');

  // Barber Personal Gallery Upload State
  const [galTitle, setGalTitle] = useState('');
  const [galImageUrl, setGalImageUrl] = useState('');
  const [galUploading, setGalUploading] = useState(false);
  const [galError, setGalError] = useState('');
  const [galSavedMsg, setGalSavedMsg] = useState('');
  const galFileInputRef = useRef<HTMLInputElement | null>(null);

  const ownGalleryItems = useMemo(
    () => galleryItems.filter((item) => item.barberId === adminBarberId),
    [galleryItems, adminBarberId],
  );

  // Own Barber Profile & Photo Editor State
  const defaultDef = DEFAULT_BARBERS.find((b) => b.id === adminBarberId) || DEFAULT_BARBERS[0];
  const [bName, setBName] = useState(barber.name || defaultDef.name);
  const [bSpecialty, setBSpecialty] = useState(barber.specialty || defaultDef.specialty);
  const [bExp, setBExp] = useState(barber.experience || defaultDef.experience);
  const [bBio, setBBio] = useState(barber.bio || defaultDef.bio);
  const [bPhoto, setBPhoto] = useState(barber.photoUrl || defaultDef.photoUrl);
  const [bWhatsapp, setBWhatsapp] = useState(
    barber.whatsappPhone ?? defaultDef.whatsappPhone ?? '',
  );
  const [bActive, setBActive] = useState(barber.active);
  const [bServiceIds, setBServiceIds] = useState<string[]>(
    barber.serviceIds && barber.serviceIds.length > 0
      ? barber.serviceIds
      : services.filter((s) => s.active).map((s) => s.id),
  );
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setBName(barber.name || defaultDef.name);
    setBSpecialty(barber.specialty || defaultDef.specialty);
    setBExp(barber.experience || defaultDef.experience);
    setBBio(barber.bio || defaultDef.bio);
    setBPhoto(barber.photoUrl || defaultDef.photoUrl);
    setBWhatsapp(barber.whatsappPhone ?? defaultDef.whatsappPhone ?? '');
    setBActive(barber.active);
    setBServiceIds(
      barber.serviceIds && barber.serviceIds.length > 0
        ? barber.serviceIds
        : services.filter((s) => s.active).map((s) => s.id),
    );
  }, [barber, defaultDef, services]);

  // Service Create/Edit Form State
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [sName, setSName] = useState('');
  const [sDesc, setSDesc] = useState('');
  const [sDuration, setSDuration] = useState('45');
  const [sPrice, setSPrice] = useState('25');
  const [sCat, setSCat] = useState<ServiceCategoryKey>('haircut');
  const [sImageUrl, setSImageUrl] = useState('');
  const [sActive, setSActive] = useState(true);
  const [sSortOrder, setSSortOrder] = useState(1);

  useEffect(() => {
    const unsub = subscribeBarberBookingsAdmin(adminBarberId, setBookings);
    return () => unsub();
  }, [adminBarberId]);

  const stats = useMemo(() => {
    let pending = 0;
    let confirmed = 0;
    let revenue = 0;
    for (const b of bookings) {
      if (b.status === 'pending') pending += 1;
      if (b.status === 'confirmed') confirmed += 1;
      if (b.status === 'confirmed' || b.status === 'completed') {
        revenue += Number(b.priceAzn) || 0;
      }
    }
    return { pending, confirmed, revenue };
  }, [bookings]);

  const filteredBookings = useMemo(
    () => (filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)),
    [bookings, filter],
  );

  const formatDateLocal = (dateIso: string): string => {
    const [y, m, d] = dateIso.split('-').map(Number);
    if (!y || !m || !d) return dateIso;
    return `${d} ${t.months[m - 1]}`;
  };

  const handleSeedCatalog = async () => {
    setSyncMsg('');
    const seeded = await seedCatalogForBarberAdmin(user);
    setSyncMsg(seeded ? t.savedMsg : 'OK');
    onCatalogRefresh();
    setTimeout(() => setSyncMsg(''), 2500);
  };

  const handleBookingStatus = async (booking: Booking, status: BookingStatus) => {
    setBusyId(booking.id);
    try {
      await adminUpdateBookingStatus(booking, status);
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleQuickVisibility = async () => {
    setBusyId('toggle_active');
    try {
      const nextActive = !bActive;
      setBActive(nextActive);
      await adminSaveOwnBarber({
        id: adminBarberId,
        name: bName || barber.name,
        specialty: bSpecialty || barber.specialty,
        experience: bExp || barber.experience,
        bio: bBio || barber.bio,
        photoUrl: bPhoto || barber.photoUrl,
        whatsappPhone: bWhatsapp,
        email: user.email || barber.email || '',
        active: nextActive,
        sortOrder: barber.sortOrder || defaultDef.sortOrder,
        serviceIds: bServiceIds,
      });
      onCatalogRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const toggleBarberServiceId = (serviceId: string) => {
    setBServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  const handleUploadPhotoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError('');
    setPhotoUploading(true);
    try {
      const url = await uploadBarberPhoto(adminBarberId, file);
      setBPhoto(url);
    } catch {
      setPhotoError(ui.photoUploadFallbackErr);
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSaveOwnBarber = async (e: FormEvent) => {
    e.preventDefault();
    if (!bName.trim() || !bSpecialty.trim()) return;
    setBusyId('save_barber');
    setProfileSavedMsg('');
    try {
      await adminSaveOwnBarber({
        id: adminBarberId,
        name: bName,
        specialty: bSpecialty,
        experience: bExp || defaultDef.experience,
        bio: bBio || defaultDef.bio,
        photoUrl: bPhoto || defaultDef.photoUrl,
        whatsappPhone: bWhatsapp,
        email: user.email || barber.email || '',
        active: bActive,
        sortOrder: barber.sortOrder || defaultDef.sortOrder,
        serviceIds: bServiceIds,
      });
      onCatalogRefresh();
      setProfileSavedMsg(t.savedMsg);
      setTimeout(() => setProfileSavedMsg(''), 2500);
    } finally {
      setBusyId(null);
    }
  };

  const openNewServiceForm = () => {
    if (showServiceForm && !editingServiceId) {
      setShowServiceForm(false);
      return;
    }
    setEditingServiceId(null);
    setSName('');
    setSDesc('');
    setSDuration('45');
    setSPrice('25');
    setSCat('haircut');
    setSImageUrl('');
    setSActive(true);
    setSSortOrder(services.length + 1);
    setShowServiceForm(true);
  };

  const openEditServiceForm = (svc: Service) => {
    setEditingServiceId(svc.id);
    setSName(svc.name);
    setSDesc(svc.description);
    setSDuration(String(svc.durationMin));
    setSPrice(String(svc.priceAzn));
    setSCat(svc.categoryKey);
    setSImageUrl(svc.imageUrl || '');
    setSActive(svc.active);
    setSSortOrder(svc.sortOrder || 1);
    setShowServiceForm(true);
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!sName.trim() || !sDesc.trim()) return;
    setBusyId('save_service');
    try {
      await adminSaveService({
        id: editingServiceId || undefined,
        name: sName,
        description: sDesc,
        durationMin: Number(sDuration) || 30,
        priceAzn: Number(sPrice) || 20,
        categoryKey: sCat,
        imageUrl: sImageUrl,
        active: sActive,
        sortOrder: sSortOrder,
      });
      setEditingServiceId(null);
      setShowServiceForm(false);
      onCatalogRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleService = async (service: Service) => {
    setBusyId(service.id);
    try {
      await adminSaveService({ ...service, active: !service.active });
      onCatalogRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteService = async (id: string) => {
    setBusyId(id);
    try {
      await adminDeleteService(id);
      if (editingServiceId === id) {
        setEditingServiceId(null);
        setShowServiceForm(false);
      }
      onCatalogRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadGalleryFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setGalError('');
    setGalUploading(true);
    try {
      const url = await uploadGalleryPhoto(adminBarberId, file);
      setGalImageUrl(url);
    } catch {
      setGalError(ui.photoUploadFallbackErr);
    } finally {
      setGalUploading(false);
    }
  };

  const handleAddGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    setGalError('');
    setGalSavedMsg('');
    if (!galImageUrl.trim()) {
      setGalError(gUi.adminUrlRequiredErr);
      return;
    }
    setBusyId('add_gallery');
    try {
      await adminAddGalleryItem({
        barberId: adminBarberId,
        barberName: bName || barber.name || defaultDef.name,
        title: galTitle,
        imageUrl: galImageUrl,
      });
      setGalTitle('');
      setGalImageUrl('');
      setGalSavedMsg(gUi.adminAddedMsg);
      setTimeout(() => setGalSavedMsg(''), 2500);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    setBusyId(id);
    try {
      await adminDeleteGalleryItem(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="px-3.5 pt-3.5 pb-8 space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E2B466] hover:text-[#ECC98A] transition-colors h-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.goBack}</span>
        </button>

        <button
          type="button"
          onClick={handleSeedCatalog}
          className="h-7.5 px-3 rounded-full border border-[#7CB7FF]/35 bg-[#162032] text-[10px] font-semibold text-[#93C5FD] hover:border-[#7CB7FF] flex items-center gap-1.5 transition-colors"
        >
          <Database className="w-3 h-3" />
          <span>{t.syncBtn}</span>
        </button>
      </div>

      {/* Executive Per-Barber Hero Header */}
      <section
        className="rounded-[22px] border border-[#2D3A4E] p-4 space-y-3.5 relative overflow-hidden shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
        style={{
          background:
            'linear-gradient(145deg, #1B2434 0%, #131924 58%, #0E1117 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, #7CB7FF 0%, transparent 70%)',
          }}
        />

        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-13 h-13 rounded-2xl overflow-hidden border border-[#E2B466]/55 bg-[#0E1117] shrink-0">
              <EditorialImage
                src={bPhoto}
                alt={bName}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-[0.18em] uppercase text-[#7CB7FF]">
                <ShieldCheck className="w-3 h-3" />
                {ui.myPanelTag}
              </span>
              <h1 className="font-display text-xl font-bold text-[#F7F5F0] truncate leading-tight">
                {bName}
              </h1>
              <p className="text-[10px] text-[#9AA6B8] truncate">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={busyId === 'toggle_active'}
            onClick={handleToggleQuickVisibility}
            className={`h-8 px-3 rounded-full border text-[10px] font-bold flex items-center gap-1.5 shrink-0 transition-all active:scale-95 ${
              bActive
                ? 'bg-[#10B981]/15 border-[#10B981]/45 text-[#6EE7B7]'
                : 'bg-[#F43F5E]/14 border-[#F43F5E]/40 text-[#FDA4AF]'
            }`}
          >
            {bActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            <span>{bActive ? ui.activeStatus : ui.hiddenStatus}</span>
          </button>
        </div>

        {syncMsg && <p className="text-[11px] text-[#6EE7B7]">{syncMsg}</p>}

        {/* Isolated Barber KPI Row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#0E1117]/80 border border-[#263042] px-2.5 py-2 text-center">
            <p className="text-sm font-bold text-[#ECC98A] tabular-nums">{stats.pending}</p>
            <p className="text-[9px] text-[#9AA6B8] uppercase tracking-wider mt-0.5">
              {ui.pendingCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#0E1117]/80 border border-[#263042] px-2.5 py-2 text-center">
            <p className="text-sm font-bold text-[#6EE7B7] tabular-nums">{stats.confirmed}</p>
            <p className="text-[9px] text-[#9AA6B8] uppercase tracking-wider mt-0.5">
              {ui.confirmedCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#0E1117]/80 border border-[#263042] px-2.5 py-2 text-center">
            <p className="text-sm font-bold text-[#7CB7FF] tabular-nums">
              {stats.revenue} AZN
            </p>
            <p className="text-[9px] text-[#9AA6B8] uppercase tracking-wider mt-0.5">
              {ui.revenueLabel}
            </p>
          </div>
        </div>
      </section>

      {/* Clean 4-Section Switcher: Bookings | My Profile & Photo | Gallery | Services */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-[#12161F] border border-[#27303F]">
        {(
          [
            { key: 'bookings', label: t.adminBookingsTab, count: bookings.length },
            { key: 'profile', label: ui.myProfileTab, count: null },
            { key: 'gallery', label: gUi.adminTab, count: ownGalleryItems.length },
            { key: 'services', label: t.adminServicesTab, count: services.length },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSection(tab.key)}
            className={`h-8.5 px-1.5 rounded-full text-[10px] font-semibold flex items-center justify-center gap-1 transition-all ${
              section === tab.key
                ? 'bg-[#7CB7FF] text-[#0E1117]'
                : 'text-[#9AA6B8] hover:text-[#F7F5F0]'
            }`}
          >
            <span className="truncate">{tab.label}</span>
            {tab.count !== null && (
              <span
                className={`text-[8px] px-1 rounded-full tabular-nums shrink-0 ${
                  section === tab.key
                    ? 'bg-[#0E1117]/20 text-[#0E1117]'
                    : 'bg-[#1D2432] text-[#B5C0D0]'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* SECTION 1: ISOLATED BARBER BOOKINGS */}
      {section === 'bookings' && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { key: 'all', label: t.filterAll },
                { key: 'pending', label: t.statusLabels.pending },
                { key: 'confirmed', label: t.statusLabels.confirmed },
                { key: 'completed', label: t.statusLabels.completed },
                { key: 'cancelled', label: t.statusLabels.cancelled },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-3 h-7 rounded-full text-[10px] font-semibold whitespace-nowrap border transition-colors ${
                  filter === f.key
                    ? 'bg-[#E2B466] text-[#0E1117] border-[#E2B466]'
                    : 'bg-[#151A24] border-[#27303F] text-[#9AA6B8] hover:text-[#F7F5F0]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-[18px] warm-card p-6 text-center text-xs text-[#9AA6B8]">
              {t.noBookingsFound}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredBookings.map((booking) => {
                const customerWaUrl = buildWhatsAppUrl(
                  booking.customerPhone,
                  `Salam ${booking.customerName}! ${booking.barberName} (${formatDateLocal(booking.date)} · ${booking.time}, ${booking.serviceName}) rezervasiyanızla bağlı yazırıq.`,
                );

                return (
                  <div
                    key={booking.id}
                    className={`rounded-[18px] warm-card border-l-[3px] ${STATUS_LEFT_BORDER[booking.status]} p-3.5 space-y-2.5`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#F7F5F0] truncate">
                          {booking.customerName}
                        </p>
                        <a
                          href={`tel:${booking.customerPhone}`}
                          className="inline-flex items-center gap-1 text-[11px] text-[#6EE7B7] hover:underline tabular-nums mt-0.5"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          <span>{booking.customerPhone}</span>
                        </a>
                      </div>
                      <span
                        className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${STATUS_BADGE_STYLES[booking.status]}`}
                      >
                        {t.statusLabels[booking.status]}
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#0E1117]/80 border border-[#232B3A] px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-semibold text-[#F7F5F0] truncate">
                          {booking.serviceName}
                        </p>
                        <p className="text-[10px] text-[#8FA4C2] flex items-center gap-1.5 tabular-nums">
                          <Calendar className="w-2.5 h-2.5" />
                          <span>
                            {formatDateLocal(booking.date)} · {booking.time}
                          </span>
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#ECC98A] tabular-nums shrink-0">
                        {booking.priceAzn} AZN
                      </span>
                    </div>

                    {booking.notes && (
                      <p className="text-[10px] text-[#A7B1C0] bg-[#10141C] border border-[#232B3A] rounded-lg px-2.5 py-1.5 italic">
                        “{booking.notes}”
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                      {booking.status === 'pending' && (
                        <button
                          type="button"
                          disabled={busyId === booking.id}
                          onClick={() => handleBookingStatus(booking, 'confirmed')}
                          className="flex-1 min-w-[100px] h-8 rounded-full cta-gold-btn text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95 transition-transform disabled:opacity-50"
                        >
                          <Check className="w-3 h-3" />
                          <span>{t.confirmBtn}</span>
                        </button>
                      )}
                      {booking.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={busyId === booking.id}
                          onClick={() => handleBookingStatus(booking, 'completed')}
                          className="flex-1 min-w-[100px] h-8 rounded-full bg-[#3B82F6]/18 border border-[#7CB7FF]/45 text-[#93C5FD] text-[11px] font-semibold flex items-center justify-center gap-1 active:scale-95 transition-transform disabled:opacity-50"
                        >
                          <Check className="w-3 h-3" />
                          <span>{t.completedBtn}</span>
                        </button>
                      )}
                      {customerWaUrl && (
                        <a
                          href={customerWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-8 px-3 rounded-full bg-[#25D366]/15 border border-[#25D366]/45 text-[#6EE7B7] text-[10px] font-semibold flex items-center justify-center gap-1 hover:bg-[#25D366]/25 transition-colors"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>{t.whatsappReplyBtn}</span>
                        </a>
                      )}
                      {(booking.status === 'pending' || booking.status === 'confirmed') && (
                        <button
                          type="button"
                          disabled={busyId === booking.id}
                          onClick={() => handleBookingStatus(booking, 'cancelled')}
                          className="h-8 px-3 rounded-full border border-[#2B3444] text-[11px] text-[#CBD5E1] hover:border-[#F43F5E]/45 hover:text-[#FDA4AF] flex items-center justify-center gap-1 active:scale-95 transition-all disabled:opacity-50"
                        >
                          <X className="w-3 h-3" />
                          <span>{t.cancelBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: OWN BARBER PROFILE, PHOTO STUDIO & WHATSAPP (NO ADD/DELETE BARBER) */}
      {section === 'profile' && (
        <form onSubmit={handleSaveOwnBarber} className="space-y-3.5">
          {/* Barber Photo Studio Card */}
          <div className="rounded-[20px] warm-card p-4 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#E2B466]/60 bg-[#0E1117] shrink-0">
                <EditorialImage
                  src={bPhoto}
                  alt={bName}
                  className="w-full h-full object-cover object-top"
                />
                <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#0E1117]/85 border border-[#E2B466]/45 flex items-center justify-center text-[#ECC98A]">
                  <Camera className="w-3 h-3" />
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <p className="text-xs font-bold text-[#F7F5F0] flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#E2B466]" />
                  <span>{ui.photoUrlLabel}</span>
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPhotoFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={photoUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-8.5 px-3 rounded-full border border-[#7CB7FF]/45 bg-[#162032] text-[11px] font-semibold text-[#93C5FD] hover:border-[#7CB7FF] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{photoUploading ? ui.uploadingPhotoBtn : ui.uploadPhotoBtn}</span>
                </button>
              </div>
            </div>

            {photoError && (
              <p className="text-[10px] text-[#ECC98A] bg-[#D4A359]/10 border border-[#D4A359]/30 rounded-xl px-2.5 py-1.5">
                {photoError}
              </p>
            )}

            <div>
              <input
                type="url"
                value={bPhoto}
                onChange={(e) => setBPhoto(e.target.value)}
                placeholder={ui.photoUrlPlaceholder}
                maxLength={500}
                className="w-full h-9 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-medium text-[#9AA6B8]">
                {ui.photoPresetsLabel}
              </p>
              <div className="flex items-center gap-2">
                {BARBER_PHOTO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setBPhoto(preset.src)}
                    className={`w-11 h-11 rounded-xl overflow-hidden border transition-all ${
                      bPhoto === preset.src
                        ? 'border-[#E2B466] ring-2 ring-[#E2B466]/50'
                        : 'border-[#27303F] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <EditorialImage
                      src={preset.src}
                      alt={preset.label}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* WhatsApp Notification & Status Card */}
          <div className="rounded-[20px] warm-card p-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-[#F7F5F0] flex items-center gap-1.5 mb-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                <span>{ui.whatsappNumberLabel}</span>
              </label>
              <input
                type="tel"
                value={bWhatsapp}
                onChange={(e) => setBWhatsapp(e.target.value)}
                placeholder={ui.whatsappNumberPlaceholder}
                maxLength={30}
                className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] tabular-nums placeholder:text-[#5B6576] focus:outline-none focus:border-[#25D366]/60"
              />
            </div>

            <div className="pt-2 border-t border-[#252D3B] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#F7F5F0] flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#E2B466]" />
                  <span>{ui.barberVisibilityLabel}</span>
                </p>
                <p className="text-[10px] text-[#9AA6B8] mt-0.5 leading-snug">
                  {bActive ? ui.barberActiveDesc : ui.barberHiddenDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBActive((prev) => !prev)}
                className={`h-8 px-3 rounded-full border text-[10px] font-bold shrink-0 transition-colors ${
                  bActive
                    ? 'bg-[#10B981]/18 border-[#10B981]/50 text-[#6EE7B7]'
                    : 'bg-[#F43F5E]/15 border-[#F43F5E]/40 text-[#FDA4AF]'
                }`}
              >
                {bActive ? ui.activeStatus : ui.hiddenStatus}
              </button>
            </div>
          </div>

          {/* Professional Details & Assigned Services */}
          <div className="rounded-[20px] warm-card p-4 space-y-3">
            <input
              type="text"
              value={bName}
              onChange={(e) => setBName(e.target.value)}
              placeholder={ui.namePlaceholder}
              maxLength={80}
              required
              className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={bSpecialty}
                onChange={(e) => setBSpecialty(e.target.value)}
                placeholder={ui.specialtyPlaceholder}
                maxLength={100}
                required
                className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
              />
              <input
                type="text"
                value={bExp}
                onChange={(e) => setBExp(e.target.value)}
                placeholder={ui.expPlaceholder}
                maxLength={40}
                className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
              />
            </div>

            <textarea
              value={bBio}
              onChange={(e) => setBBio(e.target.value)}
              placeholder={ui.bioPlaceholder}
              rows={2}
              maxLength={300}
              className="w-full p-2.5 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60 resize-none"
            />

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-[#D6DCE6]">
                  {ui.assignedServicesLabel}
                </p>
                <span className="text-[10px] text-[#7CB7FF] tabular-nums">
                  {bServiceIds.length}/{services.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {services.map((svc) => {
                  const selected = bServiceIds.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleBarberServiceId(svc.id)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border flex items-center gap-1 transition-all ${
                        selected
                          ? 'bg-[#E2B466]/20 border-[#E2B466] text-[#ECC98A]'
                          : 'bg-[#0E1117] border-[#27303F] text-[#8E98A8] hover:text-[#F7F5F0]'
                      }`}
                    >
                      {selected && <Check className="w-2.5 h-2.5" />}
                      <span>{svc.name}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[9px] text-[#7D8798]">{ui.allServicesHint}</p>
            </div>

            {profileSavedMsg && (
              <p className="text-[11px] text-[#6EE7B7] font-semibold">{profileSavedMsg}</p>
            )}

            <button
              type="submit"
              disabled={busyId === 'save_barber'}
              className="cta-gold-btn w-full h-10 rounded-full text-xs font-bold disabled:opacity-50"
            >
              {busyId === 'save_barber' ? ui.savingBtn : ui.saveChangesBtn}
            </button>
          </div>
        </form>
      )}

      {/* SECTION 3: BARBER OWN GALLERY MANAGEMENT */}
      {section === 'gallery' && (
        <div className="space-y-3.5">
          <form
            onSubmit={handleAddGalleryItem}
            className="rounded-[20px] warm-card p-4 space-y-3"
          >
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-[#F7F5F0] flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#E2B466]" />
                <span>{gUi.adminSectionTitle}</span>
              </p>
              <p className="text-[10px] text-[#9AA6B8]">{gUi.adminSectionHint}</p>
            </div>

            <input
              ref={galFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadGalleryFile}
              className="hidden"
            />

            <button
              type="button"
              disabled={galUploading}
              onClick={() => galFileInputRef.current?.click()}
              className="w-full h-9 px-3 rounded-full border border-[#7CB7FF]/45 bg-[#162032] text-[11px] font-semibold text-[#93C5FD] hover:border-[#7CB7FF] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{galUploading ? gUi.adminUploadingBtn : gUi.adminUploadBtn}</span>
            </button>

            <input
              type="url"
              value={galImageUrl}
              onChange={(e) => setGalImageUrl(e.target.value)}
              placeholder={gUi.adminUrlPlaceholder}
              maxLength={1000}
              className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
            />

            {galImageUrl.trim().length >= 5 && (
              <div className="relative h-36 rounded-2xl overflow-hidden border border-[#2B3444] bg-[#0E1117]">
                <EditorialImage
                  src={galImageUrl}
                  alt={galTitle || bName}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <input
              type="text"
              value={galTitle}
              onChange={(e) => setGalTitle(e.target.value)}
              placeholder={gUi.adminTitlePlaceholder}
              maxLength={120}
              className="w-full h-9.5 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
            />

            {galError && (
              <p className="text-[10px] text-[#ECC98A] bg-[#D4A359]/10 border border-[#D4A359]/30 rounded-xl px-2.5 py-1.5">
                {galError}
              </p>
            )}
            {galSavedMsg && (
              <p className="text-[11px] text-[#6EE7B7] font-semibold">{galSavedMsg}</p>
            )}

            <button
              type="submit"
              disabled={busyId === 'add_gallery' || galUploading}
              className="cta-gold-btn w-full h-9.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{busyId === 'add_gallery' ? gUi.adminAddingBtn : gUi.adminAddBtn}</span>
            </button>
          </form>

          {ownGalleryItems.length === 0 ? (
            <div className="rounded-[18px] warm-card p-6 text-center text-xs text-[#9AA6B8]">
              {gUi.adminEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {ownGalleryItems.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-[4/4.5] rounded-[18px] overflow-hidden warm-card group"
                >
                  <EditorialImage
                    src={item.imageUrl}
                    alt={item.title || item.barberName}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(14,17,23,0.08) 40%, rgba(14,17,23,0.92) 100%)',
                    }}
                  />
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleDeleteGalleryItem(item.id)}
                    className="absolute top-2 right-2 w-7.5 h-7.5 rounded-full bg-black/75 border border-[#F43F5E]/50 flex items-center justify-center text-[#FDA4AF] hover:bg-[#F43F5E] hover:text-white transition-colors disabled:opacity-50"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  {item.title && (
                    <p className="absolute bottom-2.5 left-2.5 right-2.5 text-[11px] font-semibold text-[#F7F5F0] line-clamp-2 leading-tight">
                      {item.title}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: SERVICES MANAGEMENT */}
      {section === 'services' && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={openNewServiceForm}
            className="w-full h-9.5 rounded-2xl bg-[#161D28] border border-[#2B3749] hover:border-[#E2B466]/50 px-3.5 flex items-center justify-between text-xs font-semibold text-[#ECC98A] transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              {editingServiceId ? ui.editServiceTitle : ui.newService}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showServiceForm ? 'rotate-180' : ''}`}
            />
          </button>

          {showServiceForm && (
            <form
              onSubmit={handleSaveService}
              className="rounded-[18px] warm-card p-3.5 space-y-2.5 border border-[#E2B466]/35"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#ECC98A]">
                  {editingServiceId ? ui.editServiceTitle : ui.newService}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowServiceForm(false);
                    setEditingServiceId(null);
                  }}
                  className="text-[10px] text-[#9AA6B8] hover:text-[#F7F5F0]"
                >
                  {ui.cancelEditBtn}
                </button>
              </div>

              <input
                type="text"
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                placeholder={ui.serviceNamePlaceholder}
                maxLength={80}
                required
                className="w-full h-9 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
              />
              <input
                type="text"
                value={sDesc}
                onChange={(e) => setSDesc(e.target.value)}
                placeholder={ui.serviceDescPlaceholder}
                maxLength={300}
                required
                className="w-full h-9 px-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] placeholder:text-[#5B6576] focus:outline-none focus:border-[#E2B466]/60"
              />

              <div className="grid grid-cols-4 gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSCat(cat)}
                    className={`h-7.5 rounded-lg text-[10px] font-semibold border transition-colors ${
                      sCat === cat
                        ? 'bg-[#E2B466] text-[#0E1117] border-[#E2B466]'
                        : 'bg-[#0E1117] border-[#27303F] text-[#9AA6B8]'
                    }`}
                  >
                    {ui.catLabels[cat]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <Clock className="w-3 h-3 text-[#7CB7FF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={sDuration}
                    onChange={(e) => setSDuration(e.target.value)}
                    className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] tabular-nums focus:outline-none focus:border-[#E2B466]/60"
                  />
                </div>
                <div className="relative">
                  <span className="text-[10px] font-bold text-[#ECC98A] absolute right-3 top-1/2 -translate-y-1/2">
                    AZN
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={sPrice}
                    onChange={(e) => setSPrice(e.target.value)}
                    className="w-full h-9 pl-3 pr-10 rounded-xl bg-[#0E1117] border border-[#27303F] text-xs text-[#F7F5F0] tabular-nums focus:outline-none focus:border-[#E2B466]/60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busyId === 'save_service'}
                className="cta-gold-btn w-full h-9 rounded-full text-xs font-bold disabled:opacity-50"
              >
                {busyId === 'save_service'
                  ? editingServiceId
                    ? ui.savingBtn
                    : ui.addingBtn
                  : editingServiceId
                    ? ui.saveChangesBtn
                    : ui.addBtn}
              </button>
            </form>
          )}

          <div className="space-y-2">
            {services.map((svc) => (
              <div
                key={svc.id}
                className={`rounded-[16px] warm-card p-3 flex items-center justify-between gap-2.5 ${
                  !svc.active ? 'opacity-70' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#1A2130] border border-[#2B3548] flex items-center justify-center text-[#ECC98A] shrink-0">
                    <Scissors className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-[#F7F5F0] truncate">{svc.name}</p>
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          svc.active ? 'bg-[#6EE7B7]' : 'bg-[#F43F5E]'
                        }`}
                      />
                    </div>
                    <p className="text-[10px] text-[#9AA6B8] tabular-nums truncate">
                      <span className="text-[#ECC98A] font-semibold">{svc.priceAzn} AZN</span> ·{' '}
                      {svc.durationMin} {t.minutes} ·{' '}
                      <span className={svc.active ? 'text-[#6EE7B7]' : 'text-[#FDA4AF]'}>
                        {svc.active ? ui.activeStatus : ui.hiddenStatus}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === svc.id}
                    onClick={() => openEditServiceForm(svc)}
                    className="h-7.5 px-2.5 rounded-full border border-[#7CB7FF]/40 bg-[#182233] text-[10px] font-semibold text-[#93C5FD] hover:border-[#7CB7FF] flex items-center gap-1 transition-colors"
                  >
                    <Pencil className="w-2.5 h-2.5" />
                    <span>{ui.editAction}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === svc.id}
                    onClick={() => handleToggleService(svc)}
                    className="h-7.5 px-2.5 rounded-full border border-[#2B3444] text-[10px] font-medium text-[#D6DCE6] hover:border-[#E2B466]/50 flex items-center gap-1"
                    title={svc.active ? ui.hideAction : ui.showAction}
                  >
                    {svc.active ? (
                      <EyeOff className="w-3 h-3 text-[#FDA4AF]" />
                    ) : (
                      <Eye className="w-3 h-3 text-[#6EE7B7]" />
                    )}
                    <span className="hidden sm:inline">
                      {svc.active ? ui.hideAction : ui.showAction}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === svc.id}
                    onClick={() => handleDeleteService(svc.id)}
                    className="w-7.5 h-7.5 rounded-full border border-[#2B3444] flex items-center justify-center text-[#9AA6B8] hover:text-[#FDA4AF] hover:border-[#F43F5E]/40 transition-colors"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
