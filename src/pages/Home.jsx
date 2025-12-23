import React, { useState, useEffect } from 'react';
import data from '../json/data.json';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Star, MapPin, Calendar, Users, Search, Plus, Minus, BedDouble, Heart, Eye, MousePointerClick, Shield, Hotel, MessageSquare, TrendingDown, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [selectedThumbnail, setSelectedThumbnail] = useState(2); // Default Borobudur
  
  // Search form states
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [showGuestPicker, setShowGuestPicker] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // Load recent searches per user
  useEffect(() => {
    if (!user) {
      setRecentSearches([]);
      return;
    }
    
    try {
      const allSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
      const userSearches = allSearches.filter(s => s.userId === user.email);
      setRecentSearches(userSearches);
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  }, [user]);

  // Load favorites
  useEffect(() => {
    if (user) {
      const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
      const userFavs = allFavorites.filter(f => f.userId === user.email);
      setFavorites(userFavs.map(f => f.hotelId));
    }
  }, [user]);

  const saveRecentSearch = (params) => {
    if (!user) return; // Don't save if not logged in
    
    const newSearch = {
      id: Date.now(),
      userId: user.email, // Add userId to track per user
      ...params,
      timestamp: new Date().toISOString()
    };
    
    // Get all searches from localStorage
    const allSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    
    // Filter to get only current user's searches
    const userSearches = allSearches.filter(s => s.userId === user.email);
    
    // Add new search and remove duplicates
    const updated = [newSearch, ...userSearches.filter(s => 
      s.destination !== params.destination || 
      s.checkIn !== params.checkIn || 
      s.checkOut !== params.checkOut
    )].slice(0, 3); // Keep only last 3 searches per user
    
    // Update local state with user's searches
    setRecentSearches(updated);
    
    // Update localStorage with all users' searches
    const otherUsersSearches = allSearches.filter(s => s.userId !== user.email);
    const combinedSearches = [...updated, ...otherUsersSearches];
    localStorage.setItem('recentSearches', JSON.stringify(combinedSearches));
  };

  const handleRecentSearchClick = (search) => {
    setDestination(search.destination);
    setCheckIn(search.checkIn);
    setCheckOut(search.checkOut);
    setAdults(parseInt(search.adults) || 1);
    setChildren(parseInt(search.children) || 0);
    setRooms(parseInt(search.rooms) || 1);
    
    const params = new URLSearchParams({
      city: search.destination,
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      adults: search.adults,
      children: search.children,
      rooms: search.rooms
    });
    
    navigate(`/search-results?${params.toString()}`);
  };

  const getDestinationImage = (destName) => {
     if (!destName) return '';
     const found = data.destinations.find(d => d.name.toLowerCase() === destName.toLowerCase());
     return found ? found.image : 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2021&q=80';
  };

  const formatDateShort = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };


  const popularHotels = data.destinations.flatMap(d => d.hotels).slice(0, 4);

  // Calculate accommodation statistics
  const totalHotels = data.destinations.flatMap(d => d.hotels).length;
  
  // Calculate total reviews (JSON + LocalStorage)
  const [totalReviews, setTotalReviews] = useState(0);
  const [localReviews, setLocalReviews] = useState([]);

  useEffect(() => {
    const staticReviews = data.destinations.flatMap(d => 
      d.hotels.flatMap(h => h.reviews || [])
    ).length;
    const reviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
    setLocalReviews(reviews);
    setTotalReviews(staticReviews + reviews.length);
  }, []);

  const getHotelStats = (hotel) => {
    const hotelLocalReviews = localReviews.filter(r => r.hotelId === hotel.id);
    const jsonReviews = hotel.reviews || [];
    const allReviews = [...jsonReviews, ...hotelLocalReviews];
    
    const totalCount = allReviews.length;

    if (totalCount === 0) {
      return {
        count: 0,
        rating: 0,
        ratingString: '0,0',
        label: 'Belum ada ulasan'
      };
    }
    
    const totalRatingSum = allReviews.reduce((acc, curr) => acc + curr.rating, 0);
    const avgRating = totalRatingSum / totalCount;
    
    // Convert to 1 decimal string
    const ratingString = avgRating.toFixed(1).replace('.', ',');
    
    let label = '';
    if (avgRating >= 4.5) label = 'Luar Biasa';
    else if (avgRating >= 4.0) label = 'Hebat';
    else if (avgRating >= 3.5) label = 'Sangat Bagus';
    else if (avgRating >= 3.0) label = 'Bagus';
    else label = 'Cukup';

    return {
      rating: avgRating,
      ratingString,
      count: totalCount,
      label
    };
  };

  const allPrices = data.destinations.flatMap(d => d.hotels.map(h => h.price));
  const lowestPrice = Math.min(...allPrices);
  const highestPrice = Math.max(...allPrices);

  // Preload images
  useState(() => {
    data.destinations.forEach((d) => {
      const img = new Image();
      img.src = d.image;
    });
  }, []);

  const handleDestinationClick = (slug) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/city/${slug}`);
  };

  const handleExploreClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/explore');
  };

  const handleHotelClick = (hotelId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/hotel/${hotelId}`);
  };

  const handleFavoriteClick = (e, hotel) => {
    e.stopPropagation();
    
    if (!user) {
      navigate('/login');
      return;
    }

    const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
    const isFav = favorites.includes(hotel.id);
    
    if (isFav) {
      // Remove from favorites
      const updated = allFavorites.filter(f => !(f.userId === user.email && f.hotelId === hotel.id));
      localStorage.setItem('userFavorites', JSON.stringify(updated));
      setFavorites(favorites.filter(id => id !== hotel.id));
    } else {
      // Add to favorites
      const newFavorite = {
        userId: user.email,
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelImage: hotel.image,
        hotelPrice: hotel.price,
        hotelRating: hotel.rating,
        hotelAddress: hotel.address || hotel.location,
        addedAt: new Date().toISOString()
      };
      allFavorites.push(newFavorite);
      localStorage.setItem('userFavorites', JSON.stringify(allFavorites));
      setFavorites([...favorites, hotel.id]);
    }
  };

  const handleSearch = () => {
    if (!user) {
      addToast('Silakan login terlebih dahulu untuk mencari hotel', 'info');
      navigate('/login');
      return;
    }
    
    // Validation: Destination must be filled
    if (!destination.trim()) {
      addToast('Tujuan harus diisi', 'error');
      return;
    }

    // Validation: Check-in date must be filled
    if (!checkIn) {
      addToast('Tanggal Check-in harus diisi', 'error');
      return;
    }

    // Validation: Check-out date must be filled
    if (!checkOut) {
      addToast('Tanggal Check-out harus diisi', 'error');
      return;
    }

    // Get today's date (reset time to 00:00:00 for accurate comparison)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkInDate = new Date(checkIn);
    checkInDate.setHours(0, 0, 0, 0);
    
    const checkOutDate = new Date(checkOut);
    checkOutDate.setHours(0, 0, 0, 0);

    // Validation: Check-in cannot be before today
    if (checkInDate < today) {
      addToast('Tanggal Check-in tidak boleh kurang dari hari ini', 'error');
      return;
    }

    // Validation: Check-out cannot be before today
    if (checkOutDate < today) {
      addToast('Tanggal Check-out tidak boleh kurang dari hari ini', 'error');
      return;
    }
    
    // Validation: Check-out must be after Check-in
    if (checkOutDate <= checkInDate) {
      addToast('Tanggal Check-out harus lebih lanjut dari tanggal Check-in', 'error');
      return;
    }

    // Validation: At least 1 adult required
    if (adults < 1) {
      addToast('Minimal 1 orang dewasa diperlukan', 'error');
      return;
    }

    // Validation: At least 1 room required
    if (rooms < 1) {
      addToast('Minimal 1 kamar diperlukan', 'error');
      return;
    }
    
    // All validations passed, proceed with search
    const searchParams = {
      destination,
      checkIn,
      checkOut,
      adults: adults.toString(),
      children: children.toString(),
      rooms: rooms.toString()
    };

    saveRecentSearch(searchParams);

    const params = new URLSearchParams({
      city: searchParams.destination,
      checkIn: searchParams.checkIn,
      checkOut: searchParams.checkOut,
      adults: searchParams.adults,
      children: searchParams.children,
      rooms: searchParams.rooms
    });
    
    navigate(`/search-results?${params.toString()}`);
  };

  const handleDestinationSelect = (cityName) => {
    setDestination(cityName);
    setShowDestinationSuggestions(false);
  };

  const destinationSuggestions = data.destinations.filter(dest => 
    dest.name.toLowerCase().includes(destination.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  return (
    <div className="pb-20 bg-white dark:bg-slate-900 transition-colors duration-200">
      {/* Hero Section */}
      <section className="relative h-screen w-full overflow-hidden">
        {/* Background Images */}
        <AnimatePresence mode="popLayout">
          {data.destinations.slice(0, 5).map((dest, index) => (
            selectedThumbnail === index && (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url('${dest.image}')` }}
              >
                 <div className="absolute inset-0 bg-black/40" />
              </motion.div>
            )
          ))}
        </AnimatePresence>

        {/* Hero Content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center text-white px-4 pb-52 md:pb-32">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
            className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 drop-shadow-lg leading-tight"
          >
            Jelajahi Indonesia, Temukan Tempat Menginapmu.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: "easeOut" }}
            className="text-sm sm:text-base md:text-lg max-w-2xl opacity-90 drop-shadow-md px-2"
          >
            Rasakan cara baru menjelajah destinasi wisata Indonesia dengan eksplorasi visual dan pemesanan hotel yang mudah, cepat, dan terpercaya.
          </motion.p>
        </div>

        {/* Thumbnails */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1, ease: "easeOut" }}
          className="absolute bottom-32 left-0 right-0 z-20 flex items-center justify-center gap-3 md:gap-6 px-4 overflow-x-auto snap-x no-scrollbar pb-4 pt-4"
        >
          {data.destinations.slice(0, 5).map((dest, index) => (
            <motion.button
              key={dest.id}
              layout
              onClick={() => setSelectedThumbnail(index)}
              className={`relative overflow-hidden rounded-2xl shadow-2xl transition-all duration-300 ease-out flex-shrink-0 snap-center
                ${selectedThumbnail === index 
                  ? 'w-24 h-24 md:w-32 md:h-32 ring-4 ring-white opacity-100 z-10 scale-105' 
                  : 'w-16 h-16 md:w-24 md:h-24 opacity-70 hover:opacity-100 hover:scale-105 hover:ring-2 hover:ring-white/80'
                }`}
            >
              <motion.img
                layoutId={`thumb-${dest.id}`}
                src={dest.image}
                alt={dest.name}
                className="w-full h-full object-cover"
              />
              {/* Label */}
              <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-[10px] md:text-xs text-white font-medium text-center transition-opacity duration-300 ${selectedThumbnail === index ? 'opacity-100' : 'opacity-0'}`}>
                {dest.name}
              </div>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Search Bar - Overlapping Hero */}
      <motion.div 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={containerVariants}
        className="relative -mt-10 z-30 px-4 md:px-10 max-w-6xl mx-auto"
      >
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border-[3px] border-yellow-400 p-3 flex flex-col lg:flex-row items-center gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 dark:divide-slate-700">
            
            {/* Location */}
            <motion.div variants={itemVariants} className="relative flex-1 w-full lg:w-auto p-2">
                <div className="flex items-center gap-3 px-2">
                    <BedDouble className="text-slate-400 dark:text-slate-500 w-6 h-6 flex-shrink-0" />
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                            Mau ke mana?
                        </label>
                        <input 
                            type="text" 
                            value={destination}
                            onChange={(e) => {
                              setDestination(e.target.value);
                              setShowDestinationSuggestions(true);
                            }}
                            onFocus={() => setShowDestinationSuggestions(true)}
                            placeholder="Nama kota atau hotel"
                            className="w-full outline-none bg-transparent text-slate-800 dark:text-white font-semibold placeholder-slate-300 dark:placeholder-slate-600 text-sm truncate"
                        />
                    </div>
                </div>
                
                {/* Destination Suggestions Dropdown */}
                {showDestinationSuggestions && destination && destinationSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-4 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-700 max-h-60 overflow-y-auto z-50 py-2">
                    {destinationSuggestions.map((dest) => (
                      <button
                        key={dest.id}
                        onClick={() => handleDestinationSelect(dest.name)}
                        className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-3"
                      >
                        <img src={dest.image} alt={dest.name} className="w-10 h-10 rounded-lg object-cover" />
                        <div>
                          <div className="font-bold text-slate-800 dark:text-white text-sm">{dest.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{dest.hotels.length} akomodasi</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
            </motion.div>

            {/* Date Range */}
            <motion.div variants={itemVariants} className="flex-1 w-full lg:w-auto p-2">
                <div className="flex items-center gap-3 px-2">
                    <Calendar className="text-slate-400 dark:text-slate-500 w-6 h-6 flex-shrink-0" />
                    <div className="flex-1 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4">
                        <div className="flex-1 w-full">
                             <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Check-in</label>
                             <input 
                                type="date" 
                                value={checkIn}
                                onChange={(e) => setCheckIn(e.target.value)}
                                className="w-full outline-none bg-transparent text-slate-800 dark:text-white font-semibold text-sm p-0 min-w-[100px] dark:[color-scheme:dark]"
                             />
                        </div>
                        <div className="w-full h-[1px] bg-slate-200 dark:bg-slate-600 md:hidden block my-1"></div>
                        <div className="w-[1px] h-8 bg-slate-200 dark:bg-slate-600 hidden md:block"></div>
                        <div className="flex-1 w-full">
                             <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Check-out</label>
                             <input 
                                type="date" 
                                value={checkOut}
                                onChange={(e) => setCheckOut(e.target.value)}
                                className="w-full outline-none bg-transparent text-slate-800 dark:text-white font-semibold text-sm p-0 min-w-[100px] dark:[color-scheme:dark]"
                             />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Guests */}
            <motion.div variants={itemVariants} className="relative flex-1 w-full md:w-auto p-2">
                <div className="flex items-center gap-3 px-2">
                    <Users className="text-slate-400 dark:text-slate-500 w-6 h-6 flex-shrink-0" />
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                            Tamu & Kamar
                        </label>
                        <button
                          onClick={() => setShowGuestPicker(!showGuestPicker)}
                          className="w-full text-left outline-none text-slate-800 dark:text-white font-semibold text-sm flex items-center justify-between"
                        >
                          <span className="truncate">
                            {adults} Dewasa · {children} Anak · {rooms} Kamar
                          </span>
                        </button>
                    </div>
                </div>
                
                {/* Guest Picker Dropdown */}
                {showGuestPicker && (
                  <div className="absolute top-full right-0 mt-4 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-700 p-5 z-50 w-full md:min-w-[320px]">
                    {/* Adults */}
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-50 dark:border-slate-700 last:border-0 last:pb-0 last:mb-0">
                      <div>
                          <span className="block text-slate-800 dark:text-white font-bold">Dewasa</span>
                          <span className="text-xs text-slate-400 dark:text-slate-400">Usia 13+</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setAdults(Math.max(1, adults - 1))}
                          className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center font-bold text-slate-800 dark:text-white">{adults}</span>
                        <button
                          onClick={() => setAdults(adults + 1)}
                          className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    
                    {/* Children */}
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-50 dark:border-slate-700">
                      <div>
                          <span className="block text-slate-800 dark:text-white font-bold">Anak</span>
                          <span className="text-xs text-slate-400 dark:text-slate-400">Usia 2-12</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setChildren(Math.max(0, children - 1))}
                          className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center font-bold text-slate-800 dark:text-white">{children}</span>
                        <button
                          onClick={() => setChildren(children + 1)}
                          className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    
                    {/* Rooms */}
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-slate-800 dark:text-white font-bold">Kamar</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setRooms(Math.max(1, rooms - 1))}
                          className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center font-bold text-slate-800 dark:text-white">{rooms}</span>
                        <button
                          onClick={() => setRooms(rooms + 1)}
                          className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setShowGuestPicker(false)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-bold transition-colors shadow-lg shadow-blue-200"
                    >
                      Selesai
                    </button>
                  </div>
                )}
            </motion.div>

            {/* Search Button */}
            <div className="p-2 w-full lg:w-auto">
                <button 
                  onClick={handleSearch}
                  className="w-full lg:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-blue-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                >
                    <Search className="w-5 h-5" />
                    Cari
                </button>
            </div>
        </div>

        {/* Recent Searches - Only show when user is logged in */}
        {user && recentSearches.length > 0 && (
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="mt-12 mb-4 text-center"
          >
               <motion.h3 variants={itemVariants} className="text-xl font-bold text-slate-800 dark:text-white mb-6">
                  Pencarian terbaru Anda
               </motion.h3>
               <div className="flex flex-wrap justify-center gap-4">
                  {recentSearches.map((search) => (
                    <motion.div 
                        variants={itemVariants}
                        key={search.id}
                        className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 hover:shadow-md transition-shadow group text-left min-w-[300px]"
                    >
                        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                           <img 
                              src={getDestinationImage(search.destination)} 
                              alt={search.destination} 
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                           />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-slate-800 dark:text-white truncate text-lg">{search.destination}</h4>
                            <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                               <span>{formatDateShort(search.checkIn)} - {formatDateShort(search.checkOut)}, </span>
                               <span>
                                  {parseInt(search.adults) + parseInt(search.children)} orang
                               </span>
                            </div>
                        </div>
                    </motion.div>
                  ))}
               </div>
          </motion.div>
        )}
      </motion.div>

        {/* Why Stayora Section */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={containerVariants}
          className="max-w-7xl mx-auto px-4 py-12"
        >
          <div className="text-center mb-10">
            <motion.h2 variants={itemVariants} className="text-3xl font-bold text-[#003B5C] dark:text-white mb-3">
              Kenapa Stayora?
            </motion.h2>
            <motion.p variants={itemVariants} className="text-gray-600 dark:text-gray-300 text-base max-w-2xl mx-auto">
              Temukan pengalaman menginap terbaik dengan fitur unggulan kami
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Visual-Based Exploration */}
            <motion.div variants={itemVariants} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-md border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Eye className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-[#003B5C] dark:text-white mb-3">
                Eksplorasi Visual
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                Jelajahi akomodasi dengan galeri foto berkualitas tinggi dan interface yang menarik untuk pengalaman visual terbaik
              </p>
            </motion.div>

            {/* Easy Booking */}
            <motion.div variants={itemVariants} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-md border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <MousePointerClick className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-bold text-[#003B5C] dark:text-white mb-3">
                Pemesanan Mudah
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                Proses pemesanan yang cepat dan sederhana dengan beberapa klik untuk kenyamanan Anda
              </p>
            </motion.div>

            {/* Trusted Hotels */}
            <motion.div variants={itemVariants} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-md border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 group">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-bold text-[#003B5C] dark:text-white mb-3">
                Hotel Terpercaya
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                Hanya hotel terverifikasi dan terpercaya untuk menjamin pengalaman menginap yang aman dan nyaman
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Trending Destinations */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={containerVariants}
          className="max-w-7xl mx-auto px-12 md:px-24 py-16"
        >
          <div className="flex justify-between items-end mb-8">
            <div>
               <motion.h2 variants={itemVariants} className="text-3xl font-bold text-[#003B5C] dark:text-white mb-2">Destinasi Trending</motion.h2>
               <motion.p variants={itemVariants} className="text-gray-600 dark:text-gray-300 text-sm">Tempat-tempat paling dicari wisatawan saat ini</motion.p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
           {data.destinations.slice(0, 5).map((dest) => (
             <motion.div 
                variants={itemVariants}
                key={dest.id}
                onClick={() => handleDestinationClick(dest.slug)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group cursor-pointer relative overflow-hidden rounded-2xl aspect-[3/4] shadow-lg"
             >
                {/* Image */}
                <img 
                   src={dest.image} 
                   alt={dest.name} 
                   className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Default gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-90" />
                
                {/* Hover overlay with "Lihat Selengkapnya" */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center">
                   <h3 className="text-white text-sm font-bold mb-2">Lihat Selengkapnya</h3>
                   <div className="w-12 h-0.5 bg-cyan-400 rounded-full"></div>
                </div>
                
                {/* City info (always visible, highest z-index) */}
                <div className="absolute bottom-0 left-0 p-3 z-20 w-full">
                   <h3 className="text-sm font-bold text-white mb-0.5 drop-shadow-lg truncate">{dest.name}</h3>
                   <p className="text-white/90 text-xs font-medium drop-shadow-md">{dest.hotels.length} Akomodasi</p>
                </div>
             </motion.div>
           ))}
        </div>
      </motion.div>

      {/* Jelajahi Indonesia */}
      <motion.div 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={containerVariants}
        className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 pb-16"
      >
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
          <div>
             <motion.h2 variants={itemVariants} className="text-3xl font-bold text-[#003B5C] dark:text-white mb-2">Jelajahi Indonesia</motion.h2>
             <motion.p variants={itemVariants} className="text-gray-600 dark:text-gray-300 text-sm">Destinasi populer ini punya banyak hal yang menarik</motion.p>
          </div>
          <motion.button 
            variants={itemVariants}
            onClick={handleExploreClick}
            className="text-blue-600 dark:text-blue-400 font-bold hover:underline text-sm md:text-base cursor-pointer bg-transparent border-none flex-shrink-0"
          >
            Lihat Selengkapnya
          </motion.button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           {popularHotels.map((hotel) => {
             const stats = getHotelStats(hotel);
             return (
             <motion.div 
                variants={itemVariants}
                key={hotel.id}
                onClick={() => handleHotelClick(hotel.id)}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                className="group rounded-xl overflow-hidden shadow-md border border-gray-100 dark:border-slate-800 hover:shadow-xl cursor-pointer bg-white dark:bg-slate-900 flex flex-col h-full"
             >
                <div className="relative aspect-[4/3] overflow-hidden">
                   <img 
                      src={hotel.image} 
                      alt={hotel.name} 
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                   />
                   <button 
                      onClick={(e) => handleFavoriteClick(e, hotel)}
                      className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-slate-900/90 rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors"
                   >
                      <Heart className={`w-5 h-5 transition-colors ${
                        favorites.includes(hotel.id)
                          ? 'text-red-500 fill-current'
                          : 'text-gray-600 dark:text-gray-400 hover:text-red-500 hover:fill-red-500'
                      }`} />
                   </button>
                </div>
                <div className="p-5 flex flex-col flex-1">
                   <h3 className="text-xl font-bold mb-2 text-[#003B5C] dark:text-sky-400 line-clamp-1">
                      {hotel.name}
                   </h3>
                   
                   <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                         <Star key={i} className={`w-4 h-4 ${i < hotel.rating ? 'fill-orange-400 text-orange-400' : 'fill-gray-200 dark:fill-gray-700 text-gray-200 dark:text-gray-700'}`} />
                      ))}
                   </div>
                   
                   {/* Rating Box & Reviews */}
                   <div className="flex items-center gap-3 mb-3">
                     {stats.count > 0 ? (
                       <>
                         <div className="bg-[#003B5C] dark:bg-sky-600 text-white px-2.5 py-1.5 rounded-lg text-sm font-bold shadow-sm">
                            {stats.ratingString}
                         </div>
                         <div className="flex flex-col">
                            <span className="font-bold text-[#003B5C] dark:text-sky-400 text-sm leading-tight">{stats.label}</span>
                            <span className="text-gray-500 dark:text-gray-400 text-xs">{stats.count.toLocaleString('id-ID')} ulasan</span>
                         </div>
                       </>
                     ) : (
                       <span className="text-gray-500 dark:text-gray-400 text-sm italic">{stats.label}</span>
                     )}
                   </div>
                   
                   <div className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-1">
                      <MapPin className="w-3 h-3 inline mr-1" />
                      {hotel.address || hotel.location}
                   </div>
                   
                   <div className="mt-auto pt-4 border-t border-gray-100 dark:border-slate-800">
                      <div className="text-red-500 dark:text-red-400 font-bold text-xl mb-1">
                        IDR {hotel.price.toLocaleString('id-ID')}
                      </div>
                     <div className="text-gray-400 dark:text-gray-500 text-xs">
                        Sudah termasuk pajak
                      </div>
                   </div>
                </div>
             </motion.div>
             );
           })}
        </div>
      </motion.div>

      {/* Tentang Akomodasi Ini Section */}
      <motion.div 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={containerVariants}
        className="max-w-7xl mx-auto px-12 md:px-24 pb-20"
      >
        <motion.h2 variants={itemVariants} className="text-3xl font-bold text-[#003B5C] dark:text-white mb-6">
          Tentang Akomodasi Ini
        </motion.h2>
        <motion.div variants={itemVariants} className="bg-white dark:bg-slate-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {/* Jumlah Hotel */}
            <div className="text-center p-6 border-b sm:border-b-0 lg:border-r border-slate-200 dark:border-slate-700 sm:border-r sm:border-b lg:border-b-0">
              <p className="text-gray-500 dark:text-slate-400 font-medium mb-2 text-sm">
                Jumlah Hotel
              </p>
              <p className="text-[#003B5C] dark:text-sky-400 text-2xl lg:text-3xl font-bold">{totalHotels.toLocaleString('id-ID')}</p>
            </div>
            
            {/* Jumlah Ulasan */}
            <div className="text-center p-6 border-b sm:border-b-0 lg:border-r border-slate-200 dark:border-slate-700 lg:border-b-0 sm:border-b">
              <p className="text-gray-500 dark:text-slate-400 font-medium mb-2 text-sm">
                Jumlah Ulasan
              </p>
              <p className="text-[#003B5C] dark:text-sky-400 text-2xl lg:text-3xl font-bold">{totalReviews.toLocaleString('id-ID')}</p>
            </div>

            {/* Harga Terendah */}
            <div className="text-center p-6 border-b sm:border-b-0 sm:border-r lg:border-r border-slate-200 dark:border-slate-700 lg:border-b-0">
              <p className="text-gray-500 dark:text-slate-400 font-medium mb-2 text-sm">
                Harga Terendah
              </p>
              <p className="text-[#003B5C] dark:text-sky-400 text-2xl lg:text-3xl font-bold">Rp{lowestPrice.toLocaleString('id-ID')}</p>
            </div>

            {/* Harga Tertinggi */}
            <div className="text-center p-6">
              <p className="text-gray-500 dark:text-slate-400 font-medium mb-2 text-sm">
                Harga Tertinggi
              </p>
              <p className="text-[#003B5C] dark:text-sky-400 text-2xl lg:text-3xl font-bold">Rp{highestPrice.toLocaleString('id-ID')}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Home;