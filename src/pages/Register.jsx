import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { X, User, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    // Full name validation
    if (!username.trim()) {
      newErrors.username = 'Nama Lengkap wajib diisi';
    } else if (username.trim().length < 3) {
      newErrors.username = 'Nama Lengkap minimal 3 karakter';
    } else if (username.trim().length > 50) {
      newErrors.username = 'Nama Lengkap maksimal 50 karakter';
    }
    
    // Password validation
    if (!password) {
      newErrors.password = 'Password wajib diisi';
    } else if (password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    }
    
    // Confirm password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Konfirmasi Password wajib diisi';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Password tidak cocok';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});
    
    if (!validateForm()) {
      return;
    }
    
    // Register using only username and password (email auto-generated in context)
    const result = register(username, password);
    if (result.success) {
      // Clear form
      setUsername('');
      setPassword('');
      setConfirmPassword('');
      
      // Show success message
      addToast('Pendaftaran berhasil! Silakan login.', 'success');
      
      // Navigate to login page
      navigate('/login', { replace: true });
    } else if (result.error === 'username_exists') {
      setErrors({
        username: 'Nama ini sudah terdaftar. Silakan gunakan nama lain.'
      });
    }
  };

  const handleClose = () => {
    navigate('/');
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden max-h-[90vh] overflow-y-auto relative z-10"
        >
          <div className="flex h-full min-h-[380px]">
            {/* Left Side - Gradient Welcome */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-500 to-blue-700 p-6 rounded-l-3xl flex-col justify-center text-white">
              <motion.div 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="space-y-2"
              >
                <h2 className="text-2xl font-bold leading-tight">
                  Bergabunglah dengan Kami!
                </h2>
                <p className="text-sm text-white/95">
                  Buat akun Anda untuk memulai perjalanan.
                </p>
              </motion.div>
            </div>

            {/* Right Side - Register Form */}
            <div className="w-full md:w-1/2 p-3 md:p-6 relative flex flex-col justify-center bg-white dark:bg-slate-800">
              <button 
                onClick={handleClose} 
                className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                aria-label="Close"
              >
                <X size={18} className="text-gray-600 dark:text-slate-300 md:w-5 md:h-5" />
              </button>
              
              <div className="mb-3">
                <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                  Daftar Akun
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Username Input */}
                <div>
                  <div className="relative">
                    <User className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                    <input 
                      type="text" 
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        if (errors.username) setErrors({...errors, username: ''});
                      }}
                      className={`w-full pl-9 md:pl-11 pr-4 py-2 md:py-2.5 rounded-full border bg-white dark:bg-slate-900 focus:outline-none transition-all text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 ${
                        errors.username 
                          ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900' 
                          : 'border-gray-300 dark:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900'
                      }`}
                      placeholder="Masukkan Nama Lengkap"
                    />
                  </div>
                  {errors.username && (
                    <p className="text-red-500 text-xs mt-1 ml-4">{errors.username}</p>
                  )}
                </div>

                {/* Password Input */}
                <div>
                  <div className="relative">
                    <Lock className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors({...errors, password: ''});
                      }}
                      className={`w-full pl-9 md:pl-11 pr-4 py-2 md:py-2.5 rounded-full border bg-white dark:bg-slate-900 focus:outline-none transition-all text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 ${
                        errors.password 
                          ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900' 
                          : 'border-gray-300 dark:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900'
                      }`}
                      placeholder="Masukkan Password"
                    />
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1 ml-4">{errors.password}</p>
                  )}
                </div>

                {/* Confirm Password Input */}
                <div>
                  <div className="relative">
                    <Lock className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={16} />
                    <input 
                      type="password" 
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword) setErrors({...errors, confirmPassword: ''});
                      }}
                      className={`w-full pl-9 md:pl-11 pr-4 py-2 md:py-2.5 rounded-full border bg-white dark:bg-slate-900 focus:outline-none transition-all text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 ${
                        errors.confirmPassword 
                          ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900' 
                          : 'border-gray-300 dark:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900'
                      }`}
                      placeholder="Konfirmasi Password"
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-xs mt-1 ml-4">{errors.confirmPassword}</p>
                  )}
                </div>

                {/* Submit Button */}
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 md:py-2.5 rounded-full transition-all shadow-md hover:shadow-lg text-sm"
                >
                  Daftar
                </motion.button>
              </form>

              {/* Login Link */}
              <div className="mt-3 text-center text-xs text-gray-600 dark:text-slate-400">
                Sudah punya akun?{' '}
                <button 
                  onClick={handleLoginClick} 
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer bg-transparent border-none p-0"
                >
                  Masuk di sini
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

export default Register;
