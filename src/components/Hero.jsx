import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import data from '../json/data.json';

const Hero = () => {
  const navigate = useNavigate();
  
  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [guests, setGuests] = useState(1);
  
  const [recentSearches, setRecentSearches] = useState([]);

  const getImageForTerm = (term) => {
    const lowerTerm = term.toLowerCase();
    // Try to find matching city or hotel
    const city = data.destinations.find(d => d.name.toLowerCase().includes(lowerTerm));
    if (city) return city.image;
    
    for (const d of data.destinations) {
      const hotel = d.hotels.find(h => h.name.toLowerCase().includes(lowerTerm));
      if (hotel) return hotel.image;
    }
    
    return "https://images.unsplash.com/photo-1566073771259-6a8506099945"; // Default fallback
  };

  useEffect(() => {
    const savedSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    // Normalize data: convert strings to objects if necessary
    const normalizedSearches = savedSearches.map(s => {
      if (typeof s === 'string') {
        return {
          term: s,
          dateStart: '',
          dateEnd: '',
          guests: 1,
          image: getImageForTerm(s),
          timestamp: new Date().getTime()
        };
      }
      return s;
    });
    setRecentSearches(normalizedSearches);
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      const newSearch = {
        term: searchTerm,
        dateStart: dateRange.start,
        dateEnd: dateRange.end,
        guests: guests,
        image: getImageForTerm(searchTerm),
        timestamp: new Date().getTime()
      };

      // Filter out duplicates based on term (or move to top if exists)
      const filtered = recentSearches.filter(s => s.term.toLowerCase() !== searchTerm.toLowerCase());
      const updatedSearches = [newSearch, ...filtered].slice(0, 3); // Keep top 3 to fit layout
      
      setRecentSearches(updatedSearches);
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
      
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  const handleRecentClick = (search) => {
    setSearchTerm(search.term);
    if (search.dateStart) setDateRange({ start: search.dateStart, end: search.dateEnd });
    if (search.guests) setGuests(search.guests);
    navigate(`/search?q=${encodeURIComponent(search.term)}`);
  };

  return (
    <div className="relative bg-[#003B5C] dark:bg-slate-900 text-white py-12 md:py-20 px-4 md:px-12 rounded-br-[30px] md:rounded-br-[50px] transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center">
        <div className="md:w-1/2 space-y-6 md:space-y-8">
          <h1 className="text-3xl md:text-6xl font-bold leading-tight">
            Temukan Penginapan Impianmu
          </h1>
          <p className="text-base md:text-lg text-blue-100 dark:text-slate-300">
            Jelajahi keindahan Indonesia dengan kenyamanan terbaik.
          </p>
          
          {/* Expanded Search Form */}
          <form onSubmit={handleSearch} className="bg-white dark:bg-slate-800 p-3 md:p-4 rounded-2xl md:rounded-3xl shadow-2xl max-w-lg text-slate-800 dark:text-white space-y-3 md:space-y-4 transition-colors duration-200">
            {/* Location */}
            <div className="flex items-center border-b border-gray-200 dark:border-slate-700 pb-2">
              <MapPin className="text-gray-400 dark:text-slate-500 mr-3 w-4 h-4 md:w-5 md:h-5" />
              <div className="flex-grow">
                <label className="block text-[10px] md:text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Lokasi</label>
                <input
                  type="text"
                  placeholder="Mau ke mana hari ini?"
                  className="w-full outline-none font-semibold text-sm md:text-base text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 bg-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 md:gap-4">
              {/* Date */}
              <div className="flex-1 flex items-center border-b border-gray-200 dark:border-slate-700 pb-2">
                <Calendar className="text-gray-400 dark:text-slate-500 mr-3 w-4 h-4 md:w-5 md:h-5" />
                <div className="flex-grow">
                  <label className="block text-[10px] md:text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Check-in</label>
                  <input
                    type="date"
                    className="w-full outline-none font-semibold text-gray-800 dark:text-white text-xs md:text-sm bg-transparent dark:[color-scheme:dark]"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                  />
                </div>
              </div>
              
              {/* Guests */}
              <div className="w-1/3 flex items-center border-b border-gray-200 dark:border-slate-700 pb-2">
                <Users className="text-gray-400 dark:text-slate-500 mr-3 w-4 h-4 md:w-5 md:h-5" />
                <div className="flex-grow">
                  <label className="block text-[10px] md:text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Tamu</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full outline-none font-semibold text-sm md:text-base text-gray-800 dark:text-white bg-transparent"
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white py-2.5 md:py-3 rounded-xl font-bold text-base md:text-lg transition-colors shadow-md">
              Cari Sekarang
            </button>
          </form>
          
          {/* Recent Searches Cards */}
          {recentSearches.length > 0 && (
            <div className="mt-6 md:mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <p className="text-xs md:text-sm font-semibold text-blue-200 dark:text-slate-400 mb-2 md:mb-3">Pencarian terbaru Anda</p>
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                {recentSearches.map((search, index) => (
                  <div 
                    key={index}
                    onClick={() => handleRecentClick(search)}
                    className="bg-white dark:bg-slate-800 p-2 pr-4 rounded-xl shadow-lg flex items-center cursor-pointer hover:scale-105 transition-all duration-300 min-w-[200px]"
                  >
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg overflow-hidden flex-shrink-0 mr-3">
                      <img src={search.image} alt={search.term} className="w-full h-full object-cover" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-slate-800 dark:text-white text-xs md:text-sm line-clamp-1">{search.term}</h4>
                      <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400">
                        {search.dateStart && search.dateEnd 
                          ? `${formatDate(search.dateStart)}-${formatDate(search.dateEnd)}` 
                          : 'Kapan saja'} 
                        {search.guests ? `, ${search.guests} orang` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="md:w-1/2 mt-10 md:mt-0 flex justify-center relative w-full">
            <div className="absolute top-10 right-10 bg-amber-500 w-20 h-20 rounded-full blur-3xl opacity-30 animate-pulse"></div>
            <img 
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945" 
                alt="Hero Hotel" 
                className="relative rounded-2xl md:rounded-3xl shadow-2xl w-full max-w-md object-cover h-[300px] md:h-[500px] z-10"
            />
             {/* Floating Badge */}
             <div className="absolute bottom-6 -left-2 md:bottom-10 md:left-10 z-20 bg-white dark:bg-slate-800 p-3 md:p-4 rounded-xl md:rounded-2xl shadow-xl flex items-center gap-2 md:gap-3 animate-bounce max-w-[180px] md:max-w-none">
                <div className="bg-green-100 dark:bg-green-900/30 p-1.5 md:p-2 rounded-full text-green-600 dark:text-green-400">
                    <MapPin size={20} className="md:w-6 md:h-6" />
                </div>
                <div>
                    <p className="text-[10px] md:text-xs text-gray-500 dark:text-slate-400">Lokasi Populer</p>
                    <p className="font-bold text-sm md:text-base text-gray-800 dark:text-white">Bali, Indonesia</p>
                </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
