import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, ArrowUp } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const Footer = () => {
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAccommodationClick = (e) => {
    e.preventDefault();
    if (user) {
      navigate('/destinations');
      window.scrollTo(0, 0);
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <footer className="pt-12 pb-8 relative bg-[#003B5C] text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          
          {/* 1. Brand & Desc */}
          <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Stayora</h2>
            <p className="text-sm leading-relaxed text-gray-200">
              Platform pemesanan hotel terpercaya untuk liburan impian Anda. Temukan kenyamanan di setiap destinasi.
            </p>
          </div>

          {/* 2. Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-6">Tautan Cepat</h3>
            <ul className="space-y-4 text-sm font-medium text-gray-200">
              <li><a href="/" className="transition-colors hover:text-yellow-400">Beranda</a></li>
              <li><a href="/about" className="transition-colors hover:text-yellow-400">Tentang Kami</a></li>
              <li>
                <a 
                  href="/destinations" 
                  onClick={handleAccommodationClick}
                  className="transition-colors hover:text-yellow-400 cursor-pointer"
                >
                  Akomodasi
                </a>
              </li>
              <li><a href="/profile" className="transition-colors hover:text-yellow-400">Profil</a></li>
            </ul>
          </div>

          {/* 3. Contact */}
          <div>
            <h3 className="text-xl font-bold mb-6">Kontak</h3>
            <ul className="space-y-4 text-sm text-gray-200">
              <li className="flex items-start">
                <MapPin size={20} className="mr-3 mt-1 flex-shrink-0 text-yellow-400" />
                <span>Jl. Merdeka No. 123, Jakarta, Indonesia</span>
              </li>
              <li className="flex items-center">
                <Phone size={20} className="mr-3 flex-shrink-0 text-yellow-400" />
                <span>+62 812-3456-7890</span>
              </li>
              <li className="flex items-center">
                <Mail size={20} className="mr-3 flex-shrink-0 text-yellow-400" />
                <span>support@stayora.id</span>
              </li>
            </ul>
          </div>

          {/* 4. Follow Us */}
          <div>
            <h3 className="text-xl font-bold mb-6">Ikuti Kami</h3>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-blue-600 hover:text-white bg-white/10 text-white">
                <Facebook size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-pink-600 hover:text-white bg-white/10 text-white">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-sky-500 hover:text-white bg-white/10 text-white">
                <Twitter size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-red-600 hover:text-white bg-white/10 text-white">
                <Youtube size={20} />
              </a>
            </div>
          </div>

        </div>

        {/* Copyright Bar */}
        <div className="border-t mt-16 pt-8 flex flex-col md:flex-row justify-between items-center text-sm border-white/10 text-gray-300">
          <p>&copy; {new Date().getFullYear()} Stayora. Hak Cipta Dilindungi.</p>
          
          {/* Scroll to Top Button */}
          <button 
            onClick={scrollToTop}
            className="mt-4 md:mt-0 w-10 h-10 rounded-full flex items-center justify-center transition-all focus:outline-none bg-white/10 hover:bg-yellow-400 hover:text-[#003B5C] text-white"
            aria-label="Scroll to top"
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </div>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full transform transition-all scale-100 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-[#003B5C] dark:text-white mb-2 text-center">
              Akses Terbatas
            </h3>
            <p className="text-gray-600 dark:text-slate-300 text-center mb-6 text-sm">
              Silakan login atau daftar untuk mengakses halaman Akomodasi.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => navigate('/login')}
                className="w-full bg-[#003B5C] text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-colors"
              >
                Masuk
              </button>
              <button 
                onClick={() => navigate('/register')}
                className="w-full bg-white dark:bg-slate-700 border-2 border-[#003B5C] dark:border-slate-500 text-[#003B5C] dark:text-white font-bold py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
              >
                Daftar
              </button>
              <button 
                onClick={() => setShowAuthModal(false)}
                className="w-full text-gray-500 dark:text-slate-400 font-medium py-2 hover:text-gray-700 dark:hover:text-white transition-colors mt-2"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;