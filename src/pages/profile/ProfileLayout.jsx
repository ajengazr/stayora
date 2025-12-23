import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ProfileSidebar from '../../components/profile/ProfileSidebar';
import { motion, AnimatePresence } from 'framer-motion';

const ProfileLayout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Wait a bit for AuthContext to load user from localStorage
    const timer = setTimeout(() => {
      setIsLoading(false);
      if (!user) {
        navigate('/login');
      }
    }, 100);
    
    return () => clearTimeout(timer);
  }, [user, navigate]);

  // Redirect /profile to /profile/favorites or /profile/orders by default
  useEffect(() => {
    if (!isLoading && user && location.pathname === '/profile') {
      navigate('/profile/favorites');
    }
  }, [isLoading, user, location, navigate]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-6 bg-white dark:bg-slate-900 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-4 md:pt-8 pb-12 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-[#003B5C] dark:text-white"
        >
          Akun Saya
        </motion.h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
          {/* Sidebar - 1 Column */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <ProfileSidebar />
          </motion.div>
          
          {/* Content - 3 Columns */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileLayout;
