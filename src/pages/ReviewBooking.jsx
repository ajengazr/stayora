import React, { useEffect, useMemo } from 'react';
import { useBooking } from '../context/BookingContext';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Home } from 'lucide-react';
import { motion } from 'framer-motion';

const ReviewBooking = () => {
  const { bookingDraft, saveBookingDraft } = useBooking();
  const navigate = useNavigate();
  const draft = bookingDraft || (() => {
    try {
      const saved = sessionStorage.getItem('tempBookingDraft');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();

  // Stable identity for the booking so repeated effect runs never create duplicates
  const bookingId = useMemo(() => {
    if (!draft) return null;
    return draft.id || `${draft.email}-${draft.hotelId}-${draft.roomType}-${draft.checkInDate}-${draft.checkOutDate}-${draft.bookedAt}`;
  }, [draft]);

  useEffect(() => {
    if (!draft) return;
    if (draft.status === 'confirmed') return;

    const ack = (Date.now() + Math.random()).toString(36);
    const id = draft.id || bookingId;

    try {
      const existingBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');

      // Never save a booking that already exists (prevents duplicates on refresh/StrictMode)
      if (id && existingBookings.some(b => b.bookingId === id)) {
        saveBookingDraft({ ...draft, status: 'confirmed' });
        return;
      }

      const newBooking = {
        ...draft,
        bookingId: id,
        ack,
        status: 'confirmed',
        bookedAt: draft.bookedAt || new Date().toISOString(),
        email: draft.email
      };

      existingBookings.push(newBooking);
      localStorage.setItem('userBookings', JSON.stringify(existingBookings));

      saveBookingDraft({
        ...draft,
        id,
        status: 'confirmed'
      });
    } catch (error) {
      console.error('Error saving booking:', error);
    }

  }, [draft, bookingId, saveBookingDraft]);

  if (!draft) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-24 pb-12 px-4 transition-colors duration-200">
        <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-10 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-[#003B5C] dark:text-blue-400 mb-3">Data Pemesanan Tidak Ditemukan</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">Silakan kembali dan lakukan pemesanan terlebih dahulu.</p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center px-6 py-3 bg-[#003B5C] text-white rounded-xl font-bold hover:bg-blue-800 transition-colors shadow-lg hover:shadow-xl"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const formattedTotal = (() => {
    const val = typeof draft.totalPrice === 'number' ? draft.totalPrice : parseInt(draft.totalPrice || 0);
    return isNaN(val) ? '0' : val.toLocaleString('id-ID');
  })();

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-24 pb-12 px-4 transition-colors duration-200"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
        className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-4 md:p-8 text-center"
      >
        <motion.div 
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
          className="w-16 h-16 md:w-20 md:h-20 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-8 h-8 md:w-10 md:h-10 text-green-600 dark:text-green-400" />
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-2xl md:text-3xl font-bold text-[#003B5C] dark:text-blue-400 mb-4"
        >
          Pemesanan Berhasil!
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-gray-600 dark:text-gray-300 mb-8 text-sm md:text-base"
        >
          Terima kasih, <strong>{draft?.fullName || 'Tamu'}</strong>. Pemesanan Anda untuk <strong>{draft?.hotelName || 'Hotel'}</strong> telah dikonfirmasi.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gray-50 dark:bg-slate-700/50 rounded-xl p-5 md:p-6 mb-8 text-left"
        >
          <h3 className="font-bold text-[#003B5C] dark:text-blue-400 mb-4 border-b border-gray-200 dark:border-slate-600 pb-2">Detail Pemesanan</h3>
          <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Tipe Kamar</span>
              <span className="font-medium text-right">{draft?.roomType || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Tanggal Check-in</span>
              <span className="font-medium text-right">{draft?.checkInDate || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Tanggal Check-out</span>
              <span className="font-medium text-right">{draft?.checkOutDate || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Tamu</span>
              <span className="font-medium text-right">{draft?.guests || 1} Tamu</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-200 dark:border-slate-600">
              <span className="font-bold text-[#003B5C] dark:text-white">Total Harga</span>
              <span className="font-bold text-orange-500 text-lg">Rp {formattedTotal}</span>
            </div>
          </div>
        </motion.div>
        
        <motion.button 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          onClick={() => navigate('/')}
          className="inline-flex items-center justify-center px-8 py-3 bg-[#003B5C] text-white rounded-xl font-bold hover:bg-blue-800 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1"
        >
          <Home className="w-5 h-5 mr-2" />
          Kembali ke Beranda
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default ReviewBooking;
