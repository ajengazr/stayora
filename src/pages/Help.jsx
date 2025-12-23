import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ChevronDown, ChevronUp, Mail, Phone, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Help = () => {
  const { isDarkMode } = useTheme();
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: 'Bagaimana cara memesan hotel di Stayora?',
      answer: 'Anda dapat mencari destinasi atau hotel di halaman beranda, pilih hotel yang diinginkan, tentukan tanggal menginap, dan klik tombol pesan.'
    },
    {
      question: 'Apakah saya bisa membatalkan pesanan?',
      answer: 'Kebijakan pembatalan berbeda-beda tergantung hotel. Silakan cek detail kebijakan pembatalan di halaman detail hotel sebelum memesan.'
    },
    {
      question: 'Bagaimana cara mengubah tanggal menginap?',
      answer: 'Maaf, Fitur ini belum tersedia.'
    },
    {
      question: 'Apakah harga sudah termasuk pajak?',
      answer: 'Ya, harga yang ditampilkan sudah termasuk pajak dan biaya layanan.'
    }
  ];

  return (
    <div 
      className={`min-h-screen pt-24 pb-12 bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-200`}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-12">
        
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            Pusat Bantuan
          </motion.h1>
          <motion.p 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className={`text-lg text-gray-600 dark:text-gray-300`}
          >
            Kami siap membantu Anda dengan segala pertanyaan
          </motion.p>
        </div>

        {/* Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ y: -5 }}
            className={`p-6 rounded-2xl text-center shadow-sm bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700`}
          >
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone size={24} />
            </div>
            <h3 className="font-bold mb-2">Telepon</h3>
            <p className={`text-sm mb-4 text-gray-500 dark:text-gray-400`}>Senin - Jumat, 09:00 - 17:00</p>
            <p className="font-semibold text-[#003B5C] dark:text-blue-400 text-sm md:text-base">+62 812-3456-7890</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            whileHover={{ y: -5 }}
            className={`p-6 rounded-2xl text-center shadow-sm bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700`}
          >
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle size={24} />
            </div>
            <h3 className="font-bold mb-2">WhatsApp</h3>
            <p className={`text-sm mb-4 text-gray-500 dark:text-gray-400`}>Chat 24 jam</p>
            <p className="font-semibold text-[#003B5C] dark:text-blue-400 text-sm md:text-base">+62 812-3456-7890</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={{ y: -5 }}
            className={`p-6 rounded-2xl text-center shadow-sm bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700`}
          >
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail size={24} />
            </div>
            <h3 className="font-bold mb-2">Email</h3>
            <p className={`text-sm mb-4 text-gray-500 dark:text-gray-400`}>Balasan dalam 24 jam</p>
            <p className="font-semibold text-[#003B5C] dark:text-blue-400 text-sm md:text-base">support@stayora.id</p>
          </motion.div>
        </div>

        {/* FAQ Section */}
        <motion.h2 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-2xl font-bold mb-8 text-center"
        >
          Pertanyaan Umum (FAQ)
        </motion.h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`rounded-xl overflow-hidden transition-all duration-300 bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700`}
            >
              <button
                className="w-full px-4 md:px-6 py-4 text-left flex justify-between items-center focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="font-bold text-lg text-gray-900 dark:text-white">{faq.question}</span>
                {openIndex === index ? (
                  <ChevronUp className="text-[#003B5C] dark:text-blue-400" />
                ) : (
                  <ChevronDown className="text-gray-400 dark:text-gray-500" />
                )}
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 md:px-6 pb-4 border-t border-gray-100 dark:border-slate-700">
                      <p className="text-gray-600 dark:text-gray-300 pt-4 text-sm md:text-base">
                        {faq.answer}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Help;