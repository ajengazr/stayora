import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Calendar, User, CreditCard, AlertCircle, BedDouble } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const StockStatus = ({ stock }) => {
  if (stock === 0) {
    return (
      <div className="flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg border border-red-100 dark:border-red-800">
        <AlertCircle size={18} />
        <span className="font-medium text-sm">Stok Habis</span>
      </div>
    );
  }
  
  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium ${
      stock < 3 
        ? 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800' 
        : 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800'
    }`}>
      <div className={`w-2 h-2 rounded-full ${stock < 3 ? 'bg-orange-500' : 'bg-green-500'}`}></div>
      <span>Sisa {stock} kamar</span>
    </div>
  );
};

const BookingSummary = ({ hotel, room, checkIn, checkOut, guests, price, stock }) => {
  const days = Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) || 1);
  const total = price * days;

  return (
    <div 
      className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 overflow-hidden sticky top-24 transition-colors duration-200"
    >
      <div className="p-4 md:p-6 border-b border-gray-100 dark:border-slate-700">
        <h3 className="text-lg md:text-xl font-bold text-[#003B5C] dark:text-white mb-1">Ringkasan Pesanan</h3>
        <p className="text-gray-500 dark:text-slate-400 text-xs md:text-sm">Cek kembali detail pesanan Anda</p>
      </div>
      
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        {/* Hotel Info */}
        <div className="flex gap-3 md:gap-4">
          <img 
            src={hotel.image} 
            alt={hotel.name} 
            className="w-16 h-16 md:w-20 md:h-20 rounded-lg object-cover"
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-[#003B5C] dark:text-white line-clamp-2 text-sm md:text-base">{hotel.name}</h4>
            <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 mt-1 truncate">{hotel.location}</p>
            <div className="mt-2">
               <StockStatus stock={stock} />
            </div>
          </div>
        </div>

        {/* Room Info */}
        <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-xl space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-bold text-[#003B5C] dark:text-white">{room.type}</p>
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-300 mt-1">
                 <BedDouble size={12} />
                 <span>{room.bed}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Date & Guests */}
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center py-2 border-b border-dashed border-gray-200 dark:border-slate-600">
            <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
              <Calendar size={16} />
              <span>Check-in</span>
            </div>
            <span className="font-medium text-[#003B5C] dark:text-white">{checkIn}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-dashed border-gray-200 dark:border-slate-600">
            <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
              <Calendar size={16} />
              <span>Check-out</span>
            </div>
            <span className="font-medium text-[#003B5C] dark:text-white">{checkOut}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-dashed border-gray-200 dark:border-slate-600">
            <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
              <User size={16} />
              <span>Tamu</span>
            </div>
            <span className="font-medium text-[#003B5C] dark:text-white">{guests} Orang</span>
          </div>
        </div>

        {/* Price Calculation */}
        <div className="pt-4 space-y-2">
          <div className="flex justify-between text-sm text-gray-600 dark:text-slate-400">
            <span>Harga per malam</span>
            <span>IDR {price.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600 dark:text-slate-400">
            <span>Durasi</span>
            <span>{days} Malam</span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-slate-700">
            <span className="font-bold text-lg text-[#003B5C] dark:text-white">Total Pembayaran</span>
            <span className="font-bold text-xl text-blue-600 dark:text-blue-400">IDR {total.toLocaleString('id-ID')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const BookingForm = ({ formData, setFormData, onSubmit, isSubmitting, stock }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1 
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 p-4 md:p-8 transition-colors duration-200"
    >
      <motion.h2 
        variants={itemVariants}
        className="text-2xl font-bold text-[#003B5C] dark:text-white mb-6 flex items-center gap-2"
      >
        <User className="w-6 h-6" />
        Data Pemesan
      </motion.h2>

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Date Selection */}
        <motion.div variants={itemVariants} className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 mb-6">
          <h3 className="font-bold text-[#003B5C] dark:text-blue-200 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Detail Menginap
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-slate-300">Tanggal Check-in</label>
              <input
                type="date"
                name="checkInDate"
                required
                value={formData.checkInDate}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all bg-white dark:bg-slate-700 dark:text-white dark:[color-scheme:dark]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-slate-300">Tanggal Check-out</label>
              <input
                type="date"
                name="checkOutDate"
                required
                value={formData.checkOutDate}
                onChange={handleChange}
                min={formData.checkInDate}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all bg-white dark:bg-slate-700 dark:text-white dark:[color-scheme:dark]"
              />
            </div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 dark:text-slate-300">Nama Lengkap</label>
            <input
              type="text"
              name="fullName"
              required
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all bg-white dark:bg-slate-700 dark:text-white"
              placeholder="Contoh: John Doe"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 dark:text-slate-300">Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all bg-white dark:bg-slate-700 dark:text-white"
              placeholder="nama@email.com"
            />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 dark:text-slate-300">Nomor Telepon</label>
            <input
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all bg-white dark:bg-slate-700 dark:text-white"
              placeholder="+62 812 3456 7890"
            />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-800 mt-8">
           <h3 className="font-bold text-[#003B5C] dark:text-blue-200 mb-2 flex items-center gap-2">
             <CreditCard className="w-5 h-5" />
             Metode Pembayaran
           </h3>
           <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
             Karena ini adalah demo, pembayaran tidak diperlukan. Klik tombol di bawah untuk menyelesaikan pemesanan.
           </p>
        </motion.div>

        <motion.button
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isSubmitting || stock === 0}
          className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all ${
            stock === 0 
              ? 'bg-gray-300 dark:bg-slate-600 text-gray-500 dark:text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-[#003B5C] hover:bg-[#002a42] text-white shadow-blue-200 dark:shadow-none hover:shadow-xl'
          }`}
        >
          {isSubmitting ? 'Memproses...' : stock === 0 ? 'Kamar Tidak Tersedia' : 'Lanjutkan Pemesanan'}
        </motion.button>
        
        {stock === 0 && (
          <motion.p variants={itemVariants} className="text-center text-red-500 dark:text-red-400 text-sm font-medium mt-2">
            Maaf, stok kamar ini baru saja habis.
          </motion.p>
        )}
      </form>
    </motion.div>
  );
};

const BookingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getStock, decreaseStock, ensureStock, saveBookingDraft } = useBooking();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  // Initial Data from Navigation
  const { hotel, room } = location.state || {};

  // Local State for Form
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    checkInDate: location.state?.checkIn || '',
    checkOutDate: location.state?.checkOut || '',
    guests: location.state?.guests || 2
  });

  // Get Real-time Stock
  const stock = hotel && room ? getStock(hotel.id, room.type) : 0;

  // Redirect if no data
  useEffect(() => {
    if (!hotel || !room) {
      navigate('/');
    }
  }, [hotel, room, navigate]);

  // Validate Dates
  useEffect(() => {
    if (formData.checkInDate && formData.checkOutDate) {
      const start = new Date(formData.checkInDate);
      const end = new Date(formData.checkOutDate);
      
      if (end <= start) {
        const newEnd = new Date(start);
        newEnd.setDate(newEnd.getDate() + 1);
        setFormData(prev => ({
          ...prev,
          checkOutDate: newEnd.toISOString().split('T')[0]
        }));
      }
    }
  }, [formData.checkInDate, formData.checkOutDate]);

  if (!hotel || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Data Pemesanan Tidak Ditemukan</h2>
          <p className="text-gray-600 dark:text-slate-400 mb-4">Mengalihkan anda kembali ke halaman utama...</p>
          <button 
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-[#003B5C] text-white rounded-lg hover:bg-[#002a42]"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ensure the user is logged in before allowing a booking
    if (!user) {
      addToast('Silakan login terlebih dahulu untuk memesan', 'error');
      navigate('/login');
      return;
    }

    setIsSubmitting(true);

    // Simulate Network Delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Initialize stock entry (if not present) and try to decrease it
    ensureStock(hotel.id, room.type);
    const success = decreaseStock(hotel.id, room.type);

    if (success) {
      // Save Draft
      const days = Math.max(1, Math.ceil((new Date(formData.checkOutDate) - new Date(formData.checkInDate)) / (1000 * 60 * 60 * 24)) || 1);
      const total = room.price * days;

      saveBookingDraft({
        ...formData,
        hotelId: hotel.id,
        hotelName: hotel.name,
        roomType: room.type,
        totalPrice: total,
        roomImage: hotel.image,
        userId: user?.email // Ensure we attach the real user ID
      });

      navigate('/review-booking', { replace: true });
    } else {
      addToast('Maaf, kamar ini baru saja habis dipesan oleh orang lain.', 'error');
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-6 md:pt-10 pb-12 md:pb-20 px-3 md:px-8 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 dark:text-slate-300 hover:text-[#003B5C] dark:hover:text-blue-400 font-medium transition-colors mb-3 md:mb-4 text-sm md:text-base"
          >
            <ArrowLeft size={18} className="md:w-5 md:h-5" />
            Kembali
          </button>
          <motion.h1 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-2xl md:text-4xl font-bold text-[#003B5C] dark:text-white"
          >
            Konfirmasi Pemesanan
          </motion.h1>
          <motion.p 
             initial={{ y: -10, opacity: 0 }}
             animate={{ y: 0, opacity: 1 }}
             transition={{ delay: 0.2 }}
             className="text-gray-600 dark:text-slate-400 mt-1 md:mt-2 text-sm md:text-base"
          >
            Lengkapi data diri Anda untuk menyelesaikan pemesanan
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Left Column: Form */}
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <BookingForm 
              formData={formData} 
              setFormData={setFormData} 
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              stock={stock}
            />
          </motion.div>

          {/* Right Column: Summary */}
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-1"
          >
            <BookingSummary 
              hotel={hotel}
              room={room}
              checkIn={formData.checkInDate}
              checkOut={formData.checkOutDate}
              guests={formData.guests}
              price={room.price}
              stock={stock}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;