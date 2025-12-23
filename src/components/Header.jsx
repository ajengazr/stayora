import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Globe, Moon, Sun, Menu, X, User, LogOut, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import data from '../json/data.json';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [inputValue, setInputValue] = useState('');

  const isHome = location.pathname === '/';
  // Show search bar always (user request)
  const showSearchBar = true;

  // Sliding Text Logic
  const cities = ["Bandung", "Yogyakarta", "Medan", "Papua", "Bali"];
  const [currentCityIndex, setCurrentCityIndex] = useState(0);

  // Suggestions Logic (mixed city & hotel)
  const inputRef = useRef(null);
  const suggestions = useMemo(() => {
    if (!inputValue) return [];
    const q = inputValue.toLowerCase();
    const cityMatches = data.destinations
      .filter(d => d.name.toLowerCase().includes(q))
      .map(d => ({
        type: 'city',
        id: d.id,
        name: d.name,
        image: d.image,
        slug: d.slug
      }));
    const hotelMatches = data.destinations.flatMap(d =>
      d.hotels
        .filter(h => h.name.toLowerCase().includes(q))
        .map(h => ({
          type: 'hotel',
          id: h.id,
          name: h.name,
          image: h.image,
          cityName: d.name
        }))
    );
    // Limit suggestions for UX
    const combined = [...cityMatches.slice(0, 5), ...hotelMatches.slice(0, 5)];
    return combined;
  }, [inputValue]);

  const handleSuggestionClick = (item) => {
    if (!user) {
      navigate('/login');
      setIsSearchFocused(false);
      return;
    }

    if (item.type === 'city') {
      navigate(`/city/${item.slug}`);
    } else {
      navigate(`/hotel/${item.id}`);
    }
    setIsSearchFocused(false);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCityIndex((prev) => (prev + 1) % cities.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleThemeToggle = (e) => {
    e?.preventDefault();
    const nextIsDark = !isDarkMode;
    toggleTheme();
    
    // Update user preferences in localStorage safely
    if (user) {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          const updatedUser = { 
            ...parsedUser, 
            preferences: { ...parsedUser.preferences, theme: nextIsDark ? 'dark' : 'light' } 
          };
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      } catch (error) {
        console.error('Failed to update user theme preference:', error);
      }
    }
  };

  const handleSearchClick = () => {
    setIsSearchFocused(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const handleMobileSearchToggle = () => {
    setShowMobileSearch(!showMobileSearch);
    if (!showMobileSearch) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
       isScrolled ? 'shadow-md' : ''
      } bg-white dark:bg-slate-900 dark:border-b dark:border-slate-800`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          
          {/* 1. Logo (Left) */}
          <Link to="/" className="flex-shrink-0 flex items-center cursor-pointer hover:opacity-80 transition-opacity">
            <img 
              className="h-10 md:h-20 w-auto object-contain block dark:hidden" 
              src="/logo.png" 
              alt="Logo" 
            />
            {/* Added a placeholder or filter for dark mode logo if needed, or just use the same one if it works on dark */}
             <img 
              className="h-10 md:h-20 w-auto object-contain hidden dark:block" 
              src="/logo.png" 
              alt="Logo" 
              style={{ filter: 'brightness(0) invert(1)' }}
            />
          </Link>

          {/* 2. Search Bar (Right of Logo) */}
          <div className={`hidden lg:flex flex-1 max-w-lg mx-8 ${showSearchBar ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
            <div className={`relative w-full rounded-full flex items-center px-4 py-2.5 border transition-all ring-offset-2 focus-within:ring-2 focus-within:ring-blue-500 bg-slate-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-400`}>
              <Search className="w-5 h-5 mr-3 flex-shrink-0 text-gray-400 dark:text-slate-500" />
              
              <div className="relative w-full h-5 overflow-hidden">
                {/* Sliding Text Layer */}
                {(!isSearchFocused && !inputValue) && (
                  <div 
                    className="absolute inset-0 pointer-events-none flex flex-col transition-transform duration-700 ease-in-out"
                    style={{ transform: `translateY(-${currentCityIndex * 100}%)` }}
                  >
                    {cities.map((city, idx) => (
                      <div key={idx} className="h-full flex items-center text-sm font-medium text-gray-400 dark:text-slate-500">
                        Cari di {city}...
                      </div>
                    ))}
                  </div>
                )}

                {/* Actual Input */}
                <input
                  type="text"
                  value={inputValue}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 300)}
                  onChange={(e) => setInputValue(e.target.value)}
                  ref={inputRef}
                  placeholder={isSearchFocused ? 'Cari kota destinasi...' : ''}
                  className="absolute inset-0 w-full h-full bg-transparent outline-none text-sm font-medium text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
                />
              </div>

              {/* Suggestions Dropdown */}
              {isSearchFocused && inputValue && suggestions.length > 0 && (
                <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-2xl overflow-hidden z-50 border max-h-96 overflow-y-auto bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700`}>
                  {suggestions.map((item) => (
                    <div 
                      key={`${item.type}-${item.id}`}
                      onMouseDown={(e) => { e.preventDefault(); handleSuggestionClick(item); }}
                      className="flex items-center p-4 cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-700 border-b border-gray-100 dark:border-slate-700 last:border-0"
                    >
                      {/* Thumbnail Image */}
                      <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 mr-4 shadow-md">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      
                      {/* Text Content */}
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-semibold text-base text-gray-800 dark:text-white">
                            {item.name}
                          </span>
                          <span className="text-sm font-medium text-gray-500 dark:text-slate-400">
                            ({item.type === 'city' ? 'Kota' : 'Tempat'})
                          </span>
                        </div>
                        {item.type === 'hotel' && item.cityName && (
                          <div className="text-xs mt-1 text-gray-500 dark:text-slate-400">
                            {item.cityName}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Section Group */}
          <div className="hidden lg:flex items-center space-x-6">
            
            {/* 3. Navigation */}
            <nav className="flex items-center space-x-6">
              <Link to="/about" className="text-sm font-bold hover:text-blue-400 transition-colors text-[#003B5C] dark:text-blue-400">
                Tentang Kami
              </Link>
              <Link to="/help" className="text-sm font-bold hover:text-blue-400 transition-colors text-[#003B5C] dark:text-blue-400">
                Bantuan
              </Link>
              <button 
                onClick={() => {
                  if (user) {
                    navigate('/explore');
                  } else {
                    setIsLoginOpen(true);
                  }
                }}
                className="text-sm font-bold hover:text-blue-400 transition-colors bg-transparent border-none cursor-pointer text-[#003B5C] dark:text-blue-400"
              >
                Akomodasi
              </button>
            </nav>

            <div className="h-6 w-px bg-gray-200 dark:bg-slate-700"></div>

             {/* 5. Theme Icon */}
            <button 
              onClick={handleThemeToggle}
              className={`p-2 rounded-full transition-all duration-300 ${
                isDarkMode 
                  ? 'hover:bg-slate-700 text-gray-400 hover:text-white hover:scale-110 hover:shadow-lg' 
                  : 'hover:bg-yellow-100 text-yellow-500 hover:scale-110 hover:shadow-[0_0_15px_rgba(250,204,21,0.5)]'
              }`}
              title={isDarkMode ? "Mode Gelap (Klik untuk ganti)" : "Mode Terang (Klik untuk ganti)"}
            >
              {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* 6. User Menu or Login Button */}
            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 focus:outline-none rounded-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 p-0.5">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {user.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <ChevronDown size={16} className={`transition-transform ${isUserMenuOpen ? 'rotate-180' : ''} text-gray-600 dark:text-slate-300`} />
                </button>

                {/* Dropdown */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-3 w-56 rounded-xl shadow-2xl py-2 border transition-all bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                      <p className="text-sm font-bold text-gray-800 dark:text-white">{user.name}</p>
                    </div>
                    
                    <Link to="/profile" className="flex items-center px-4 py-3 text-sm transition-colors text-gray-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">
                      <User size={16} className="mr-3" />
                      Profil Saya
                    </Link>

                    <button 
                      onClick={() => {
                        const confirmLogout = window.confirm('Apakah Anda yakin ingin keluar?');
                        if (confirmLogout) {
                          logout();
                          navigate('/');
                        }
                      }}
                      className="w-full text-left flex items-center px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <LogOut size={16} className="mr-3" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900"
              >
                Masuk / Daftar
              </button>
            )}
          </div>

          {/* Mobile Menu Button & Search Icon */}
          <div className="lg:hidden flex items-center gap-3">
             <button onClick={handleMobileSearchToggle} className="p-2 rounded-md text-gray-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800">
                <Search className="w-6 h-6" />
             </button>
             <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-md text-gray-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800">
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
             </button>
          </div>
        </div>

        {/* Mobile Search Overlay */}
        {showMobileSearch && (
          <div className="lg:hidden pb-4 px-1">
             <div className={`relative w-full rounded-full flex items-center px-4 py-2.5 border transition-all ring-2 ring-blue-500 bg-white dark:bg-slate-800 border-blue-500`}>
              <Search className="w-5 h-5 mr-3 flex-shrink-0 text-blue-500" />
              <input
                  type="text"
                  value={inputValue}
                  autoFocus
                  onBlur={() => setTimeout(() => setShowMobileSearch(false), 200)}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Cari kota destinasi..."
                  className="w-full bg-transparent outline-none text-sm font-medium text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
                />
             </div>
             {/* Suggestions Dropdown for Mobile */}
              {inputValue && suggestions.length > 0 && (
                <div className={`absolute left-4 right-4 mt-2 rounded-xl shadow-2xl overflow-hidden z-50 border max-h-80 overflow-y-auto bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700`}>
                  {suggestions.map((item) => (
                    <div 
                      key={`${item.type}-${item.id}`}
                      onMouseDown={(e) => { e.preventDefault(); handleSuggestionClick(item); setShowMobileSearch(false); }}
                      className="flex items-center p-3 cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-700 border-b border-gray-100 dark:border-slate-700 last:border-0"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 mr-3 shadow-md">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-semibold text-sm text-gray-800 dark:text-white">
                            {item.name}
                          </span>
                        </div>
                        {item.type === 'hotel' && item.cityName && (
                          <div className="text-xs text-gray-500 dark:text-slate-400">
                            {item.cityName}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden px-4 pt-2 pb-6 shadow-lg border-t bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800">
           <div className="flex flex-col space-y-4">
              <Link to="/about" className="block py-2 font-bold hover:text-blue-400 transition-colors text-[#003B5C] dark:text-blue-400">Tentang Kami</Link>
              <Link to="/help" className="block py-2 font-bold hover:text-blue-400 transition-colors text-[#003B5C] dark:text-blue-400">Bantuan</Link>
              <Link to="/explore" className="block py-2 font-bold hover:text-blue-400 transition-colors text-[#003B5C] dark:text-blue-400">Akomodasi</Link>
              
              <div className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-slate-700">
                 <span className="text-gray-700 dark:text-slate-300">Tema</span>
                 <button onClick={handleThemeToggle} className={`p-2 rounded transition-all ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-yellow-100'}`}>
                    {isDarkMode ? <Moon className="w-4 h-4 text-gray-400" /> : <Sun className="w-4 h-4 text-yellow-500" />}
                 </button>
              </div>
              {user ? (
                <div className="p-4 rounded-xl border bg-slate-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" onClick={() => { setIsMobileMenuOpen(false); navigate('/profile'); }}>
                   <div className="flex items-center space-x-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 p-0.5">
                        <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            {user.name.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="font-bold text-sm text-gray-800 dark:text-white">{user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">Lihat Profil</p>
                      </div>
                   </div>
                   <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        const confirmLogout = window.confirm('Apakah Anda yakin ingin keluar?');
                        if (confirmLogout) {
                          logout();
                          setIsMobileMenuOpen(false);
                          navigate('/');
                        }
                      }}
                      className="w-full text-left flex items-center text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors pt-2 border-t border-gray-200 dark:border-slate-600"
                    >
                      <LogOut size={16} className="mr-2" />
                      Keluar
                   </button>
                </div>
              ) : (
                 <button 
                    onClick={() => { navigate('/login'); setIsMobileMenuOpen(false); }}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors"
                 >
                    Masuk / Daftar
                 </button>
              )}
           </div>
        </div>
      )}
    </header>
  );
};

export default Header;
