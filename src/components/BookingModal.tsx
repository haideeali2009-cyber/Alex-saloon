import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SERVICES_DATA } from '../data';
import { Service, Booking } from '../types';
import { 
  X, Calendar, Clock, User, Phone, Mail, 
  ChevronRight, ChevronLeft, Check, Sparkles, Loader2, ArrowLeft, Crown
} from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedServiceId?: string | null;
  preselectedCode?: string | null;
}

export const BookingModal: React.FC<BookingModalProps> = ({ 
  isOpen, 
  onClose, 
  preselectedServiceId = null,
  preselectedCode = null
}) => {
  // Booking Form State
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(''); // YYYY-MM-DD
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');

  // UI Flow State
  // 1: Service (if not preselected), 2: Date, 3: Time, 4: Details, 5: Summary, 6: Loading, 7: Success
  const [step, setStep] = useState<number>(1);
  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);

  // Custom Calendar state
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());
  
  // Standard available time slots
  const TIME_SLOTS = [
    "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
    "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM"
  ];

  // Fetch bookings from LocalStorage to manage busy states and block double-bookings
  const loadBookings = () => {
    const stored = localStorage.getItem('alex_saloon_bookings');
    if (stored) {
      try {
        setExistingBookings(JSON.parse(stored));
      } catch (e) {
        console.error("Error parsing bookings from LocalStorage", e);
      }
    }
  };

  useEffect(() => {
    loadBookings();
  }, [isOpen]);

  // Handle pre-selection of service
  useEffect(() => {
    if (isOpen) {
      loadBookings();
      
      // Handle preselected service
      if (preselectedServiceId) {
        const found = SERVICES_DATA.find(s => s.id === preselectedServiceId);
        if (found) {
          setSelectedService(found);
          setStep(2); // Jump directly to Date picker if service is chosen
        }
      } else {
        setSelectedService(SERVICES_DATA[0]); // Default to first
        setStep(1);
      }

      // Handle preselected promo code
      if (preselectedCode) {
        setAppliedPromoCode(preselectedCode);
      } else {
        setAppliedPromoCode('');
      }

      // Reset selection details to prevent stale state
      setSelectedDate('');
      setSelectedTime('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
    }
  }, [isOpen, preselectedServiceId, preselectedCode]);

  if (!isOpen) return null;

  // Calendar rendering helpers
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    const today = new Date();
    // Prevent going back to past months
    if (currentMonthDate.getMonth() === today.getMonth() && currentMonthDate.getFullYear() === today.getFullYear()) {
      return;
    }
    setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 1));
  };

  const selectCalendarDay = (day: number) => {
    const year = currentMonthDate.getFullYear();
    const month = String(currentMonthDate.getMonth() + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const fullDate = `${year}-${month}-${dayStr}`;
    setSelectedDate(fullDate);
    setSelectedTime(''); // Reset selected time when date changes
    setStep(3); // Advance to Time slot selection
  };

  // Determine if a calendar day is in the past
  const isPastDay = (day: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth(), day);
    return checkDate < today;
  };

  // Check if a time slot is already booked for the selected date
  const isTimeSlotBooked = (time: string) => {
    return existingBookings.some(b => b.date === selectedDate && b.time === time);
  };

  // Handle Booking submission
  const handleConfirmBooking = () => {
    if (!selectedService || !selectedDate || !selectedTime || !customerName || !customerPhone || !customerEmail) {
      return;
    }

    setStep(6); // Step 6: Beautiful Loading state

    setTimeout(() => {
      // Create new booking object
      const newBooking: Booking = {
        id: `book-${Date.now()}`,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        date: selectedDate,
        time: selectedTime,
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        price: getDiscountedPrice(),
        duration: selectedService.duration,
        createdAt: new Date().toISOString()
      };

      // Retrieve, append, and store bookings
      const stored = localStorage.getItem('alex_saloon_bookings');
      let currentBookings: Booking[] = [];
      if (stored) {
        try {
          currentBookings = JSON.parse(stored);
        } catch (e) {
          currentBookings = [];
        }
      }

      currentBookings.push(newBooking);
      localStorage.setItem('alex_saloon_bookings', JSON.stringify(currentBookings));
      
      // Try to auto-sync to Google Sheets in real-time if configured
      const autoSync = localStorage.getItem('alex_saloon_autosync') === 'true';
      const spreadsheetId = localStorage.getItem('alex_saloon_spreadsheet_id');
      const token = sessionStorage.getItem('alex_saloon_sheets_token');

      if (autoSync && spreadsheetId && token) {
        import('../lib/sheetsService').then(({ appendBookingToSheet }) => {
          appendBookingToSheet(token, spreadsheetId, newBooking)
            .then(success => {
              if (success) {
                console.log('Successfully auto-synced booking to Google Sheets!');
              } else {
                console.warn('Auto-sync failed. Check sheet permissions or link state.');
              }
            })
            .catch(err => console.error('Error auto-syncing to Google Sheets:', err));
        });
      }

      setStep(7); // Show Success State!
    }, 2000); // 2 seconds high end loading spinner
  };

  // Calculate price after promo code discounts
  const getDiscountedPrice = () => {
    if (!selectedService) return 0;
    let price = selectedService.price;
    if (appliedPromoCode === 'ROYAL20') {
      price = price * 0.8; // 20% Off
    } else if (appliedPromoCode === 'SCHOLAR15') {
      price = price * 0.85; // 15% Off
    }
    return Math.round(price);
  };

  const getDayName = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  // Custom luxury Confetti particle generator
  const renderConfetti = () => {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        {Array.from({ length: 35 }).map((_, i) => {
          const size = Math.random() * 8 + 4;
          const left = `${Math.random() * 100}%`;
          const delay = Math.random() * 2;
          const duration = Math.random() * 3 + 2;
          const colors = ['#D4AF37', '#F3E5AB', '#FFF', '#9e801b'];
          const color = colors[Math.floor(Math.random() * colors.length)];

          return (
            <motion.div
              key={i}
              className="absolute rounded-full opacity-70"
              style={{
                left,
                top: '-10px',
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: color,
                boxShadow: '0 0 6px rgba(212,175,55,0.4)',
              }}
              animate={{
                y: ['0vh', '85vh'],
                x: ['0px', `${Math.random() * 60 - 30}px`],
                rotate: [0, Math.random() * 360],
                opacity: [1, 0.8, 0],
              }}
              transition={{
                duration,
                delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          );
        })}
      </div>
    );
  };

  // Render Calendar Grid layout
  const renderCustomCalendar = () => {
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayIndex = getFirstDayOfMonth(year, month);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blankDays = Array.from({ length: firstDayIndex }, (_, i) => i);

    return (
      <div className="w-full">
        {/* Calendar Nav Header */}
        <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
          <h4 className="text-sm font-display font-medium text-white uppercase tracking-widest">
            {monthNames[month]} {year}
          </h4>
          <div className="flex gap-1.5">
            <button
              onClick={handlePrevMonth}
              className="w-8 h-8 rounded-full border border-white/10 hover:border-gold/50 flex items-center justify-center text-white hover:text-gold transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="w-8 h-8 rounded-full border border-white/10 hover:border-gold/50 flex items-center justify-center text-white hover:text-gold transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week label */}
        <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono uppercase tracking-widest text-gold mb-3">
          <span>Su</span>
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span>Sa</span>
        </div>

        {/* Grid of days */}
        <div className="grid grid-cols-7 gap-2 text-center">
          {blankDays.map((_, i) => (
            <div key={`blank-${i}`} className="h-10" />
          ))}
          {days.map((day) => {
            const isPast = isPastDay(day);
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isSelected = selectedDate === dateStr;

            return (
              <button
                key={`day-${day}`}
                disabled={isPast}
                onClick={() => selectCalendarDay(day)}
                className={`h-10 flex items-center justify-center text-xs transition-all duration-300 rounded-none border font-mono cursor-pointer ${
                  isPast
                    ? 'text-gray-600 border-transparent cursor-not-allowed opacity-30'
                    : isSelected
                    ? 'bg-gold border-gold text-luxury-black font-semibold shadow-[0_0_12px_rgba(212,175,55,0.4)]'
                    : 'bg-luxury-black/30 border-white/5 hover:border-gold text-white hover:text-gold'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto overflow-x-hidden p-4 md:p-6 bg-black/85 backdrop-blur-md">
        
        {/* Background Click Shield to close */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Modal Main Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl bg-luxury-gray border border-gold/20 shadow-2xl z-110 overflow-hidden"
        >
          {/* Subtle gold bounding frame */}
          <div className="absolute inset-2 border border-gold/5 pointer-events-none" />

          {/* CLOSE TRIGGER */}
          {step !== 6 && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 bg-luxury-black border border-white/10 hover:border-gold/50 flex items-center justify-center text-white hover:text-gold transition-colors z-120 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* STEP 1: CHOOSE SERVICE (Only shown if preselectedServiceId is null or they want to edit) */}
          {step === 1 && (
            <div className="p-8">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-4 h-4 text-gold" />
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gold">Step 1 of 5</span>
              </div>
              <h3 className="text-xl md:text-2xl font-display font-medium text-white mb-6 uppercase tracking-wide">
                Select Your <span className="italic font-light text-gold">Treatment</span>
              </h3>

              <div className="max-h-[300px] overflow-y-auto flex flex-col gap-2.5 pr-2">
                {SERVICES_DATA.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => {
                      setSelectedService(service);
                      setStep(2);
                    }}
                    className={`p-4 text-left border transition-all duration-300 flex justify-between items-center cursor-pointer ${
                      selectedService?.id === service.id
                        ? 'bg-gold/10 border-gold'
                        : 'bg-luxury-black/40 border-white/5 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <h4 className="text-sm font-semibold text-white tracking-wide">{service.name}</h4>
                      <p className="text-[10px] text-gray-400 mt-1">{service.duration} • ${service.price}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gold" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: CHOOSE DATE (Calendar Picker) */}
          {step === 2 && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <button
                  onClick={() => setStep(preselectedServiceId ? 2 : 1)}
                  disabled={!!preselectedServiceId}
                  className="flex items-center gap-1 text-xs font-mono text-gray-400 hover:text-gold disabled:opacity-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gold" />
                  <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gold">Step 2 of 5 • Choose Date</span>
                </div>
              </div>

              {renderCustomCalendar()}
            </div>
          )}

          {/* STEP 3: CHOOSE TIME SLOT */}
          {step === 3 && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <button
                  onClick={() => setStep(2)}
                  className="flex items-center gap-1 text-xs font-mono text-gray-400 hover:text-gold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gold" />
                  <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gold">Step 3 of 5 • Time Slot</span>
                </div>
              </div>

              <h4 className="text-xs uppercase tracking-widest text-gold font-mono mb-4">
                Selected Date: <span className="text-white font-sans">{getDayName(selectedDate)}</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {TIME_SLOTS.map((time) => {
                  const isBooked = isTimeSlotBooked(time);
                  const isSelected = selectedTime === time;

                  return (
                    <button
                      key={time}
                      disabled={isBooked}
                      onClick={() => {
                        setSelectedTime(time);
                        setStep(4);
                      }}
                      className={`py-3 text-xs font-mono transition-all duration-300 border cursor-pointer ${
                        isBooked
                          ? 'bg-red-950/20 border-red-950/40 text-gray-600 cursor-not-allowed opacity-30 line-through'
                          : isSelected
                          ? 'bg-gold border-gold text-luxury-black font-semibold'
                          : 'bg-luxury-black/40 border-white/5 hover:border-gold text-white hover:text-gold'
                      }`}
                    >
                      {time} {isBooked && '(Reserved)'}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: CUSTOMER CONTACT DETAILS */}
          {step === 4 && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <button
                  onClick={() => setStep(3)}
                  className="flex items-center gap-1 text-xs font-mono text-gray-400 hover:text-gold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gold" />
                  <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gold">Step 4 of 5 • Your Details</span>
                </div>
              </div>

              <h3 className="text-lg font-display font-medium text-white mb-6 uppercase tracking-widest">
                Imperial Credentials
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(5); // Proceed to Summary
                }}
                className="flex flex-col gap-4"
              >
                {/* Full name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-gold">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/60" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Julian Sterling"
                      className="w-full bg-luxury-black/60 border border-white/10 focus:border-gold py-3 pl-10 pr-4 text-sm text-white focus:outline-none transition-colors rounded-none font-light"
                    />
                  </div>
                </div>

                {/* Telephone */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-gold">Telephone</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/60" />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. +1 (555) 019-2834"
                      className="w-full bg-luxury-black/60 border border-white/10 focus:border-gold py-3 pl-10 pr-4 text-sm text-white focus:outline-none transition-colors rounded-none font-light font-mono"
                    />
                  </div>
                </div>

                {/* Email address */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-gold">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/60" />
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="e.g. julian@sterling.com"
                      className="w-full bg-luxury-black/60 border border-white/10 focus:border-gold py-3 pl-10 pr-4 text-sm text-white focus:outline-none transition-colors rounded-none font-light"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-4 py-3.5 bg-gold hover:bg-gold/90 text-luxury-black font-semibold text-xs uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer text-center"
                >
                  Verify Summary →
                </button>
              </form>
            </div>
          )}

          {/* STEP 5: BOOKING SUMMARY & PRE-CONFIRMATION */}
          {step === 5 && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <button
                  onClick={() => setStep(4)}
                  className="flex items-center gap-1 text-xs font-mono text-gray-400 hover:text-gold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-gold" />
                  <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gold">Step 5 of 5 • Final Audit</span>
                </div>
              </div>

              <h3 className="text-xl font-display font-medium text-white mb-6 uppercase tracking-wider text-center">
                Review Reservation
              </h3>

              <div className="bg-luxury-black/50 border border-gold/10 p-6 flex flex-col gap-4 mb-6">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">Selected Service</span>
                  <span className="text-sm font-semibold text-white text-right">{selectedService?.name}</span>
                </div>
                
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">Duration</span>
                  <span className="text-sm font-mono text-white">{selectedService?.duration}</span>
                </div>

                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">Date & Time</span>
                  <span className="text-sm font-semibold text-gold text-right">
                    {getDayName(selectedDate)} at {selectedTime}
                  </span>
                </div>

                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">Patron Name</span>
                  <span className="text-sm font-semibold text-white">{customerName}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">Estimated Price</span>
                  <div className="text-right">
                    {appliedPromoCode ? (
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-gray-500 line-through">${selectedService?.price}</span>
                        <span className="text-xl font-display font-bold text-gold">${getDiscountedPrice()}</span>
                        <span className="text-[9px] font-mono text-green-400">Code '{appliedPromoCode}' Applied</span>
                      </div>
                    ) : (
                      <span className="text-xl font-display font-bold text-white">${selectedService?.price}</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={handleConfirmBooking}
                className="w-full py-4 bg-gold hover:bg-gold/90 text-luxury-black font-bold text-xs uppercase tracking-widest transition-all duration-300 rounded-none shadow-[0_4px_25px_rgba(212,175,55,0.3)] hover:shadow-[0_8px_35px_rgba(212,175,55,0.5)] cursor-pointer text-center flex justify-center items-center gap-2"
              >
                <span>Confirm Reservation</span>
              </button>
            </div>
          )}

          {/* STEP 6: IMMERSIVE LUXURY LOADING SCREEN */}
          {step === 6 && (
            <div className="p-16 flex flex-col items-center justify-center min-h-[350px]">
              <Loader2 className="w-12 h-12 text-gold animate-spin mb-6" />
              <h4 className="text-sm font-mono uppercase tracking-[0.3em] text-gold animate-pulse">
                Securing Private Ledger...
              </h4>
              <p className="text-xs text-gray-500 font-light mt-2 max-w-xs text-center leading-relaxed">
                Encrypting reservation detail & blocking adjacent slots on our physical timeline.
              </p>
            </div>
          )}

          {/* STEP 7: PREMIUM SUCCESS CELEBRATION */}
          {step === 7 && (
            <div className="relative p-10 flex flex-col items-center justify-center text-center overflow-hidden min-h-[420px]">
              
              {/* Gold Confetti Falls */}
              {renderConfetti()}

              <div className="relative z-20 flex flex-col items-center">
                
                {/* Large animated gold checkmark badge */}
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-20 h-20 rounded-full bg-gold/10 border border-gold flex items-center justify-center mb-6 shadow-[0_0_25px_rgba(212,175,55,0.2)]"
                >
                  <Check className="w-10 h-10 text-gold stroke-[3]" />
                </motion.div>

                {/* Subtitle brand stamp */}
                <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-gold/80 font-bold mb-2">
                  Reservation Guaranteed
                </span>

                {/* Main Heading */}
                <h3 className="text-2xl md:text-3xl font-display font-medium text-white mb-4 tracking-wide max-w-md">
                  Your appointment has been <span className="italic font-light text-gold">successfully booked</span>.
                </h3>

                {/* Message */}
                <p className="text-sm text-gray-300 font-light max-w-sm mb-8 leading-relaxed">
                  We can't wait to welcome you to the lounge. Your digital ticket has been compiled into local ledger.
                </p>

                {/* Confirmed Slot details highlight */}
                <div className="bg-luxury-black/80 border border-white/5 py-3 px-6 text-xs font-mono text-gray-400 mb-8 tracking-wide">
                  Reserved: <span className="text-gold font-sans font-medium">{selectedService?.name}</span> on <span className="text-white">{selectedDate}</span> at <span className="text-white">{selectedTime}</span>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <button
                    onClick={onClose}
                    className="px-8 py-3 bg-gold hover:bg-gold/90 text-luxury-black font-semibold text-xs uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer shadow-[0_4px_15px_rgba(212,175,55,0.2)]"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => {
                      setStep(preselectedServiceId ? 2 : 1);
                      setSelectedDate('');
                      setSelectedTime('');
                    }}
                    className="px-8 py-3 bg-transparent border border-white/20 hover:border-gold hover:bg-white/5 text-white font-semibold text-xs uppercase tracking-widest transition-all duration-300 rounded-none cursor-pointer"
                  >
                    Book Another
                  </button>
                </div>

              </div>

            </div>
          )}

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
