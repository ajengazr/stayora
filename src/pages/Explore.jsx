import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { MapPin, Star, Filter, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import data from '../json/data.json';

const Explore = () => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSort, setSelectedSort] = useState('rating_desc');
  const [selectedCity, setSelectedCity] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [localReviews, setLocalReviews] = useState([]);

  const cities = ['Semua', 'Medan', 'Bali', 'Bandung', 'Papua', 'Yogyakarta', 'Jakarta', 'Surabaya', 'Aceh'];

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

  // Mengambil semua hotel dari semua destinasi
  const allHotels = data.destinations.flatMap(dest => 
    dest.hotels.map(hotel => ({
      ...hotel,
      city: dest.name,
      citySlug: dest.slug
    }))
  );

  // Filter hotel berdasarkan pencarian dan kota
  const filteredHotels = allHotels.filter(hotel => {
    const matchesSearch = hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          hotel.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCity = selectedCity === 'Semua' || hotel.city === selectedCity;
    return matchesSearch && matchesCity;
  });

  // Sort hotel
  const sortedHotels = [...filteredHotels].sort((a, b) => {
    switch (selectedSort) {
      case 'price_low':
        return a.price - b.price;
      case 'price_high':
        return b.price - a.price;
      case 'rating_desc':
        return b.rating - a.rating;
      case 'rating_asc':
        return a.rating - b.rating;
      default:
        return a.name.localeCompare(b.name);
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedHotels.length / itemsPerPage);
  const currentHotels = sortedHotels.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pt-24 pb-12 bg-white dark:bg-slate-900 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 md:px-8 lg:px-20 xl:px-32">
        
        {/* Back Button */}
        <button 
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 transition-colors font-medium text-gray-600 dark:text-slate-300 hover:text-[#003B5C] dark:hover:text-white"
        >
          <ChevronLeft className="w-5 h-5" />
          Kembali ke Beranda
        </button>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          {cities.map(city => (
            <button 
              key={city}
              onClick={() => { setSelectedCity(city); setCurrentPage(1); }}
              className={`px-6 py-2 rounded-full border transition-all font-medium ${
                selectedCity === city 
                  ? 'bg-[#003B5C] text-white border-[#003B5C]' 
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-[#003B5C] dark:hover:border-blue-400 hover:text-[#003B5C] dark:hover:text-blue-400'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Sort Bar */}
        <div className="flex justify-end mb-6 items-center">
          <span className="text-gray-600 dark:text-slate-400 mr-2 text-sm">Urutkan:</span>
          <select
            className="p-2 rounded-lg border-none bg-transparent font-bold text-[#003B5C] dark:text-sky-400 focus:ring-0 cursor-pointer text-sm"
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
          >
            <option className="text-gray-900" value="rating_desc">Rating Tertinggi</option>
            <option className="text-gray-900" value="name">Nama Hotel (A-Z)</option>
            <option className="text-gray-900" value="price_low">Harga Terendah</option>
            <option className="text-gray-900" value="price_high">Harga Tertinggi</option>
            <option className="text-gray-900" value="rating_asc">Rating Terendah</option>
          </select>
        </div>

        {/* Hotel Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {currentHotels.map((hotel) => {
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
                  onClick={() => navigate(`/hotel/${hotel.id}`)}
                  className={`group rounded-xl overflow-hidden shadow-md border border-gray-100 dark:border-slate-700 hover:shadow-xl cursor-pointer bg-white dark:bg-slate-800 flex flex-col h-full`}
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img 
                      src={hotel.image} 
                      alt={hotel.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />
                    <button className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-slate-800/90 rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-700 transition-colors">
                       <Heart className="w-5 h-5 text-gray-600 dark:text-slate-300 hover:text-red-500 hover:fill-red-500 transition-colors" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-xl font-bold mb-2 text-[#003B5C] dark:text-white line-clamp-1">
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
                          <div className="bg-[#003B5C] dark:bg-sky-600 text-white px-2.5 py-1.5 rounded-lg text-sm font-bold shadow-sm">
                             {stats.ratingString}
                          </div>
                          <div className="flex flex-col">
                             <span className="font-bold text-[#003B5C] dark:text-sky-400 text-sm leading-tight">{stats.label}</span>
                             <span className="text-gray-500 dark:text-slate-400 text-xs">{stats.count.toLocaleString('id-ID')} ulasan</span>
                          </div>
                        </>
                      ) : (
                        <span className="text-gray-500 dark:text-slate-400 text-sm italic">{stats.label}</span>
                      )}
                    </div>

                    <div className="text-sm text-gray-500 dark:text-slate-400 mb-3 line-clamp-1">
                      <MapPin className="w-3 h-3 inline mr-1" />
                      {hotel.address || hotel.location || hotel.city}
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

        {/* Pagination */}
        {sortedHotels.length > 0 && (
          <div className="flex justify-center items-center gap-2 mt-12 flex-wrap">
            <button 
              onClick={() => handlePageChange(currentPage - 1)} 
              disabled={currentPage === 1}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#1e293b] dark:bg-slate-700 text-white disabled:opacity-50 hover:bg-[#0f172a] dark:hover:bg-slate-600 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold transition-colors ${
                    currentPage === page 
                      ? 'bg-[#0d9488] text-white' 
                      : 'bg-[#1e293b] dark:bg-slate-700 text-white hover:bg-[#0f172a] dark:hover:bg-slate-600'
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button 
              onClick={() => handlePageChange(currentPage + 1)} 
              disabled={currentPage === totalPages}
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#1e293b] dark:bg-slate-700 text-white disabled:opacity-50 hover:bg-[#0f172a] dark:hover:bg-slate-600 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}

        {/* Empty State */}
        {currentHotels.length === 0 && (
          <div className="text-center py-20">
            <p className="text-xl text-gray-600 dark:text-slate-300">
              Tidak ada hotel yang ditemukan untuk kriteria pencarian ini.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;