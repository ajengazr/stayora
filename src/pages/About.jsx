import React from 'react';
import { MapPin, Heart, Edit3, Moon, User } from 'lucide-react';
import { motion } from 'framer-motion';

const About = () => {
  const services = [
    {
      icon: <MapPin className="w-6 h-6 text-green-500" />,
      text: 'Jelajahi berbagai destinasi wisata menarik di Indonesia.'
    },
    {
      icon: <Heart className="w-6 h-6 text-red-500" />,
      text: 'Simpan hotel impian Anda ke daftar favorit.'
    },
    {
      icon: <Edit3 className="w-6 h-6 text-blue-500" />,
      text: 'Bagikan pengalaman menginap Anda melalui ulasan.'
    },
    {
      icon: <Moon className="w-6 h-6 text-slate-800" />,
      text: 'Nikmati mode gelap untuk kenyamanan mata Anda.'
    },
    {
      icon: <User className="w-6 h-6 text-purple-500" />,
      text: 'Kelola akun dan riwayat pemesanan dengan mudah.'
    }
  ];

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
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div 
      className="min-h-screen bg-white dark:bg-slate-900 pt-24 pb-10 px-4 md:px-6 transition-colors duration-300"
    >
      <div className="max-w-4xl mx-auto text-center">
        {/* Title */}
        <motion.h1 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-5xl font-bold text-[#003B5C] dark:text-white mb-8 md:mb-10"
        >
          Tentang Stayora
        </motion.h1>

        {/* Hero Image */}
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="w-full h-[300px] md:h-[400px] rounded-3xl overflow-hidden shadow-2xl mb-10"
        >
          <img 
            src="https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?q=80&w=2000&auto=format&fit=crop" 
            alt="Pura Ulun Danu Bratan" 
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
          />
        </motion.div>

        {/* Description */}
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-base md:text-lg text-gray-700 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto text-justify md:text-center mb-16"
        >
          Stayora adalah platform pemesanan hotel terpercaya yang mendedikasikan diri untuk memberikan pengalaman liburan terbaik bagi Anda. Kami menyediakan berbagai pilihan akomodasi berkualitas di seluruh Indonesia, mulai dari hotel mewah hingga penginapan budget yang nyaman.
        </motion.p>

        {/* Services Section */}
        <div className="mt-16">
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl font-bold text-[#003B5C] dark:text-white mb-8"
          >
            Layanan Kami
          </motion.h2>
          
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left"
          >
            {services.map((service, index) => (
              <motion.div 
                key={index}
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                className="bg-white dark:bg-slate-800 p-4 md:p-6 rounded-2xl shadow-sm hover:shadow-md transition-all border border-slate-200 dark:border-slate-700 flex items-start gap-4 cursor-default group"
              >
                <div className="flex-shrink-0 mt-1">
                  {service.icon}
                </div>
                <p className="text-gray-700 dark:text-slate-300 text-sm md:text-base leading-relaxed group-hover:text-[#003B5C] dark:group-hover:text-blue-400 transition-colors">
                  {service.text}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default About;
