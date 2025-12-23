import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import About from '../pages/About';
import Help from '../pages/Help';
import Login from '../pages/Login';
import Register from '../pages/Register';

const Main = () => {
  return (
    <main className="min-h-screen pt-16 md:pt-20 pb-10 bg-gray-50 dark:bg-slate-900 dark:text-gray-100 transition-colors duration-300">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/help" element={<Help />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </main>
  );
};

export default Main;
