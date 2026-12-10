import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  BARBER_ADMINS,
  DEFAULT_BARBERS,
  DEFAULT_SERVICES,
  FIXED_BARBER_IDS,
  LEGACY_BARBER_IDS,
} from '../data/defaults';
import { db, handleFirestoreError, OperationType, storage } from '../firebase';
import {
  FIELD_LIMITS,
  type Barber,
  type Booking,
  type BookingStatus,
  type FixedBarberId,
  type GalleryItem,
  type Service,
  type ServiceCategoryKey,
  type UserProfile,
} from '../types';

export function buildSlotId(barberId: string, date: string, time: string): string {
  return `${barberId}__${date}__${time.replace(':', '')}`;
}

export function getAdminBarberId(user: FirebaseUser | null | undefined): FixedBarberId | null {
  if (!user?.email || !user.emailVerified) return null;
  const normalized = user.email.trim().toLowerCase();
  return BARBER_ADMINS[normalized] || null;
}

export function isAnyAdminEmail(user: FirebaseUser | null | undefined): boolean {
  if (!user?.email) return false;
  return user.email.trim().toLowerCase() in BARBER_ADMINS;
}

export function isVerifiedAdmin(user: FirebaseUser | null | undefined): boolean {
  return Boolean(getAdminBarberId(user));
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 7) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function sanitizeId(val: string, maxLen = 64): string {
  const cleaned = val.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen);
  return cleaned || `id_${Date.now()}`;
}

function sanitizeServiceIds(serviceIds?: string[]): string[] {
  if (!Array.isArray(serviceIds)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of serviceIds) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim().slice(0, 64);
    if (trimmed && FIELD_LIMITS.ID_PATTERN.test(trimmed) && !seen.has(trimmed)) {
      seen.add(trimmed);
      clean.push(trimmed);
    }
    if (clean.length >= FIELD_LIMITS.SERVICE_IDS_MAX) break;
  }
  return clean;
}

const inFlightEnsureProfile = new Map<string, Promise<UserProfile>>();

async function runEnsureUserProfileTransaction(
  firebaseUser: FirebaseUser,
  extraDisplayName?: string,
): Promise<UserProfile> {
  const path = `users/${firebaseUser.uid}`;
  const ref = doc(db, 'users', firebaseUser.uid);

  const verifiedPhone = clampString(firebaseUser.phoneNumber || '', FIELD_LIMITS.PHONE_MAX);
  const trimmedExtraName = extraDisplayName?.trim() || '';
  const rawName =
    trimmedExtraName ||
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0]?.trim() ||
    'Müştəri';
  const safeDisplayName = clampString(rawName, FIELD_LIMITS.DISPLAY_NAME_MAX) || 'Müştəri';

  const rawEmail = firebaseUser.email?.trim() || '';
  const safeEmailRaw = rawEmail.length >= 3 ? rawEmail : 'user@barbershop.az';
  const safeEmail = clampString(safeEmailRaw, FIELD_LIMITS.EMAIL_MAX);
  const expectedRole: 'customer' | 'admin' = isVerifiedAdmin(firebaseUser) ? 'admin' : 'customer';

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);

      if (snap.exists()) {
        const existing = snap.data() as UserProfile;
        const updates: Record<string, unknown> = {};

        if (verifiedPhone && existing.phone !== verifiedPhone) {
          updates.phone = verifiedPhone;
        }
        if (expectedRole === 'admin' && existing.role !== 'admin') {
          updates.role = 'admin';
        }
        if (
          trimmedExtraName &&
          clampString(trimmedExtraName, FIELD_LIMITS.DISPLAY_NAME_MAX) !== existing.displayName
        ) {
          updates.displayName = clampString(trimmedExtraName, FIELD_LIMITS.DISPLAY_NAME_MAX);
        } else if (!existing.displayName || !existing.displayName.trim()) {
          updates.displayName = safeDisplayName;
        }

        if (Object.keys(updates).length > 0) {
          tx.update(ref, {
            ...updates,
            updatedAt: serverTimestamp(),
          });
          return {
            ...existing,
            ...(updates as Partial<UserProfile>),
          };
        }

        return existing;
      }

      const payload: UserProfile = {
        uid: firebaseUser.uid,
        displayName: safeDisplayName,
        email: safeEmail,
        phone: verifiedPhone,
        role: expectedRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      tx.set(ref, payload);
      return payload;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function ensureUserProfile(
  firebaseUser: FirebaseUser,
  extraDisplayName?: string,
): Promise<UserProfile> {
  const previous = inFlightEnsureProfile.get(firebaseUser.uid);
  const task = (previous ? previous.catch(() => null) : Promise.resolve(null)).then(() =>
    runEnsureUserProfileTransaction(firebaseUser, extraDisplayName),
  );

  inFlightEnsureProfile.set(firebaseUser.uid, task);
  try {
    return await task;
  } finally {
    if (inFlightEnsureProfile.get(firebaseUser.uid) === task) {
      inFlightEnsureProfile.delete(firebaseUser.uid);
    }
  }
}

export async function updateUserDisplayName(
  uid: string,
  displayName: string,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampString(displayName, FIELD_LIMITS.DISPLAY_NAME_MAX) || 'Müştəri',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateVerifiedUserPhone(
  uid: string,
  verifiedPhone: string,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      phone: clampString(verifiedPhone, FIELD_LIMITS.PHONE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchServices(includeInactive = false): Promise<Service[]> {
  try {
    const q = includeInactive
      ? query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(50))
      : query(collection(db, 'services'), where('active', '==', true), limit(50));

    const snap = await getDocs(q);
    if (snap.empty && !includeInactive) {
      return DEFAULT_SERVICES;
    }
    const items = snap.docs.map((d) => d.data() as Service);
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    return items.length > 0 ? items : includeInactive ? [] : DEFAULT_SERVICES;
  } catch {
    return includeInactive ? [] : DEFAULT_SERVICES;
  }
}

export async function fetchBarbers(includeInactive = false): Promise<Barber[]> {
  try {
    const q = includeInactive
      ? query(collection(db, 'barbers'), orderBy('sortOrder', 'asc'), limit(20))
      : query(collection(db, 'barbers'), where('active', '==', true), limit(20));

    const snap = await getDocs(q);
    const docsById = new Map<string, Barber>();
    for (const d of snap.docs) {
      const data = d.data() as Barber;
      if (FIXED_BARBER_IDS.includes(data.id as FixedBarberId)) {
        docsById.set(data.id, data);
      }
    }

    if (includeInactive) {
      // Always provide all 3 fixed barbers in admin state (merging stored docs with defaults)
      return DEFAULT_BARBERS.map((def) => docsById.get(def.id) || def).sort(
        (a, b) => a.sortOrder - b.sortOrder,
      );
    }

    if (docsById.size === 0) {
      return DEFAULT_BARBERS;
    }

    const activeItems = Array.from(docsById.values())
      .filter((b) => b.active)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return activeItems;
  } catch {
    return includeInactive ? DEFAULT_BARBERS : DEFAULT_BARBERS;
  }
}

export async function fetchSingleBarber(barberId: FixedBarberId): Promise<Barber> {
  const fallback = DEFAULT_BARBERS.find((b) => b.id === barberId) || DEFAULT_BARBERS[0];
  try {
    const snap = await getDoc(doc(db, 'barbers', barberId));
    if (snap.exists()) {
      return snap.data() as Barber;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export async function seedCatalogForBarberAdmin(user: FirebaseUser): Promise<boolean> {
  const adminBarberId = getAdminBarberId(user);
  if (!adminBarberId) return false;

  try {
    let changed = false;
    const servicesSnap = await getDocs(query(collection(db, 'services'), limit(1)));
    if (servicesSnap.empty) {
      const batch = writeBatch(db);
      for (const svc of DEFAULT_SERVICES) {
        batch.set(doc(db, 'services', svc.id), {
          ...svc,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      changed = true;
    }

    const barberRef = doc(db, 'barbers', adminBarberId);
    const barberSnap = await getDoc(barberRef);
    if (!barberSnap.exists()) {
      const def = DEFAULT_BARBERS.find((b) => b.id === adminBarberId);
      if (def) {
        await setDoc(barberRef, {
          ...def,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        changed = true;
      }
    }

    // Best-effort cleanup of pre-migration legacy barber documents
    for (const legacyId of LEGACY_BARBER_IDS) {
      try {
        const legacyRef = doc(db, 'barbers', legacyId);
        const legacySnap = await getDoc(legacyRef);
        if (legacySnap.exists()) {
          await deleteDoc(legacyRef);
          changed = true;
        }
      } catch {
        // Ignore if already removed or inaccessible
      }
    }

    return changed;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `barbers/${adminBarberId}`);
  }
}

export function subscribeReservedSlots(
  barberId: string,
  date: string,
  onChange: (bookedTimes: string[]) => void,
): Unsubscribe {
  const path = 'booking_slots';
  const q = query(
    collection(db, 'booking_slots'),
    where('status', '==', 'reserved'),
    where('barberId', '==', barberId),
    where('date', '==', date),
    limit(20),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const times = snapshot.docs.map((d) => String(d.data().time || ''));
      onChange(times);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export interface CreateBookingInput {
  user: FirebaseUser;
  customerName: string;
  customerPhone: string;
  barber: Barber;
  service: Service;
  date: string;
  time: string;
  notes: string;
}

export async function createBookingWithLock(input: CreateBookingInput): Promise<Booking> {
  const { user, customerName, customerPhone, barber, service, date, time, notes } = input;
  if (!FIELD_LIMITS.DATE_PATTERN.test(date)) {
    throw new Error('Tarix formatı yanlışdır.');
  }
  if (!FIELD_LIMITS.TIME_PATTERN.test(time)) {
    throw new Error('Saat formatı yanlışdır.');
  }

  const verifiedPhone = clampString(customerPhone || user.phoneNumber || '', FIELD_LIMITS.PHONE_MAX);
  if (verifiedPhone.length < 7) {
    throw new Error('SMS_REQUIRED');
  }

  // Ensure auth ID token carries latest phone_number claim for security rules
  await user.getIdToken(true);

  const slotId = buildSlotId(barber.id, date, time);
  const bookingRef = doc(collection(db, 'bookings'));
  const slotRef = doc(db, 'booking_slots', slotId);

  const sanitizedBooking: Booking = {
    id: bookingRef.id,
    slotId,
    userId: user.uid,
    customerName: clampString(customerName || user.displayName || 'Müştəri', FIELD_LIMITS.DISPLAY_NAME_MAX),
    customerEmail: clampString(user.email || 'user@barbershop.az', FIELD_LIMITS.EMAIL_MAX),
    customerPhone: verifiedPhone,
    barberId: barber.id,
    barberName: clampString(barber.name, FIELD_LIMITS.NAME_MAX),
    serviceId: service.id,
    serviceName: clampString(service.name, FIELD_LIMITS.NAME_MAX),
    priceAzn: Number(service.priceAzn),
    durationMin: Number(service.durationMin),
    date,
    time,
    status: 'pending',
    notes: clampString(notes, FIELD_LIMITS.NOTES_MAX),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await runTransaction(db, async (tx) => {
      const existingSlot = await tx.get(slotRef);
      if (existingSlot.exists()) {
        throw new Error('SLOT_TAKEN');
      }

      tx.set(bookingRef, sanitizedBooking);
      tx.set(slotRef, {
        slotId,
        barberId: barber.id,
        date,
        time,
        bookingId: bookingRef.id,
        status: 'reserved',
        createdAt: serverTimestamp(),
      });
    });

    return {
      ...sanitizedBooking,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'SLOT_TAKEN') {
      throw new Error('Bu saat artıq başqa müştəri tərəfindən rezerv edilib. Zəhmət olmasa başqa saat seçin.');
    }
    handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingRef.id}`);
  }
}

export async function cancelBookingWithUnlock(booking: Booking): Promise<void> {
  const bookingRef = doc(db, 'bookings', booking.id);
  const slotRef = doc(db, 'booking_slots', booking.slotId);

  try {
    await runTransaction(db, async (tx) => {
      const slotSnap = await tx.get(slotRef);
      tx.update(bookingRef, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      if (slotSnap.exists()) {
        tx.delete(slotRef);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
  }
}

export function subscribeUserBookings(
  uid: string,
  onChange: (bookings: Booking[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'bookings'),
    where('userId', '==', uid),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as Booking);
      list.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
      onChange(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    },
  );
}

export function subscribeBarberBookingsAdmin(
  barberId: FixedBarberId,
  onChange: (bookings: Booking[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'bookings'),
    where('barberId', '==', barberId),
    limit(100),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as Booking);
      list.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
      onChange(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, `bookings?barberId=${barberId}`);
    },
  );
}

export async function adminUpdateBookingStatus(
  booking: Booking,
  newStatus: BookingStatus,
): Promise<void> {
  if (newStatus === 'cancelled') {
    await cancelBookingWithUnlock(booking);
    return;
  }

  try {
    await updateDoc(doc(db, 'bookings', booking.id), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
  }
}

export async function adminSaveOwnBarber(input: {
  id: FixedBarberId;
  name: string;
  specialty: string;
  experience: string;
  bio: string;
  photoUrl: string;
  whatsappPhone?: string;
  email?: string;
  active: boolean;
  sortOrder: number;
  serviceIds?: string[];
}): Promise<void> {
  const id = input.id;
  if (!FIXED_BARBER_IDS.includes(id)) {
    throw new Error('Invalid barber ID');
  }
  const ref = doc(db, 'barbers', id);
  const cleanServiceIds = sanitizeServiceIds(input.serviceIds);
  const whatsappPhone = clampString(input.whatsappPhone || '', FIELD_LIMITS.PHONE_MAX);
  const email = clampString(input.email || '', FIELD_LIMITS.EMAIL_MAX);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        name: clampString(input.name, FIELD_LIMITS.NAME_MAX),
        specialty: clampString(input.specialty, FIELD_LIMITS.SPECIALTY_MAX),
        experience: clampString(input.experience, FIELD_LIMITS.EXPERIENCE_MAX),
        bio: clampString(input.bio, FIELD_LIMITS.BIO_MAX),
        photoUrl: clampString(input.photoUrl, FIELD_LIMITS.URL_MAX),
        whatsappPhone,
        email,
        active: Boolean(input.active),
        sortOrder: Math.max(0, Math.min(1000, Number(input.sortOrder) || 1)),
        serviceIds: cleanServiceIds,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id,
        name: clampString(input.name, FIELD_LIMITS.NAME_MAX),
        specialty: clampString(input.specialty, FIELD_LIMITS.SPECIALTY_MAX),
        experience: clampString(input.experience, FIELD_LIMITS.EXPERIENCE_MAX),
        bio: clampString(input.bio, FIELD_LIMITS.BIO_MAX),
        photoUrl: clampString(input.photoUrl, FIELD_LIMITS.URL_MAX),
        whatsappPhone,
        email,
        active: Boolean(input.active),
        sortOrder: Math.max(0, Math.min(1000, Number(input.sortOrder) || 1)),
        serviceIds: cleanServiceIds,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `barbers/${id}`);
  }
}

export async function uploadBarberPhoto(barberId: FixedBarberId, file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Yalnız şəkil faylı seçin.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Şəkil ölçüsü maksimum 5MB olmalıdır.');
  }

  const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6);
  const path = `barbers/${barberId}/${Date.now()}.${ext || 'jpg'}`;
  const fileRef = storageRef(storage, path);
  await uploadBytes(fileRef, file, { contentType: file.type });
  const url = await getDownloadURL(fileRef);
  return url.slice(0, FIELD_LIMITS.URL_MAX);
}

export async function adminSaveService(input: {
  id?: string;
  name: string;
  description: string;
  durationMin: number;
  priceAzn: number;
  categoryKey: ServiceCategoryKey;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
}): Promise<void> {
  const id = input.id ? sanitizeId(input.id, 64) : sanitizeId(`service_${Date.now()}`, 64);
  const ref = doc(db, 'services', id);
  const safeDuration = Math.max(10, Math.min(240, Number(input.durationMin) || 30));
  const safePrice = Math.max(1, Math.min(1000, Number(input.priceAzn) || 20));

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        name: clampString(input.name, FIELD_LIMITS.NAME_MAX),
        description: clampString(input.description, FIELD_LIMITS.DESCRIPTION_MAX),
        durationMin: safeDuration,
        priceAzn: safePrice,
        categoryKey: input.categoryKey,
        imageUrl: clampString(input.imageUrl, FIELD_LIMITS.URL_MAX),
        active: Boolean(input.active),
        sortOrder: Math.max(0, Math.min(1000, Number(input.sortOrder) || 1)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id,
        name: clampString(input.name, FIELD_LIMITS.NAME_MAX),
        description: clampString(input.description, FIELD_LIMITS.DESCRIPTION_MAX),
        durationMin: safeDuration,
        priceAzn: safePrice,
        categoryKey: input.categoryKey,
        imageUrl: clampString(input.imageUrl, FIELD_LIMITS.URL_MAX),
        active: Boolean(input.active),
        sortOrder: Math.max(0, Math.min(1000, Number(input.sortOrder) || 1)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${id}`);
  }
}

export async function adminDeleteService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

function toTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === 'object' && 'seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
    return (val as { seconds: number }).seconds * 1000;
  }
  if (val instanceof Date) return val.getTime();
  return 0;
}

export function subscribeGalleryItems(
  onChange: (items: GalleryItem[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, 'gallery'),
    where('active', '==', true),
    limit(60),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as GalleryItem);
      list.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
      onChange(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'gallery');
    },
  );
}

export async function uploadGalleryPhoto(
  barberId: FixedBarberId,
  file: File,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Yalnız şəkil faylı seçin.');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('Şəkil ölçüsü maksimum 6MB olmalıdır.');
  }

  const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6);
  const path = `gallery/${barberId}/${Date.now()}.${ext || 'jpg'}`;
  const fileRef = storageRef(storage, path);
  await uploadBytes(fileRef, file, { contentType: file.type });
  const url = await getDownloadURL(fileRef);
  return url.slice(0, FIELD_LIMITS.GALLERY_URL_MAX);
}

export async function adminAddGalleryItem(input: {
  barberId: FixedBarberId;
  barberName: string;
  title: string;
  imageUrl: string;
}): Promise<void> {
  if (!FIXED_BARBER_IDS.includes(input.barberId)) {
    throw new Error('Invalid barber ID');
  }
  const cleanUrl = clampString(input.imageUrl, FIELD_LIMITS.GALLERY_URL_MAX);
  if (cleanUrl.length < 5) {
    throw new Error('Şəkil linki və ya faylı tələb olunur.');
  }

  const id = sanitizeId(`gal_${input.barberId}_${Date.now()}`, 128);
  const ref = doc(db, 'gallery', id);

  try {
    await setDoc(ref, {
      id,
      barberId: input.barberId,
      barberName: clampString(input.barberName || 'Usta', FIELD_LIMITS.NAME_MAX) || 'Usta',
      title: clampString(input.title || '', FIELD_LIMITS.GALLERY_TITLE_MAX),
      imageUrl: cleanUrl,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `gallery/${id}`);
  }
}

export async function adminDeleteGalleryItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}
