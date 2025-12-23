import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Star, ArrowLeft, Calendar, Upload, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import data from '../json/data.json';
import { useToast } from '../context/ToastContext';

const ReviewForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [rating, setRating] = useState(0);
  const [visitDate, setVisitDate] = useState('');
  const [companion, setCompanion] = useState('');
  const [comment, setComment] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Find hotel name
  const hotel = useMemo(() => {
    for (const dest of data.destinations) {
      const found = dest.hotels.find(h => h.id === parseInt(id));
      if (found) return found;
    }
    return null;
  }, [id]);

  // Companions options
  const companions = [
    { id: 'Bisnis', label: 'Bisnis' },
    { id: 'Pasangan', label: 'Pasangan' },
    { id: 'Keluarga', label: 'Keluarga' },
    { id: 'Teman', label: 'Teman' },
    { id: 'Sendirian', label: 'Sendirian' }
  ];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        addToast('Ukuran gambar maksimal 2MB', 'error');
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation: Check if all fields are filled
    if (rating === 0 || !visitDate || !companion || !comment.trim()) {
      addToast('Lengkapi semua data.', 'error');
      return;
    }

    // Validation: Check minimum comment length
    if (comment.trim().length < 20) {
      addToast(`Ulasan minimal 20 karakter. Saat ini: ${comment.trim().length} karakter.`, 'error');
      return;
    }

    try {
        const submitReview = (base64Image = null) => {
          // Create review object
          const newReview = {
              userName: user.name,
              rating: rating,
              visitDate: visitDate, // Date selected by user (when they visited)
              companion: companion,
              comment: comment.trim(),
              userId: user.email,
              hotelId: parseInt(id),
              image: base64Image
          };

          // Get existing reviews from localStorage
          const existingReviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
          
          // Add new review
          existingReviews.push(newReview);
          
          // Save to localStorage
          localStorage.setItem('hotelReviews', JSON.stringify(existingReviews));

          addToast('Ulasan berhasil dikirim! Terima kasih atas ulasan Anda.', 'success');
          navigate(`/hotel/${id}`, { replace: true });
        };

        if (image) {
           const reader = new FileReader();
           reader.onloadend = () => {
             submitReview(reader.result);
           };
           reader.readAsDataURL(image);
        } else {
           submitReview(null);
        }
    } catch (error) {
        console.error("Error saving review:", error);
        addToast('Terjadi kesalahan saat menyimpan ulasan.', 'error');
    }
  };

  // Redirect if not logged in
  useEffect(() => {
      if (!user) {
          // Ideally show a modal or redirect to login, handled in render for now
      }
  }, [user, navigate]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-bold text-[#003B5C] mb-3">Akses Dibatasi</h2>
          <p className="mb-5 text-sm text-gray-600">Silakan login terlebih dahulu untuk membagikan pengalaman Anda.</p>
          <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')} 
              className="bg-[#003B5C] text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-[#002a42] transition-colors shadow-lg"
          >
            Masuk Sekarang
          </motion.button>
          <div className="mt-3">
             <button 
                onClick={() => navigate(-1)}
                className="text-sm text-gray-500 hover:text-[#003B5C] font-medium"
            >
                Kembali
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-slate-50 dark:bg-slate-900 py-4 px-3 md:px-4 transition-colors duration-200"
    >
      <div className="max-w-lg mx-auto">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center text-xs text-slate-500 dark:text-slate-400 hover:text-[#003B5C] dark:hover:text-blue-400 mb-3 font-medium transition-colors"
        >
          <ArrowLeft size={14} className="mr-1" />
          Kembali ke Hotel
        </button>

        <div 
          className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden border border-slate-100 dark:border-slate-700"
        >
            {/* Header */}
            <div className="bg-[#003B5C] dark:bg-slate-700 p-3 md:p-4 text-white">
                <h1 className="text-lg md:text-xl font-bold leading-tight">
                    Beri tahu kami tentang kunjungan Anda di {hotel ? hotel.name : 'Hotel'}
                </h1>
                <p className="text-blue-100 dark:text-slate-300 mt-1 text-xs">Pendapat Anda sangat berharga bagi kami.</p>
            </div>

            <form onSubmit={handleSubmit} className="p-3 md:p-4 space-y-4">
                
                {/* Rating Section */}
                <div>
                    <label className="block text-xs font-bold text-[#003B5C] dark:text-blue-400 mb-1.5">
                        Penilaian
                    </label>
                    <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className={`focus:outline-none transition-transform hover:scale-110 active:scale-95`}
                            >
                                <Star 
                                    size={24} 
                                    className={`${star <= rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 dark:fill-slate-600 text-slate-300 dark:text-slate-600'}`}
                                />
                            </button>
                            ))}
                        </div>
                        <AnimatePresence mode="wait">
                          {rating > 0 && (
                              <p 
                                key={rating}
                                className="text-amber-500 font-medium mt-1 text-[10px]"
                              >
                                  {rating === 5 ? 'Luar Biasa!' : 
                                  rating === 4 ? 'Sangat Bagus' : 
                                  rating === 3 ? 'Biasa Saja' : 
                                  rating === 2 ? 'Buruk' : 'Sangat Buruk'}
                              </p>
                          )}
                        </AnimatePresence>
                </div>

                {/* Visit Date */}
                <div>
                    <label className="block text-xs font-bold text-[#003B5C] dark:text-blue-400 mb-1.5">
                        Kapan Anda pergi?
                    </label>
                    <div className="relative">
                        <input
                            type="date"
                            value={visitDate}
                            onChange={(e) => setVisitDate(e.target.value)}
                            className="w-full px-2.5 py-1.5 pl-8 rounded-md border border-slate-300 dark:border-slate-600 focus:border-[#003B5C] dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all text-xs text-gray-700 dark:text-white bg-slate-50 dark:bg-slate-700 hover:bg-white dark:hover:bg-slate-600 cursor-pointer dark:[color-scheme:dark]"
                        />
                        <Calendar className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-400 pointer-events-none" size={14} />
                    </div>
                </div>

                {/* Companion */}
                <div>
                    <label className="block text-xs font-bold text-[#003B5C] dark:text-blue-400 mb-1.5">
                        Pergi bersama siapa?
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                        {companions.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setCompanion(item.id)}
                                className={`px-3 py-1 rounded-full border text-[10px] font-semibold transition-all hover:scale-105 active:scale-95 ${
                                    companion === item.id
                                    ? 'bg-[#003B5C] dark:bg-blue-600 text-white border-[#003B5C] dark:border-blue-600 shadow-sm'
                                    : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-[#003B5C] dark:hover:border-blue-400 hover:text-[#003B5C] dark:hover:text-blue-400'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Comment */}
                <div>
                    <label className="block text-xs font-bold text-[#003B5C] dark:text-blue-400 mb-1.5">
                        Ceritakan pengalaman Anda
                    </label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                        placeholder="Bagikan detail pengalaman Anda menginap di sini..."
                        className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 focus:border-[#003B5C] dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-100 dark:focus:ring-blue-900 outline-none transition-all resize-none text-xs bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-400"
                    />
                    <div className="text-right mt-0.5">
                         <span className={`text-[10px] ${comment.length < 20 ? 'text-red-500' : 'text-gray-400 dark:text-slate-400'}`}>
                            {comment.length} karakter
                         </span>
                    </div>
                </div>

                {/* Image Upload */}
                <div>
                    <label className="block text-xs font-bold text-[#003B5C] dark:text-blue-400 mb-1.5">
                        Tambahkan Foto (Opsional)
                    </label>
                    
                    {!imagePreview ? (
                        <div 
                            onClick={() => document.getElementById('image-upload').click()}
                            className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-4 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-blue-400 dark:hover:border-blue-400 transition-colors"
                        >
                            <input 
                                type="file" 
                                id="image-upload" 
                                accept="image/*" 
                                onChange={handleImageChange}
                                className="hidden"
                            />
                            <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                                <Upload size={20} className="mb-1" />
                                <span className="text-[10px]">Klik untuk upload foto</span>
                            </div>
                        </div>
                    ) : (
                        <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 inline-block">
                            <img src={imagePreview} alt="Preview" className="h-20 w-auto object-cover" />
                            <button 
                                type="button"
                                onClick={removeImage}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 shadow-sm hover:bg-red-600 transition-colors"
                            >
                                <X size={12} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Buttons */}
                <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
                    <button
                        type="button"
                        onClick={() => navigate(`/hotel/${id}`)}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-slate-300 font-bold text-xs hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        className="flex-1 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md hover:shadow-blue-200 dark:hover:shadow-blue-900 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        Kirim Ulasan
                    </button>
                </div>

            </form>
        </div>
      </div>
    </div>
  );
};

export default ReviewForm;
