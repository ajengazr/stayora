import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Heart, ShoppingBag, MessageSquare, LogOut, User } from 'lucide-react';

const ProfileSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [counts, setCounts] = useState({
    favorites: 0,
    orders: 0,
    reviews: 0
  });

  useEffect(() => {
    if (user) {
      // Favorites Count
      const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
      const userFavorites = allFavorites.filter(f => f.userId === user.email);

      // Orders Count
      const allBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
      const userBookings = allBookings.filter(b => 
        (b.userId && b.userId === user.email) || 
        (b.email === user.email)
      );
      let finalOrders = userBookings;
      
      if (userBookings.length === 0) {
         const oldTrips = JSON.parse(localStorage.getItem('userTrips') || '[]');
         const userTrips = oldTrips.filter(t => t.userId === user.email);
         finalOrders = userTrips;
      }

      // Reviews Count
      const allReviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
      const userReviews = allReviews.filter(r => r.userId === user.email);

      setCounts({
        favorites: userFavorites.length,
        orders: finalOrders.length,
        reviews: userReviews.length
      });
    }
  }, [user]);

  const handleLogout = () => {
    const confirmLogout = window.confirm('Apakah Anda yakin ingin keluar?');
    
    if (confirmLogout) {
      logout();
      navigate('/');
    }
  };

  const navItems = [
    {
      to: '/profile/favorites',
      icon: <Heart size={20} />,
      label: 'Favorit',
      count: counts.favorites
    },
    {
      to: '/profile/orders',
      icon: <ShoppingBag size={20} />,
      label: 'Pesanan Saya',
      count: counts.orders
    },
    {
      to: '/profile/reviews',
      icon: <MessageSquare size={20} />,
      label: 'Ulasan Saya',
      count: counts.reviews
    }
  ];

  if (!user) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 overflow-hidden sticky top-20 md:top-24">
      {/* User Info Header */}
      <div className="bg-gradient-to-r from-[#003B5C] to-[#005a8d] p-4 md:p-6 text-center text-white">
        <div className="w-14 h-14 md:w-20 md:h-20 rounded-full bg-white/20 mx-auto mb-2 md:mb-3 flex items-center justify-center border-2 border-white/50 text-lg md:text-2xl font-bold backdrop-blur-sm">
          {user.name ? user.name.substring(0, 2).toUpperCase() : <User />}
        </div>
        <h3 className="font-bold text-sm md:text-lg truncate">{user.name}</h3>
      </div>

      {/* Navigation Menu */}
      <nav className="p-1.5 md:p-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2 md:px-4 md:py-3 rounded-lg transition-all font-medium mb-1 text-xs md:text-base ${
                isActive
                  ? 'bg-blue-50 dark:bg-slate-700 text-[#003B5C] dark:text-blue-400 translate-x-1 shadow-sm'
                  : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-[#003B5C] dark:hover:text-blue-400'
              }`
            }
          >
            <div className="flex items-center gap-2 md:gap-3">
              <div className="scale-75 md:scale-100">{item.icon}</div>
              <span>{item.label}</span>
            </div>
            {item.count > 0 && (
              <span className={`text-[9px] md:text-xs font-bold px-1.5 py-0.5 md:px-2 md:py-0.5 rounded-full ${
                location.pathname === item.to 
                  ? 'bg-[#003B5C] dark:bg-blue-500 text-white' 
                  : 'bg-gray-100 dark:bg-slate-600 text-gray-600 dark:text-slate-200'
              }`}>
                {item.count}
              </span>
            )}
          </NavLink>
        ))}

        <hr className="my-1.5 md:my-2 border-gray-100 dark:border-slate-700" />

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 md:gap-3 px-3 py-2 md:px-4 md:py-3 rounded-lg transition-all font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-xs md:text-base"
        >
          <div className="scale-75 md:scale-100"><LogOut size={20} /></div>
          <span>Keluar</span>
        </button>
      </nav>
    </div>
  );
};

export default ProfileSidebar;
