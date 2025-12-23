import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Star, Trash2, Edit2, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import data from '../../json/data.json';

const MyReviewsPage = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    rating: 5,
    comment: ''
  });

  const loadReviews = useCallback(() => {
    const allReviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
    
    // Ensure all reviews have a unique ID
    let hasChanges = false;
    const fixedReviews = allReviews.map(r => {
      if (!r.id) {
        hasChanges = true;
        // Generate a simple unique ID
        return { ...r, id: Date.now().toString() + Math.random().toString(36).substr(2, 9) };
      }
      return r;
    });

    if (hasChanges) {
      localStorage.setItem('hotelReviews', JSON.stringify(fixedReviews));
    }

    const reviewsToUse = hasChanges ? fixedReviews : allReviews;
    const userReviews = reviewsToUse.filter(r => r.userId === user.email);
    
    // Map reviews to include hotel details if missing
    const enrichedReviews = userReviews.map(review => {
      let enriched = { ...review };
      
      // Always try to find fresh hotel data to ensure images/names are up to date
      let foundHotel = null;
      for (const dest of data.destinations) {
        const h = dest.hotels.find(h => h.id === review.hotelId);
        if (h) {
          foundHotel = h;
          break;
        }
      }

      if (foundHotel) {
         enriched.hotelName = foundHotel.name;
         enriched.hotelImage = foundHotel.image;
         enriched.hotelCity = foundHotel.city; 
      }
      
      // Ensure stable date value
      if (!enriched.date) {
        enriched.date = new Date().toISOString();
      }
      
      return enriched;
    });

    setReviews(enrichedReviews);
  }, [user]);

  useEffect(() => {
    if (user) {
      loadReviews();
    }
  }, [user, loadReviews]);

  const handleDelete = (reviewId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus ulasan ini?')) return;

    const allReviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
    const newReviews = allReviews.filter(r => r.id !== reviewId);
    
    localStorage.setItem('hotelReviews', JSON.stringify(newReviews));
    loadReviews();
  };

  const startEdit = (review) => {
    setEditingId(review.id);
    setEditForm({
      rating: review.rating,
      comment: review.comment
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ rating: 5, comment: '' });
  };

  const saveEdit = (review) => {
    const allReviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
    const updatedReviews = allReviews.map(r => {
      if (r.id === review.id) {
        return {
          ...r,
          rating: editForm.rating,
          comment: editForm.comment,
          editedAt: new Date().toISOString()
        };
      }
      return r;
    });

    localStorage.setItem('hotelReviews', JSON.stringify(updatedReviews));
    setEditingId(null);
    loadReviews();
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (reviews.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-4 md:p-12 text-center transition-colors duration-200"
      >
        <div className="w-16 h-16 md:w-20 md:h-20 bg-purple-50 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <MessageSquare className="w-8 h-8 md:w-10 md:h-10 text-purple-400" />
        </div>
        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2">
          Belum ada ulasan
        </h3>
        <p className="text-sm md:text-base text-gray-500 dark:text-slate-400">
          Bagikan pengalaman menginap Anda untuk membantu traveler lain.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-[#003B5C] dark:text-white">
        Ulasan Saya
      </h2>
      
      <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6"
    >
      <AnimatePresence mode="popLayout">
        {reviews.map((review, idx) => (
          <motion.div 
            key={idx} 
            variants={itemVariants}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col h-full duration-200"
          >
            {/* Hotel Header with Image */}
            <div className="flex p-3 gap-3 items-start border-b border-gray-50 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-700/50">
               <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-slate-600">
                  {review.hotelImage ? (
                    <img src={review.hotelImage} alt={review.hotelName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-slate-500">
                      <MessageSquare size={20} />
                    </div>
                  )}
               </div>
               <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-[#003B5C] dark:text-blue-400 truncate pr-2 text-sm md:text-base">{review.hotelName}</h4>
                    <div className="flex gap-1">
                      {(editingId === review.id) ? (
                        <>
                          <button onClick={() => saveEdit(review)} className="p-1 hover:bg-green-100 dark:hover:bg-green-900/30 rounded text-green-600 dark:text-green-400 transition-colors">
                            <Check size={14} className="md:w-4 md:h-4" />
                          </button>
                          <button onClick={cancelEdit} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-600 dark:text-red-400 transition-colors">
                            <X size={14} className="md:w-4 md:h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(review)} className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded text-blue-600 dark:text-blue-400 transition-colors">
                            <Edit2 size={14} className="md:w-4 md:h-4" />
                          </button>
                          <button onClick={() => handleDelete(review.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-600 dark:text-red-400 transition-colors">
                            <Trash2 size={14} className="md:w-4 md:h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {(editingId === review.id) ? (
                    <div className="flex items-center gap-1 mt-1 mb-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setEditForm(prev => ({ ...prev, rating: star }))}
                          className="focus:outline-none"
                        >
                          <Star 
                            size={14} 
                            className={`${star <= editForm.rating ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-slate-600'}`} 
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 mt-1 mb-1">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          size={12}
                          className={`md:w-3.5 md:h-3.5 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-slate-600'}`} 
                        />
                      ))}
                    </div>
                  )}
                  
                  <p className="text-[10px] md:text-xs text-gray-500 dark:text-slate-400 flex flex-wrap gap-1 items-center">
                    {review.visitDate && (
                      <span>
                        {new Date(review.visitDate).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}
                      </span>
                    )}
                    {review.companion && (
                      <span className="px-1.5 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-[9px] md:text-[10px] font-medium">
                        {review.companion}
                      </span>
                    )}
                  </p>
               </div>
            </div>

              {/* Review Content */}
              <div className="p-3 md:p-4 flex-1 flex flex-col">
                {(editingId === review.id) ? (
                  <textarea
                    value={editForm.comment}
                    onChange={(e) => setEditForm(prev => ({ ...prev, comment: e.target.value }))}
                    className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    rows={4}
                  />
                ) : (
                  <>
                    {review.image && (
                      <div className="mb-3 rounded-lg overflow-hidden h-40 md:h-48 w-full">
                        <img 
                          src={review.image} 
                          alt="Review proof" 
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                        />
                      </div>
                    )}
                    
                    <p className="text-gray-600 dark:text-slate-300 text-xs md:text-sm leading-relaxed flex-1">
                      "{review.comment}"
                    </p>
                  </>
                )}
                
                <div className="mt-3 md:mt-4 pt-3 border-t border-gray-50 dark:border-slate-700 flex justify-between items-center text-[10px] md:text-xs text-gray-400 dark:text-slate-500">
                  <span>
                    Ditulis pada {new Date(review.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {review.editedAt && (
                      <span className="ml-1 italic">
                        (diedit)
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default MyReviewsPage;
