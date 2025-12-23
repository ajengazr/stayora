import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Calendar, BedDouble } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MyOrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user) {
      // Try to get real bookings first
      const allBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
      // Filter by userId OR email to catch both cases
      const userBookings = allBookings.filter(b => 
        (b.userId && b.userId === user.email) || 
        (b.email === user.email)
      );
      
      // If empty, maybe check old 'userTrips' format
      if (userBookings.length === 0) {
         const oldTrips = JSON.parse(localStorage.getItem('userTrips') || '[]');
         const userTrips = oldTrips.filter(t => t.userId === user.email);
         setOrders(userTrips);
      } else {
         setOrders(userBookings);
      }
    }
  }, [user]);

  if (orders.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 md:p-12 text-center transition-colors duration-200">
        <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8 md:w-10 md:h-10 text-blue-400" />
        </div>
        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2">
          Belum ada pesanan
        </h3>
        <p className="text-sm md:text-base text-gray-500 dark:text-slate-400">
          Anda belum melakukan pemesanan hotel apapun.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-[#003B5C] dark:text-white">
        Pesanan Saya
      </h2>
      
      <div className="space-y-3 md:space-y-4">
        <AnimatePresence mode="popLayout">
          {orders.map((order, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-3 md:p-6 flex flex-col md:flex-row gap-3 md:gap-6 transition-colors duration-200"
            >
              <div className="w-full h-40 md:w-32 md:h-32 bg-gray-200 dark:bg-slate-700 rounded-lg overflow-hidden flex-shrink-0">
                 {order.roomImage || order.hotelImage ? (
                   <img src={order.roomImage || order.hotelImage} alt="Hotel" className="w-full h-full object-cover" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-slate-500">No Image</div>
                 )}
              </div>
              
              <div className="flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-base md:text-lg text-[#003B5C] dark:text-blue-400 line-clamp-2">{order.hotelName}</h3>
                  <span className={`flex-shrink-0 px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold ${
                    order.status === 'completed' || order.status === 'confirmed'
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                      : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                  }`}>
                    {order.status === 'completed' ? 'Selesai' : 'Dikonfirmasi'}
                  </span>
                </div>
                
                <div className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-gray-600 dark:text-slate-300 mb-4">
                  <div className="flex items-center gap-2">
                    <BedDouble size={14} className="md:w-4 md:h-4" />
                    <span className="line-clamp-1">{order.roomType}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="md:w-4 md:h-4" />
                    <span>
                      {order.checkInDate ? `${order.checkInDate} - ${order.checkOutDate}` : new Date(order.bookedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-3 md:pt-4 border-t border-gray-100 dark:border-slate-700">
                  <span className="text-gray-500 dark:text-slate-400 text-xs md:text-sm">Total Pembayaran</span>
                  <span className="font-bold text-[#003B5C] dark:text-blue-400 text-sm md:text-base">
                    IDR {order.totalPrice?.toLocaleString('id-ID') || order.roomPrice?.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MyOrdersPage;
