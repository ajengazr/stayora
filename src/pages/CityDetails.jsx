import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import data from '../json/data.json';
import { Star, ArrowLeft, Heart, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CityDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [favorites, setFavorites] = useState([]);
  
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
    else if (avgRating >= 4.0) label = 'Hebat';
    else if (avgRating >= 3.5) label = 'Sangat Baik';
    else if (avgRating >= 3.0) label = 'Baik';
    else label = 'Cukup';

    return {
      rating: avgRating,
      ratingString,
      count: totalCount,
      label
    };
  };

  const destination = useMemo(() => {
    return data.destinations.find(d => d.slug === slug);
  }, [slug]);

  // Load favorites
  useEffect(() => {
    if (user) {
      const allFavorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
      const userFavs = allFavorites.filter(f => f.userId === user.email);
      setFavorites(userFavs.map(f => f.hotelId));
    }
  }, [user]);

  // Toggle favorite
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
        addedAt: new Date().toISOString()
      };
      allFavorites.push(newFavorite);
      localStorage.setItem('userFavorites', JSON.stringify(allFavorites));
      setFavorites([...favorites, hotel.id]);
      addToast('Ditambahkan ke favorit', 'success');
    }
  };

  if (!destination) return <div className="text-center py-20">Kota tidak ditemukan</div>;

  const handleHotelClick = (id) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/hotel/${id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pt-6 pb-12 transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Back Button */}
        <div className="flex items-center mb-6">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors mr-4"
          >
            <ArrowLeft className="w-6 h-6 text-slate-800 dark:text-white" />
          </button>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Jelajahi Kota</h1>
        </div>

        {/* City Image with Overlay */}
        <div className="relative w-full h-[250px] md:h-[400px] rounded-3xl overflow-hidden shadow-lg mb-8 group">
          <img 
            src={destination.image} 
            alt={destination.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
          <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center text-white">
            <h2 className="text-3xl md:text-5xl font-bold mb-2 md:mb-3 drop-shadow-lg text-center tracking-tight">
              {destination.landmark || destination.name}
            </h2>
            <div className="flex items-center gap-2 text-base md:text-xl font-medium drop-shadow-md bg-white/20 backdrop-blur-sm px-3 md:px-4 py-1 md:py-1.5 rounded-full">
               <MapPin className="w-4 h-4 md:w-5 md:h-5" />
               <span>{destination.name}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-12 max-w-4xl">
           <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Tentang {destination.name}</h3>
           <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed text-justify">
             {destination.description}
           </p>
        </div>

        {/* Hotel Recommendations */}
        <div>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Jelajahi Akomodasi</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              Menampilkan {destination.hotels.length} akomodasi di {destination.name}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {destination.hotels.map(hotel => {
                const stats = getHotelStats(hotel);
                return (
                <motion.div 
                  key={hotel.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  whileHover={{ scale: 1.02, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.4 }}
                  onClick={() => handleHotelClick(hotel.id)}
                  className="group rounded-xl overflow-hidden shadow-md border border-gray-100 dark:border-slate-700 hover:shadow-xl cursor-pointer bg-white dark:bg-slate-800 flex flex-col h-full"
                >
                  {/* Image Section */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img 
                      src={hotel.image} 
                      alt={hotel.name} 
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                    />
                    <button 
                      onClick={(e) => toggleFavorite(e, hotel)}
                      className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-slate-800/90 rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-700 transition-colors"
                    >
                      <Heart className={`w-5 h-5 transition-colors ${
                        favorites.includes(hotel.id)
                          ? 'text-red-500 fill-current'
                          : 'text-gray-600 dark:text-slate-300 hover:text-red-500 hover:fill-red-500'
                      }`} />
                    </button>
                  </div>

                  {/* Content Section */}
                  <div className="p-5 flex flex-col flex-1">
                     <h3 className="text-xl font-bold mb-2 text-[#003B5C] dark:text-blue-400 line-clamp-1">
                        {hotel.name}
                     </h3>
                     
                     <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                           <Star key={i} className={`w-4 h-4 ${i < hotel.rating ? 'fill-orange-400 text-orange-400' : 'fill-gray-200 dark:fill-slate-600 text-gray-200 dark:text-slate-600'}`} />
                        ))}
                     </div>
                     
                     {/* Rating Box & Reviews */}
                     <div className="flex items-center gap-3 mb-3">
                       {stats.count > 0 ? (
                         <>
                           <div className="bg-[#003B5C] dark:bg-blue-600 text-white px-2.5 py-1.5 rounded-lg text-sm font-bold shadow-sm">
                              {stats.ratingString}
                           </div>
                           <div className="flex flex-col">
                              <span className="font-bold text-[#003B5C] dark:text-blue-400 text-sm leading-tight">{stats.label}</span>
                              <span className="text-gray-500 dark:text-slate-400 text-xs">{stats.count.toLocaleString('id-ID')} ulasan</span>
                           </div>
                         </>
                       ) : (
                         <span className="text-gray-500 dark:text-slate-400 text-sm italic">{stats.label}</span>
                       )}
                     </div>
                     
                     <div className="text-sm text-gray-500 dark:text-slate-400 mb-3 line-clamp-1">
                        <MapPin className="w-3 h-3 inline mr-1" />
                        {hotel.address || hotel.location}
                     </div>
                     
                     <div className="mt-auto pt-4 border-t border-gray-100 dark:border-slate-700">
                        <div className="text-red-500 dark:text-red-400 font-bold text-xl mb-1">
                          IDR {hotel.price.toLocaleString('id-ID')}
                        </div>
                        <div className="text-gray-400 dark:text-slate-500 text-xs">
                          Sudah termasuk pajak
                        </div>
                     </div>
                  </div>
                </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CityDetails;
