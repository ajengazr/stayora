import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import data from '../json/data.json';
import { useAuth } from '../context/AuthContext';
import { Star, MapPin, Heart, Calendar, Users, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const city = searchParams.get('city') || '';
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const adultsParam = searchParams.get('adults') || '2';
  const childrenParam = searchParams.get('children') || '0';
  const roomsParam = searchParams.get('rooms') || '1';
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  const [sortBy, setSortBy] = useState('rating_desc');
  const [favorites, setFavorites] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Reviews state
  const [localReviews, setLocalReviews] = useState([]);

  useEffect(() => {
    const reviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
    setLocalReviews(reviews);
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
    else if (avgRating >= 4.0) label = 'Sangat Baik';
    else if (avgRating >= 3.5) label = 'Baik Sekali';
    else if (avgRating >= 3.0) label = 'Baik';
    else label = 'Cukup';

    return {
      rating: avgRating,
      ratingString,
      count: totalCount,
      label
    };
  };
  
  // Edit search states
  const [editCity, setEditCity] = useState(city);
  const [editCheckIn, setEditCheckIn] = useState(checkIn);
  const [editCheckOut, setEditCheckOut] = useState(checkOut);
  const [editAdults, setEditAdults] = useState(parseInt(adultsParam));
  const [editChildren, setEditChildren] = useState(parseInt(childrenParam));
  const [editRooms, setEditRooms] = useState(parseInt(roomsParam));
  const [showGuestPicker, setShowGuestPicker] = useState(false);

  // Sync state with URL params when they change (e.g. back button)
  useEffect(() => {
    setEditCity(city);
    setEditCheckIn(checkIn);
    setEditCheckOut(checkOut);
    setEditAdults(parseInt(adultsParam));
    setEditChildren(parseInt(childrenParam));
    setEditRooms(parseInt(roomsParam));
  }, [city, checkIn, checkOut, adultsParam, childrenParam, roomsParam]);

  // Load favorites
  useEffect(() => {
    if (user) {
      const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
      const userFavs = allFavorites.filter(f => f.userId === user.email);
      setFavorites(userFavs.map(f => f.hotelId));
    }
  }, [user]);

  // Find hotels in the searched city
  const cityData = useMemo(() => {
    return data.destinations.find(dest => 
      dest.name.toLowerCase() === city.toLowerCase()
    );
  }, [city]);

  const results = useMemo(() => {
    if (!cityData) return [];

    const avgRatingOf = (hotel) => {
      const hotelLocal = localReviews.filter(r => r.hotelId === hotel.id);
      const all = [...(hotel.reviews || []), ...hotelLocal];
      if (all.length === 0) return 0;
      return all.reduce((sum, r) => sum + r.rating, 0) / all.length;
    };

    return cityData.hotels.map(hotel => ({
      ...hotel,
      cityName: cityData.name,
      citySlug: cityData.slug
    })).sort((a, b) => {
      switch (sortBy) {
        case 'name_asc': return a.name.localeCompare(b.name);
        case 'price_asc': return a.price - b.price;
        case 'price_desc': return b.price - a.price;
        case 'rating_desc': return avgRatingOf(b) - avgRatingOf(a);
        case 'rating_asc': return avgRatingOf(a) - avgRatingOf(b);
        default: return 0;
      }
    });
  }, [cityData, sortBy, localReviews]);

  const handleHotelClick = (id) => {
    navigate(`/hotel/${id}`);
  };

  const toggleFavorite = (e, hotel) => {
    e.stopPropagation();
    
    if (!user) {
      addToast('Silakan login terlebih dahulu', 'error');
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
      addToast('Dihapus dari favorit', 'success');
    } else {
      // Add to favorites
      const newFavorite = {
        userId: user.email,
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelImage: hotel.image,
        hotelPrice: hotel.price,
        hotelRating: hotel.rating,
        hotelAddress: hotel.address,
        addedAt: new Date().toISOString()
      };
      allFavorites.push(newFavorite);
      localStorage.setItem('userFavorites', JSON.stringify(allFavorites));
      setFavorites([...favorites, hotel.id]);
      addToast('Ditambahkan ke favorit', 'success');
    }
  };

  const handleUpdateSearch = () => {
    // If not in edit mode, activate edit mode
    if (!isEditMode) {
      setIsEditMode(true);
      return;
    }

    // Validation when submitting changes
    if (!editCity.trim()) {
      addToast('Tujuan tidak boleh kosong', 'error');
      return;
    }

    if (!editCheckIn) {
      addToast('Tanggal check-in tidak boleh kosong', 'error');
      return;
    }

    if (!editCheckOut) {
      addToast('Tanggal check-out tidak boleh kosong', 'error');
      return;
    }

    // Get today's date (reset time to 00:00:00 for accurate comparison)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkInDate = new Date(editCheckIn);
    checkInDate.setHours(0, 0, 0, 0);
    
    const checkOutDate = new Date(editCheckOut);
    checkOutDate.setHours(0, 0, 0, 0);

    // Validation: Check-in cannot be before today
    if (checkInDate < today) {
      addToast('Tanggal check-in tidak boleh kurang dari hari ini', 'error');
      return;
    }

    // Validation: Check-out cannot be before today
    if (checkOutDate < today) {
      addToast('Tanggal check-out tidak boleh kurang dari hari ini', 'error');
      return;
    }

    // Validation: Check-out must be after Check-in
    if (checkOutDate <= checkInDate) {
      addToast('Tanggal check-out harus lebih besar dari tanggal check-in', 'error');
      return;
    }

    // Validation: At least 1 adult
    if (editAdults < 1) {
      addToast('Jumlah dewasa minimal 1 orang', 'error');
      return;
    }

    // Validation: At least 1 room
    if (editRooms < 1) {
      addToast('Jumlah kamar minimal 1 kamar', 'error');
      return;
    }

    // All validations passed, update search
    const params = new URLSearchParams({
      city: editCity,
      checkIn: editCheckIn,
      checkOut: editCheckOut,
      adults: editAdults.toString(),
      children: editChildren.toString(),
      rooms: editRooms.toString()
    });
    setSearchParams(params);
    setIsEditMode(false); // Exit edit mode after successful update
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 transition-colors duration-300">
      {/* Blue Header with Search Bar */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 py-6 px-3 md:px-4">
        <div className="max-w-7xl mx-auto">
          {/* Updated Search Bar */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border-[3px] border-yellow-400 p-3 flex flex-col lg:flex-row items-center gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 dark:divide-slate-700 transition-colors duration-200">
            {/* City Input */}
            <div className="relative flex-1 w-full lg:w-auto p-2">
              <div className="flex items-center gap-3 px-2">
                <MapPin className="text-slate-400 dark:text-slate-500 w-6 h-6 flex-shrink-0" />
                <div className="flex-1">
                   <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                       Mau ke mana?
                   </label>
                   <input 
                    type="text" 
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    disabled={!isEditMode}
                    className={`w-full outline-none text-slate-800 dark:text-white font-semibold text-sm truncate ${
                      isEditMode ? 'bg-transparent cursor-text' : 'bg-transparent cursor-default'
                    }`}
                    placeholder="Nama kota atau hotel"
                  />
                </div>
              </div>
            </div>
            
            {/* Date Range */}
            <div className="flex-1 w-full lg:w-auto p-2">
                <div className="flex items-center gap-3 px-2">
                    <Calendar className="text-slate-400 dark:text-slate-500 w-6 h-6 flex-shrink-0" />
                    <div className="flex-1 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4">
                        <div className="flex-1 w-full">
                             <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Check-in</label>
                             <input 
                                type="date" 
                                value={editCheckIn}
                                onChange={(e) => setEditCheckIn(e.target.value)}
                                disabled={!isEditMode}
                                className={`w-full outline-none text-slate-800 dark:text-white font-semibold text-sm p-0 min-w-[100px] dark:[color-scheme:dark] ${
                                  isEditMode ? 'bg-transparent cursor-pointer' : 'bg-transparent cursor-default'
                                }`}
                             />
                        </div>
                        <div className="w-full h-[1px] bg-slate-200 dark:bg-slate-600 md:hidden block my-1"></div>
                        <div className="w-[1px] h-8 bg-slate-200 dark:bg-slate-600 hidden md:block"></div>
                        <div className="flex-1 w-full">
                             <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Check-out</label>
                             <input 
                                type="date" 
                                value={editCheckOut}
                                onChange={(e) => setEditCheckOut(e.target.value)}
                                disabled={!isEditMode}
                                className={`w-full outline-none text-slate-800 dark:text-white font-semibold text-sm p-0 min-w-[100px] dark:[color-scheme:dark] ${
                                  isEditMode ? 'bg-transparent cursor-pointer' : 'bg-transparent cursor-default'
                                }`}
                             />
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Guests */}
            <div className="relative flex-1 w-full md:w-auto p-2">
               <div className="flex items-center gap-3 px-2">
                  <Users className="text-slate-400 dark:text-slate-500 w-6 h-6 flex-shrink-0" />
                  <div className="flex-1">
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                          Tamu & Kamar
                      </label>
                      <button
                        onClick={() => isEditMode && setShowGuestPicker(!showGuestPicker)}
                        disabled={!isEditMode}
                        className={`w-full text-left outline-none text-slate-800 dark:text-white font-semibold text-sm flex items-center justify-between ${
                          isEditMode ? 'cursor-pointer hover:text-blue-600 dark:hover:text-blue-400' : 'cursor-default'
                        }`}
                      >
                        <span className="truncate">
                          {editAdults} Dewasa · {editChildren} Anak · {editRooms} Kamar
                        </span>
                      </button>
                  </div>
               </div>
              
              {/* Guest Picker Dropdown */}
              {showGuestPicker && (
                <div className="absolute top-full left-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 p-5 z-50 w-full min-w-[300px]">
                  {/* Adults */}
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-50 dark:border-slate-700 last:border-0 last:pb-0 last:mb-0">
                    <div>
                        <span className="block text-slate-800 dark:text-white font-bold">Dewasa</span>
                        <span className="text-xs text-slate-400 dark:text-slate-400">Usia 13+</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setEditAdults(Math.max(1, editAdults - 1))}
                        className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center font-bold text-slate-800 dark:text-white">{editAdults}</span>
                      <button
                        onClick={() => setEditAdults(editAdults + 1)}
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
                        onClick={() => setEditChildren(Math.max(0, editChildren - 1))}
                        className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center font-bold text-slate-800 dark:text-white">{editChildren}</span>
                      <button
                        onClick={() => setEditChildren(editChildren + 1)}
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
                        onClick={() => setEditRooms(Math.max(1, editRooms - 1))}
                        className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center font-bold text-slate-800 dark:text-white">{editRooms}</span>
                      <button
                        onClick={() => setEditRooms(editRooms + 1)}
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
            </div>
            
            {/* Update/Edit Button */}
            <div className="p-2 w-full lg:w-auto">
                <button 
                  onClick={handleUpdateSearch}
                  className={`font-bold py-3 px-8 rounded-xl transition-all w-full lg:w-auto shadow-md hover:shadow-lg active:scale-95 ${
                    isEditMode 
                      ? 'bg-green-600 hover:bg-green-700 text-white' 
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {isEditMode 
                    ? 'Simpan'
                    : 'Ubah'
                  }
                </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-12 lg:px-24 py-6 md:py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 gap-4">
          <div>
            <h1 className="text-lg md:text-2xl font-bold text-slate-800 dark:text-white">
              {city}: {results.length} Akomodasi Ditemukan
            </h1>
            {checkIn && checkOut && (
              <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm mt-1">
                {new Date(checkIn).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - {new Date(checkOut).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
              </p>
            )}
          </div>
          
          {/* Sorting Dropdown - Like Explore */}
          <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto">
            <span className="text-gray-700 dark:text-slate-300 font-medium whitespace-nowrap text-sm md:text-base">
              Urutkan
            </span>
            <div className="relative flex-1 md:flex-none">
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full md:w-auto appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#003B5C] dark:text-white py-2 pl-3 md:pl-4 pr-8 md:pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold cursor-pointer text-sm md:text-base"
              >
                <option value="rating_desc">Paling Sesuai</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {!cityData ? (
          <div className="text-center py-20">
            <p className="text-xl text-slate-400 dark:text-slate-500">Kota tidak ditemukan</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-slate-400 dark:text-slate-500">Tidak ada akomodasi ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
            {results.map(hotel => {
              const stats = getHotelStats(hotel);
              return (
              <motion.div 
                layout
                key={hotel.id}
                onClick={() => handleHotelClick(hotel.id)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3 }}
                className="group rounded-xl overflow-hidden shadow-md border border-gray-100 dark:border-slate-800 hover:shadow-xl cursor-pointer bg-white dark:bg-slate-900 flex flex-col h-full"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img 
                    src={hotel.image} 
                    alt={hotel.name} 
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                  />
                  <button 
                    onClick={(e) => toggleFavorite(e, hotel)}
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
                      {hotel.address || hotel.location || hotel.cityName}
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
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
