import React, { useState, useEffect } from 'react';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { About } from './components/About';
import { WhyChooseUs } from './components/WhyChooseUs';
import { Gallery } from './components/Gallery';
import { Testimonials } from './components/Testimonials';
import { Stats } from './components/Stats';
import { SpecialOffers } from './components/SpecialOffers';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { WhatsAppCTA } from './components/WhatsAppCTA';
import { BookingModal } from './components/BookingModal';
import { SheetsSyncModal } from './components/SheetsSyncModal';

export default function App() {
  const [appLoading, setAppLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [sheetsModalOpen, setSheetsModalOpen] = useState(false);
  const [showSheetsSync, setShowSheetsSync] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | null>(null);
  const [preselectedCode, setPreselectedCode] = useState<string | null>(null);

  useEffect(() => {
    // Determine if sheets sync option should be shown (e.g. only to the owner)
    const isDev = (import.meta as any).env?.DEV || 
                  window.location.hostname.includes('localhost') || 
                  window.location.hostname.includes('127.0.0.1') ||
                  window.location.hostname.includes('ais-dev-') ||
                  window.location.hostname.includes('asia-east1.run.app'); // AI Studio development server hosting

    const urlParams = new URLSearchParams(window.location.search);
    const hasAdminParam = urlParams.get('admin') === 'true';
    const isStoredAdmin = localStorage.getItem('alex_saloon_admin') === 'true';

    if (hasAdminParam) {
      localStorage.setItem('alex_saloon_admin', 'true');
    }

    setShowSheetsSync(isDev || hasAdminParam || isStoredAdmin);
  }, []);

  // Smooth fade-in or setup once preloader completes
  const handlePreloaderComplete = () => {
    setAppLoading(false);
  };

  // Helper to open booking with optional service selection
  const handleBookService = (serviceId: string) => {
    setPreselectedService(serviceId);
    setPreselectedCode(null);
    setBookingModalOpen(true);
  };

  // Helper to open booking with a promo code and/or service
  const handleBookWithCode = (code: string, serviceId?: string) => {
    setPreselectedCode(code);
    setPreselectedService(serviceId || null);
    setBookingModalOpen(true);
  };

  // Standard generic modal trigger
  const handleOpenGeneralBooking = () => {
    setPreselectedService(null);
    setPreselectedCode(null);
    setBookingModalOpen(true);
  };

  const handleScrollToServices = () => {
    const servicesSection = document.getElementById('services');
    if (servicesSection) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = servicesSection.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <>
      {/* Luxury Dark Preloader */}
      <Preloader onComplete={handlePreloaderComplete} />

      {!appLoading && (
        <div className="min-h-screen bg-luxury-black text-white relative flex flex-col justify-between selection:bg-gold selection:text-luxury-black">
          
          {/* Custom Cursor Tracker (Desktop Fine pointer) */}
          <CustomCursor />

          {/* Sticky Luxury Navbar */}
          <Navbar 
            onOpenBooking={handleOpenGeneralBooking} 
            onOpenSheetsSync={() => setSheetsModalOpen(true)}
            showSheetsSync={showSheetsSync}
          />

          {/* Core Body Sections */}
          <main className="flex-grow">
            
            {/* Cinematic Hero */}
            <Hero 
              onOpenBooking={handleOpenGeneralBooking} 
              onExploreServices={handleScrollToServices} 
            />

            {/* Services menu section */}
            <Services onBookService={handleBookService} />

            {/* Stories & Heritage */}
            <About />

            {/* Statistics indicators */}
            <Stats />

            {/* Quality Standard layout */}
            <WhyChooseUs />

            {/* Masonry lookbook with Lightbox */}
            <Gallery />

            {/* Sliding reviews carousel */}
            <Testimonials />

            {/* High-end promo cards */}
            <SpecialOffers onBookWithCode={handleBookWithCode} />

            {/* Interactive location map & hours */}
            <Contact />

          </main>

          {/* Luxury Footer details */}
          <Footer 
            onOpenBooking={handleOpenGeneralBooking} 
            onOpenSheetsSync={() => setSheetsModalOpen(true)}
            showSheetsSync={showSheetsSync}
          />

          {/* Floating WhatsApp reservation trigger */}
          <WhatsAppCTA />

          {/* Floating Back To Top progress ring */}
          <BackToTop />

          {/* Centralized High-End Multi-Step Appointment Booking Modal */}
          <BookingModal 
            isOpen={bookingModalOpen} 
            onClose={() => setBookingModalOpen(false)}
            preselectedServiceId={preselectedService}
            preselectedCode={preselectedCode}
          />

          {/* Google Sheets Ledger Synchronization Modal */}
          <SheetsSyncModal 
            isOpen={sheetsModalOpen} 
            onClose={() => setSheetsModalOpen(false)}
          />

        </div>
      )}
    </>
  );
}
