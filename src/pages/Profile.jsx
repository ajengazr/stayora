import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Settings, LogOut, Heart, Plane, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Profile = () => {
  const { user, logout, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    favorites: 0,
    trips: 0,
    reviews: 0
  });

  useEffect(() => {
    if (user) {
      // User loaded
    }
  }, [user]);

  const handleDeleteAccount = () => {
    const confirmDelete = window.confirm('Apakah Anda yakin ingin menghapus akun ini? Tindakan ini tidak dapat dibatalkan.');
    
    if (confirmDelete) {
      deleteAccount();
      navigate('/');
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;

    // Load user statistics
    const loadStats = () => {
      // Get reviews count
      const allReviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
      const userReviews = allReviews.filter(r => r.userId === user.email);

      // Get favorites count
      const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
      const userFavorites = allFavorites.filter(f => f.userId === user.email);

      // Get trips/bookings count
      const allTrips = JSON.parse(localStorage.getItem('userTrips') || '[]');
      const userTrips = allTrips.filter(t => t.userId === user.email);

      setStats({
        reviews: userReviews.length,
        favorites: userFavorites.length,
        trips: userTrips.length
      });
    };

    loadStats();
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    const confirmLogout = window.confirm('Apakah Anda yakin ingin keluar?');
    
    if (confirmLogout) {
      logout();
      navigate('/');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="max-w-5xl mx-auto px-3 sm:px-4 py-6 bg-white dark:bg-slate-900 min-h-screen"
    >
      <h1 className="text-2xl font-bold mb-6 text-[#003B5C] dark:text-white">
        Profil Saya
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column - User Info */}
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-20 relative">
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="absolute top-2 right-2 p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors backdrop-blur-sm"
                title="Edit Profil"
              >
                <Settings size={18} />
              </button>
            </div>
            <div className="px-4 pb-4">
              <div className="relative -mt-10 mb-4">
                <div className="w-20 h-20 rounded-full border-4 border-white dark:border-slate-800 bg-gradient-to-br from-blue-500 to-purple-600 overflow-hidden mx-auto flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">
                    {user.name.substring(0, 2).toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-lg font-bold text-[#003B5C] dark:text-white">{user.name}</h2>
              </div>

              {/* Stats Cards - Mobile & Desktop */}
              <div className="space-y-2 mb-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/favorites')}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-pink-50 to-red-50 dark:from-pink-900/20 dark:to-red-900/20 border border-pink-100 dark:border-pink-900/30 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Heart className="text-pink-500" size={18} />
                    <span className="font-semibold text-gray-700 dark:text-gray-200 text-sm">
                      Favorit
                    </span>
                  </div>
                  <span className="text-xl font-bold text-pink-600">{stats.favorites}</span>
                </motion.button>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/my-orders')}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-100 dark:border-blue-900/30 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Plane className="text-blue-500" size={18} />
                    <span className="font-semibold text-gray-700 dark:text-gray-200 text-sm">
                      Pesanan saya
                    </span>
                  </div>
                  <span className="text-xl font-bold text-blue-600">{stats.trips}</span>
                </motion.button>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/my-reviews')}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-100 dark:border-yellow-900/30 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Star className="text-yellow-500" size={18} />
                    <span className="font-semibold text-gray-700 dark:text-gray-200 text-sm">
                      Ulasan Saya
                    </span>
                  </div>
                  <span className="text-xl font-bold text-yellow-600">{stats.reviews}</span>
                </motion.button>
              </div>

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogout}
                className="flex items-center justify-center w-full py-2 text-white bg-red-600 hover:bg-red-700 font-semibold rounded-lg transition-colors text-sm"
              >
                <LogOut className="mr-2" size={16} />
                Keluar
              </motion.button>

              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700 text-center">
                 <button
                   onClick={handleDeleteAccount}
                   className="text-xs text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                 >
                   Hapus Akun Permanen
                 </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column - Stats Grid */}
        <div className="lg:col-span-2">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 p-6"
          >
            <h2 className="text-xl font-bold text-[#003B5C] dark:text-white mb-4">
              PROFIL SAYA
            </h2>

            {/* Stats Grid - Large Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/favorites')}
                className="bg-white dark:bg-slate-800 rounded-xl border-2 border-gray-200 dark:border-slate-700 p-4 text-center hover:shadow-lg transition-shadow cursor-pointer"
              >
                <Heart className="w-8 h-8 text-teal-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{stats.favorites}</div>
                <div className="text-gray-600 dark:text-slate-400 font-medium text-sm">
                  Favorit
                </div>
              </motion.button>

              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/my-orders')}
                className="bg-white dark:bg-slate-800 rounded-xl border-2 border-gray-200 dark:border-slate-700 p-4 text-center hover:shadow-lg transition-shadow cursor-pointer"
              >
                <Plane className="w-8 h-8 text-teal-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{stats.trips}</div>
                <div className="text-gray-600 dark:text-slate-400 font-medium text-sm">
                  Pesanan saya
                </div>
              </motion.button>

              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/my-reviews')}
                className="bg-white dark:bg-slate-800 rounded-xl border-2 border-gray-200 dark:border-slate-700 p-4 text-center hover:shadow-lg transition-shadow cursor-pointer"
              >
                <Star className="w-8 h-8 text-teal-500 mx-auto mb-2" />
                <div className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{stats.reviews}</div>
                <div className="text-gray-600 dark:text-slate-400 font-medium text-sm">
                  Ulasan Saya
                </div>
              </motion.button>
            </div>

            {/* User Details */}
            <div className="space-y-3">
              <div className="flex items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50">
                <User className="text-blue-500 mr-3" size={20} />
                <div>
                  <p className="text-xs text-gray-600 dark:text-slate-400">
                    Nama Lengkap
                  </p>
                  <p className="font-medium text-[#003B5C] dark:text-white text-sm">{user.name}</p>
                </div>
              </div>

              <div className="flex items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50">
                <Settings className="text-gray-500 dark:text-slate-400 mr-3" size={20} />
                <div>
                  <p className="text-xs text-gray-600 dark:text-slate-400">
                    Preferensi
                  </p>
                  <p className="font-medium text-[#003B5C] dark:text-white text-sm">
                    Tema: {user.preferences?.theme || 'Light'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
