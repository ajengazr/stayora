import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Star, Heart, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FavoriteListPage = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
      const userFavorites = allFavorites.filter(f => f.userId === user.email);
      setFavorites(userFavorites);
    }
  }, [user]);

  const handleDelete = (e, hotelId) => {
    e.stopPropagation(); // Prevent card click
    if (!user) return;

    // Remove from local state
    setFavorites(prev => prev.filter(f => f.hotelId !== hotelId));

    // Remove from localStorage
    const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
    const newFavorites = allFavorites.filter(f => !(f.userId === user.email && f.hotelId === hotelId));
    localStorage.setItem('userFavorites', JSON.stringify(newFavorites));
  };

  if (favorites.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-4 md:p-12 text-center transition-colors duration-200">
        <div className="w-16 h-16 md:w-20 md:h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Heart className="w-8 h-8 md:w-10 md:h-10 text-red-400" />
        </div>
        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2">
          Belum ada favorit
        </h3>
        <p className="text-sm md:text-base text-gray-500 dark:text-slate-400 mb-6">
          Simpan hotel impian Anda ke daftar favorit agar mudah ditemukan nanti.
        </p>
        <Link 
          to="/explore" 
          className="inline-block bg-[#003B5C] dark:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-[#002a42] dark:hover:bg-blue-700 transition-colors text-sm md:text-base"
        >
          Jelajahi Hotel
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-[#003B5C] dark:text-white">
        Hotel Favorit
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <AnimatePresence mode="popLayout">
          {favorites.map((fav, idx) => (
            <motion.div 
              key={idx}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/hotel/${fav.hotelId}`)}
              className="group bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-md cursor-pointer flex flex-col transition-colors duration-200"
            >
              <div className="relative h-40 md:h-48 overflow-hidden">
                <img 
                  src={fav.hotelImage} 
                  alt={fav.hotelName} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 right-2 md:top-3 md:right-3 flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => handleDelete(e, fav.hotelId)}
                    className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-1.5 rounded-full shadow-sm hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400" />
                  </motion.button>
                  <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-1.5 rounded-full shadow-sm">
                    <Heart className="w-3.5 h-3.5 md:w-4 md:h-4 text-red-500 fill-current" />
                  </div>
                </div>
              </div>
              
              <div className="p-3 md:p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-gray-900 dark:text-white text-base md:text-lg mb-1 group-hover:text-[#003B5C] dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {fav.hotelName}
                </h3>
                
                <div className="flex items-center gap-1 text-yellow-500 mb-2">
                  <Star className="w-3.5 h-3.5 md:w-4 md:h-4 fill-current" />
                  <span className="font-bold text-sm">{fav.hotelRating}</span>
                </div>
                
                <div className="mt-auto flex items-center justify-between">
                  <p className="font-bold text-[#003B5C] dark:text-blue-400 text-sm md:text-base">
                    IDR {fav.hotelPrice?.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FavoriteListPage;
