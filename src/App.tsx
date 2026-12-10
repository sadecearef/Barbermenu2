/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IntroOverlay } from './components/IntroOverlay';
import { SideDrawer } from './components/SideDrawer';
import { TopBar } from './components/TopBar';
import { DEFAULT_BARBERS, DEFAULT_SERVICES } from './data/defaults';
import { auth } from './firebase';
import { LanguageProvider } from './i18n';
import { AdminScreen } from './screens/AdminScreen';
import { BarbersScreen } from './screens/BarbersScreen';
import { BookingScreen } from './screens/BookingScreen';
import { GalleryScreen } from './screens/GalleryScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SecondaryScreens } from './screens/SecondaryScreens';
import { ServicesScreen } from './screens/ServicesScreen';
import {
  ensureUserProfile,
  fetchBarbers,
  fetchServices,
  getAdminBarberId,
  isVerifiedAdmin,
  seedCatalogForBarberAdmin,
  subscribeGalleryItems,
} from './services/firestoreService';
import type {
  Barber,
  GalleryItem,
  SecondaryPage,
  Service,
  TabKey,
  UserProfile,
} from './types';

function BarberShopApp() {
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [secondaryPage, setSecondaryPage] = useState<SecondaryPage>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [services, setServices] = useState<Service[]>(DEFAULT_SERVICES);
  const [barbers, setBarbers] = useState<Barber[]>(DEFAULT_BARBERS);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [allServicesAdmin, setAllServicesAdmin] = useState<Service[]>(DEFAULT_SERVICES);
  const [allBarbersAdmin, setAllBarbersAdmin] = useState<Barber[]>(DEFAULT_BARBERS);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);
  const [preselectedBarberId, setPreselectedBarberId] = useState<string | null>(null);
  const [preselectedTime, setPreselectedTime] = useState<string | null>(null);
  const [barbersSectionFocusId, setBarbersSectionFocusId] = useState<string | null>(null);

  const refreshCatalog = useCallback(async (adminMode: boolean) => {
    const [activeSvcs, activeBrbs] = await Promise.all([
      fetchServices(false),
      fetchBarbers(false),
    ]);
    setServices(activeSvcs);
    setBarbers(activeBrbs);

    if (adminMode) {
      const [allSvcs, allBrbs] = await Promise.all([
        fetchServices(true),
        fetchBarbers(true),
      ]);
      setAllServicesAdmin(allSvcs.length > 0 ? allSvcs : activeSvcs);
      setAllBarbersAdmin(allBrbs.length > 0 ? allBrbs : activeBrbs);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog(false);
    const unsubGallery = subscribeGalleryItems(setGalleryItems);
    return () => unsubGallery();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setUserProfile(null);
        setActiveTab((prev) => (prev === 'admin' ? 'home' : prev));
        return;
      }

      try {
        const profile = await ensureUserProfile(fbUser);
        setUserProfile(profile);

        if (isVerifiedAdmin(fbUser)) {
          await seedCatalogForBarberAdmin(fbUser);
          await refreshCatalog(true);
        } else {
          setActiveTab((prev) => (prev === 'admin' ? 'home' : prev));
        }
      } catch {
        // Handled cleanly via ErrorBoundary or inline states
      }
    });

    return () => unsub();
  }, [refreshCatalog]);

  const navigateTab = (tab: TabKey) => {
    setSecondaryPage(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateSecondary = (page: SecondaryPage) => {
    setSecondaryPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartBooking = (opts?: {
    service?: Service;
    barber?: Barber;
    time?: string;
  }) => {
    setPreselectedServiceId(opts?.service?.id || null);
    setPreselectedBarberId(opts?.barber?.id || null);
    setPreselectedTime(opts?.time || null);
    navigateTab('booking');
  };

  const activeUser = authReady ? user : null;
  const adminBarberId = getAdminBarberId(activeUser);
  const adminBarberDoc = adminBarberId
    ? allBarbersAdmin.find((b) => b.id === adminBarberId) ||
      DEFAULT_BARBERS.find((b) => b.id === adminBarberId) ||
      DEFAULT_BARBERS[0]
    : null;

  const viewKey = secondaryPage ? `sec_${secondaryPage}` : activeTab;

  return (
    <div className="min-h-screen w-full bg-[#0E1117] flex justify-center relative overflow-x-hidden">
      <AnimatePresence>
        {showIntro && <IntroOverlay onSkip={() => setShowIntro(false)} />}
      </AnimatePresence>
      <div
        className="pointer-events-none fixed inset-0 opacity-50"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(226,180,102,0.11) 0%, rgba(56,92,138,0.06) 35%, transparent 65%)',
        }}
      />

      <div className="w-full max-w-[430px] min-h-screen bg-[#0E1117] text-[#F7F5F0] relative pb-6 md:border-x md:border-[#232A37]">
        <TopBar
          user={activeUser}
          isAdmin={Boolean(adminBarberId)}
          onGoHome={() => navigateTab('home')}
          onGoProfile={() => navigateTab('profile')}
          onGoAdmin={() => navigateTab('admin')}
          onOpenMenu={() => setDrawerOpen(true)}
        />

        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {secondaryPage ? (
                <SecondaryScreens
                  page={secondaryPage}
                  onBack={() => setSecondaryPage(null)}
                  onGoBooking={() => handleStartBooking()}
                />
              ) : activeTab === 'admin' && adminBarberId && activeUser && adminBarberDoc ? (
                <AdminScreen
                  user={activeUser}
                  adminBarberId={adminBarberId}
                  barber={adminBarberDoc}
                  services={allServicesAdmin}
                  galleryItems={galleryItems}
                  onCatalogRefresh={() => void refreshCatalog(true)}
                  onBackHome={() => navigateTab('home')}
                />
              ) : activeTab === 'home' ? (
                <HomeScreen
                  user={activeUser}
                  barbers={barbers}
                  galleryItems={galleryItems}
                  onOpenBarber={(barber) => {
                    setBarbersSectionFocusId(barber.id);
                    navigateTab('barbers');
                  }}
                  onOpenGallery={() => navigateTab('gallery')}
                  onOpenMenu={() => setDrawerOpen(true)}
                />
              ) : activeTab === 'barbers' ? (
                <BarbersScreen
                  barbers={barbers}
                  services={services}
                  initialBarberId={barbersSectionFocusId}
                  onBookWithBarber={(barber, service) =>
                    handleStartBooking({ barber, service })
                  }
                />
              ) : activeTab === 'gallery' ? (
                <GalleryScreen
                  items={galleryItems}
                  barbers={barbers}
                  onBookWithBarber={(barberId) => {
                    const matched =
                      barbers.find((b) => b.id === barberId) ||
                      DEFAULT_BARBERS.find((b) => b.id === barberId);
                    handleStartBooking({ barber: matched });
                  }}
                />
              ) : activeTab === 'services' ? (
                <ServicesScreen
                  services={services}
                  onSelectService={(service) => handleStartBooking({ service })}
                />
              ) : activeTab === 'booking' ? (
                <BookingScreen
                  user={activeUser}
                  userProfile={userProfile}
                  services={services}
                  barbers={barbers}
                  initialServiceId={preselectedServiceId}
                  initialBarberId={preselectedBarberId}
                  initialTime={preselectedTime}
                  onPhoneVerified={(phone) => {
                    setUserProfile((prev) =>
                      prev ? { ...prev, phone } : prev,
                    );
                  }}
                  onViewMyBookings={() => navigateTab('profile')}
                />
              ) : (
                <ProfileScreen
                  user={activeUser}
                  userProfile={userProfile}
                  onProfileUpdated={(displayName, phone) => {
                    setUserProfile((prev) =>
                      prev ? { ...prev, displayName, phone } : prev,
                    );
                  }}
                  onGoBooking={() => handleStartBooking()}
                  onOpenAdmin={() => navigateTab('admin')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <SideDrawer
          open={drawerOpen}
          user={activeUser}
          activeTab={activeTab}
          secondaryPage={secondaryPage}
          onClose={() => setDrawerOpen(false)}
          onNavigateTab={navigateTab}
          onNavigateSecondary={navigateSecondary}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <BarberShopApp />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
