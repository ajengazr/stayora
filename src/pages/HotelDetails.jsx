import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import data from '../json/data.json';
import { ArrowLeft, Star, MapPin, Wifi, Coffee, Car, Users, Cigarette, Bus, Dumbbell, Wine, BedDouble, ChevronDown, MessageCircle, Waves, UtensilsCrossed, Plane, Mountain, Heart, HeartOff, FerrisWheel, Utensils, Train } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const HotelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [localReviews, setLocalReviews] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);

  const hotel = useMemo(() => {
    for (const dest of data.destinations) {
      const found = dest.hotels.find(h => h.id === parseInt(id));
      if (found) return { ...found, cityName: dest.name, citySlug: dest.slug };
    }
    return null;
  }, [id]);

  // Load reviews from localStorage
  useEffect(() => {
    try {
      const storedReviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
      const hotelReviews = storedReviews.filter(r => r.hotelId === parseInt(id));
      setLocalReviews(hotelReviews);
    } catch (error) {
      console.error("Error loading reviews:", error);
      setLocalReviews([]);
    }

    // Check if hotel is in user's favorites
    if (user) {
      try {
        const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
        const isFav = allFavorites.some(f => f.userId === user.email && f.hotelId === parseInt(id));
        setIsFavorite(isFav);
      } catch (error) {
        console.error("Error loading favorites:", error);
      }
    }
  }, [id, user]);

  // Combine JSON reviews with localStorage reviews
  const allReviews = useMemo(() => {
    const jsonReviews = hotel?.reviews || [];
    return [...jsonReviews, ...localReviews];
  }, [hotel, localReviews]);

  // Helper function to get text (simplified)
  const getText = (obj, field) => {
    if (!obj) return '';
    return obj[field];
  };

  // Toggle favorite
  const toggleFavorite = () => {
    if (!user) {
      addToast('Silakan login terlebih dahulu', 'error');
      navigate('/login');
      return;
    }

    const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
    
    if (isFavorite) {
      // Remove from favorites
      const updated = allFavorites.filter(f => !(f.userId === user.email && f.hotelId === parseInt(id)));
      localStorage.setItem('userFavorites', JSON.stringify(updated));
      setIsFavorite(false);
      addToast('Berhasil dihapus dari favorit', 'success');
    } else {
      // Add to favorites
      const newFavorite = {
        userId: user.email,
        hotelId: parseInt(id),
        hotelName: hotel.name,
        hotelImage: hotel.image,
        hotelPrice: hotel.price,
        hotelRating: hotel.rating,
        addedAt: new Date().toISOString()
      };
      allFavorites.push(newFavorite);
      localStorage.setItem('userFavorites', JSON.stringify(allFavorites));
      setIsFavorite(true);
      addToast('Berhasil ditambahkan ke favorit', 'success');
    }
  };

  // Handle booking
  const handleBooking = (room) => {
    if (!user) {
      addToast('Silakan login terlebih dahulu', 'error');
      navigate('/login');
      return;
    }

    // Navigate to Booking Page with state
    navigate('/booking', {
      state: {
        hotel: hotel,
        room: room,
        checkIn: new Date().toISOString().split('T')[0],
        checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        guests: 2
      }
    });
  };

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const getFacilityIcon = (iconName) => {
    const icons = {
      pool: <Waves className="w-6 h-6 text-blue-500" />,
      wifi: <Wifi className="w-6 h-6 text-blue-500" />,
      family: <Users className="w-6 h-6 text-blue-500" />,
      parking: <Car className="w-6 h-6 text-blue-500" />,
      nosmoking: <Cigarette className="w-6 h-6 text-red-500" />,
      shuttle: <Bus className="w-6 h-6 text-blue-500" />,
      gym: <Dumbbell className="w-6 h-6 text-blue-500" />,
      bar: <Wine className="w-6 h-6 text-purple-500" />,
      coffee: <Coffee className="w-6 h-6 text-amber-500" />,
      breakfast: <BedDouble className="w-6 h-6 text-orange-500" />
    };
    return icons[iconName] || <Star className="w-6 h-6 text-gray-500" />;
  };

  if (!hotel) return <div className="text-center py-20">Hotel tidak ditemukan</div>;

  return (
    <div 
      className="min-h-screen bg-white dark:bg-slate-900 pt-4 md:pt-6 pb-8 md:pb-12"
    >
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Header with Back Button and Favorite */}
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center">
            <button 
              onClick={() => navigate(-1)} 
              className="p-1.5 md:p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors mr-2 md:mr-4"
            >
              <ArrowLeft className="w-5 h-5 md:w-6 md:h-6 text-[#003B5C] dark:text-sky-400" />
            </button>
            <h1 className="text-lg md:text-2xl font-bold text-[#003B5C] dark:text-sky-400">Detail Hotel</h1>
          </div>
          
          {/* Favorite Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleFavorite}
            className={`flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full font-semibold transition-all text-sm md:text-base ${
              isFavorite 
                ? 'bg-red-500 text-white hover:bg-red-600' 
                : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
            }`}
          >
            {isFavorite ? (
              <>
                <Heart className="w-4 h-4 md:w-5 md:h-5 fill-current" />
                <span className="hidden sm:inline">Hapus Favorit</span>
              </>
            ) : (
              <>
                <Heart className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden sm:inline">Tambah Favorit</span>
              </>
            )}
          </motion.button>
        </div>

        {/* Single Hotel Image - like CityDetails */}
        <div className="relative w-full h-[250px] md:h-[400px] rounded-2xl md:rounded-3xl overflow-hidden shadow-lg mb-6 md:mb-8 group">
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8 }}
            src={hotel.image} 
            alt={hotel.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col items-center justify-center text-white p-4">
            <motion.h2 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-2xl md:text-5xl font-bold mb-2 md:mb-3 drop-shadow-lg text-center tracking-tight"
            >
              {hotel.name}
            </motion.h2>
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-2 text-sm md:text-lg font-medium drop-shadow-md bg-white/20 backdrop-blur-sm px-3 md:px-4 py-1 md:py-1.5 rounded-full"
            >
              <MapPin className="w-4 h-4 md:w-5 md:h-5" />
              <span className="truncate max-w-[200px] md:max-w-none">{hotel.address || `${hotel.cityName}, Indonesia`}</span>
            </motion.div>
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-2 mt-3 bg-yellow-500 px-2 md:px-3 py-1 md:py-1.5 rounded-full"
            >
              <Star className="w-4 h-4 md:w-5 md:h-5 fill-current" />
              <span className="font-bold text-sm md:text-base">{hotel.rating}</span>
            </motion.div>
          </div>
        </div>

        {/* Hotel Description */}
        <div className="mb-12 pb-8 border-b border-gray-200 dark:border-slate-700">
          <h3 className="text-2xl font-bold text-[#003B5C] dark:text-white mb-4">
            Tentang Akomodasi
          </h3>
          <p className="text-base text-gray-700 dark:text-slate-300 leading-relaxed text-justify">
            {getText(hotel, 'longDescription') || hotel.description || 'Deskripsi hotel tidak tersedia.'}
          </p>
        </div>

        {/* Reviews Section */}
        <div className="mb-12 pb-8 border-b border-gray-200 dark:border-slate-700">
          <h3 className="text-2xl font-bold text-[#003B5C] dark:text-white mb-6">
            Ulasan Tamu
          </h3>
          
          {/* Add Review Button - Always shown */}
          <div className="mb-6 text-center">
            <Link
              to={`/hotel/${hotel.id}/review`}
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-full transition-colors shadow-lg"
            >
              Tulis Ulasan
            </Link>
          </div>

          {/* Reviews List or Empty State */}
          {allReviews && allReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allReviews.map((review, idx) => (
                <div 
                  key={`${review.userName}-${idx}`}
                  className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-gray-200 dark:border-slate-700 shadow-sm transition-colors duration-200"
                >
                  {/* Header: Avatar, Name, Rating */}
                  <div className="flex items-start gap-3 mb-3">
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-base flex-shrink-0">
                      {review.userName.charAt(0).toUpperCase()}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h5 className="font-bold text-gray-900 dark:text-white text-sm truncate">{review.userName}</h5>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {review.visitDate ? new Date(review.visitDate).toLocaleDateString('id-ID', { 
                          day: 'numeric', 
                          month: 'long', 
                          year: 'numeric' 
                        }) : review.date}
                      </p>
                      {/* Rating */}
                      <div className="flex items-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            size={14} 
                            className={`${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-slate-600'}`} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Review Title (if exists) */}
                  {review.title && (
                    <h6 className="font-bold text-gray-900 dark:text-white text-sm mb-2">{review.title}</h6>
                  )}
                  
                  {/* Review Comment */}
                  <p className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed mb-3 line-clamp-3">{review.comment}</p>
                  
                  {/* Review Image (if exists) */}
                  {review.image && (
                    <div className="mt-2">
                      <img 
                        src={review.image} 
                        alt="Review" 
                        className="rounded-lg w-full h-40 object-cover border border-gray-200 dark:border-slate-600" 
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-8 text-center border border-gray-200 dark:border-slate-700">
              <p className="text-gray-600 dark:text-slate-400">
                Belum ada ulasan, jadilah yang pertama.
              </p>
            </div>
          )}
        </div>

        {/* Popular Facilities */}
        {hotel.popularFacilities && hotel.popularFacilities.length > 0 && (
          <div className="mb-12 pb-8 border-b border-gray-200 dark:border-slate-700">
            <h3 className="text-2xl font-bold text-[#003B5C] dark:text-white mb-6">
              Fasilitas Populer
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {hotel.popularFacilities.map((fac, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center gap-3 text-gray-700 dark:text-slate-300 bg-gray-50 dark:bg-slate-800 p-4 rounded-lg border border-gray-200 dark:border-slate-700 hover:shadow-sm transition-all"
                >
                  {getFacilityIcon(fac.icon)}
                  <span className="text-xs text-gray-600 dark:text-slate-300 line-clamp-2">{getText(fac, 'name')}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Room Types Section with Price */}
        {hotel.roomTypes && hotel.roomTypes.length > 0 && (
          <div className="mb-12 pb-8 border-b border-gray-200 dark:border-slate-700">
            <h3 className="text-2xl font-bold text-[#003B5C] dark:text-white mb-6">
              Tipe Kamar
            </h3>
            <div className="space-y-4">
              {hotel.roomTypes.map((room, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-5 hover:shadow-md transition-all"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-4">
                    {/* Room Info */}
                    <div className="lg:col-span-5 pb-4 lg:pb-0 border-b lg:border-b-0 border-gray-100 dark:border-slate-700">
                      <h4 className="font-bold text-blue-600 dark:text-blue-400 text-base md:text-lg mb-2 underline decoration-blue-600 cursor-pointer hover:text-blue-800 dark:hover:text-blue-300">
                        {getText(room, 'type')}
                      </h4>
                      <div className="space-y-2 text-gray-600 dark:text-gray-300 text-sm">
                        <div className="flex items-center gap-2">
                          <BedDouble className="w-4 h-4" />
                          <span className="font-semibold">{room.bed}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          {room.size && (
                            <div className="flex items-center gap-1">
                              <span>📏 {room.size}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                             <div className="i-ac">❄️</div>
                             <span>AC</span>
                          </div>
                          <div className="flex items-center gap-1">
                             <Wifi size={12} />
                             <span>WiFi Gratis</span>
                          </div>
                        </div>
                        
                        {/* Facilities List */}
                        {room.facilities && (
                          <div className="mt-2">
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                              {room.facilities.slice(0, 6).map((fac, i) => (
                                <div key={i} className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                  <div className="w-1 h-1 bg-gray-400 dark:bg-gray-500 rounded-full"></div>
                                  <span>{fac}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Guests - Skipped as requested or just text */}
                    <div className="lg:col-span-2 flex items-center lg:items-start justify-start lg:justify-center border-b lg:border-b-0 lg:border-l lg:border-r border-gray-100 dark:border-slate-700 py-2 lg:py-0 px-0 lg:px-2 gap-2 lg:gap-0">
                       <span className="lg:hidden text-sm text-gray-500 dark:text-gray-400">Kapasitas:</span>
                       <div className="flex flex-col items-center">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{room.guests || '2 dewasa'}</span>
                       </div>
                    </div>

                    {/* Price */}
                    <div className="lg:col-span-2 flex flex-row lg:flex-col justify-between lg:justify-start items-center lg:items-start border-b lg:border-b-0 border-gray-100 dark:border-slate-700 py-2 lg:py-0 px-0 lg:px-2">
                       <div className="lg:w-full">
                          <p className="text-lg font-bold text-gray-900 dark:text-white">Rp {room.price.toLocaleString()}</p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400">Termasuk pajak & biaya</p>
                       </div>
                    </div>

                    {/* Policy & Button */}
                    <div className="lg:col-span-3 flex flex-col justify-between lg:border-l border-gray-100 dark:border-slate-700 pt-2 lg:pt-0 pl-0 lg:pl-4">
                       <div className="mb-3 lg:mb-2">
                          <div className="flex items-start gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                             <div className="w-4 h-4 min-w-[16px] rounded-full border border-gray-400 dark:border-gray-500 flex items-center justify-center text-[10px]">%</div>
                             <span className="leading-tight">{room.refundPolicy || 'Kebijakan Pembatalan Berlaku'}</span>
                          </div>
                          <ul className="text-xs text-gray-600 dark:text-gray-400 ml-6 list-disc">
                             <li>Bayar di muka</li>
                             <li>Tidak bisa dijadwal ulang</li>
                          </ul>
                       </div>
                       <motion.button 
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleBooking(room)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg transition-colors w-full text-sm"
                       >
                          Pesan Sekarang
                       </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* FAQ dari Traveler */}
        {hotel.faqs && hotel.faqs.length > 0 && (
          <div className="mb-12 pb-8 border-b border-gray-200 dark:border-slate-700">
            <h3 className="text-2xl font-bold text-[#003B5C] dark:text-white mb-6">
              Pertanyaan yang Sering Diajukan
            </h3>
            <div className="space-y-3">
              {hotel.faqs.map((faq, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-800"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full bg-white dark:bg-slate-800 p-4 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      <span className="text-gray-800 dark:text-white font-medium">{getText(faq, 'question')}</span>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-gray-400 dark:text-gray-500 flex-shrink-0 transition-transform ${
                      openFaqIndex === idx ? 'rotate-180' : ''
                    }`} />
                  </button>
                  <AnimatePresence>
                    {openFaqIndex === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="bg-blue-50 dark:bg-slate-900 border-t border-blue-100 dark:border-slate-700 overflow-hidden"
                      >
                        <div className="p-4">
                          <p className="text-gray-700 dark:text-slate-300 leading-relaxed">{getText(faq, 'answer')}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Nearby Places with Categories - 3 Column Layout */}
        {hotel.nearbyPlaces && (
          <div className="mb-12">
            <h3 className="text-2xl font-bold text-[#003B5C] dark:text-white mb-2">
              Di Sekitar Hotel
            </h3>
            <p className="text-blue-600 dark:text-blue-400 text-sm mb-2">
              Tamu suka berjalan-jalan di area ini!
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Column 1: Attractions */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
              >
                {hotel.nearbyPlaces.attractions && hotel.nearbyPlaces.attractions.length > 0 && (
                  <div className="mb-8">
                    <h4 className="font-bold text-[#003B5C] dark:text-white text-base mb-4 flex items-center gap-2">
                      <FerrisWheel className="w-5 h-5 text-blue-500" />
                      Atraksi
                    </h4>
                    <div className="space-y-3">
                      {hotel.nearbyPlaces.attractions.map((place, idx) => (
                        <div key={idx} className="flex items-start justify-between">
                          <span className="text-gray-700 dark:text-slate-300 text-sm">{place.name}</span>
                          <span className="text-gray-600 dark:text-slate-400 text-sm ml-4 whitespace-nowrap">{place.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
          
              {/* Column 2: Restaurants & Nature */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                {hotel.nearbyPlaces.restaurants && hotel.nearbyPlaces.restaurants.length > 0 && (
                  <div className="mb-8">
                    <h4 className="font-bold text-[#003B5C] dark:text-white text-base mb-4 flex items-center gap-2">
                      <Utensils className="w-5 h-5 text-orange-500" />
                      Restoran
                    </h4>
                    <div className="space-y-3">
                      {hotel.nearbyPlaces.restaurants.map((place, idx) => (
                        <div key={idx} className="flex items-start justify-between">
                          <span className="text-gray-700 dark:text-slate-300 text-sm">{place.name}</span>
                          <span className="text-gray-600 dark:text-slate-400 text-sm ml-4 whitespace-nowrap">{place.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {hotel.nearbyPlaces.nature && hotel.nearbyPlaces.nature.length > 0 && (
                  <div className="mb-8">
                    <h4 className="font-bold text-[#003B5C] dark:text-white text-base mb-4 flex items-center gap-2">
                      <Mountain className="w-5 h-5 text-green-500" />
                      Keindahan alam
                    </h4>
                    <div className="space-y-3">
                      {hotel.nearbyPlaces.nature.map((place, idx) => (
                        <div key={idx} className="flex items-start justify-between">
                          <span className="text-gray-700 dark:text-slate-300 text-sm">{place.name}</span>
                          <span className="text-gray-600 dark:text-slate-400 text-sm ml-4 whitespace-nowrap">{place.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
          
              {/* Column 3: Transportation & Airports */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                {hotel.nearbyPlaces.transportation && hotel.nearbyPlaces.transportation.length > 0 && (
                  <div className="mb-8">
                    <h4 className="font-bold text-[#003B5C] dark:text-white text-base mb-4 flex items-center gap-2">
                      <Train className="w-5 h-5 text-indigo-500" />
                      Transportasi Umum
                    </h4>
                    <div className="space-y-3">
                      {hotel.nearbyPlaces.transportation.map((place, idx) => (
                        <div key={idx} className="flex items-start justify-between">
                          <span className="text-gray-700 dark:text-slate-300 text-sm">{place.name}</span>
                          <span className="text-gray-600 dark:text-slate-400 text-sm ml-4 whitespace-nowrap">{place.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
          
                {/* Airports in Column 3 */}
                {hotel.nearbyPlaces.airports && hotel.nearbyPlaces.airports.length > 0 && (
                  <div className="mb-8">
                    <h4 className="font-bold text-[#003B5C] dark:text-white text-base mb-4 flex items-center gap-2">
                      <Plane className="w-5 h-5 text-sky-500" />
                      Bandara
                    </h4>
                    <div className="space-y-3">
                      {hotel.nearbyPlaces.airports.map((place, idx) => (
                        <div key={idx} className="flex items-start justify-between">
                          <span className="text-gray-700 dark:text-slate-300 text-sm">{place.name}</span>
                          <span className="text-gray-600 dark:text-slate-400 text-sm ml-4 whitespace-nowrap">{place.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default HotelDetails;