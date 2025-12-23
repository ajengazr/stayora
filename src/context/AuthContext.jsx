import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  // No need for useEffect to load user anymore as it's done in initial state


  const login = (name, password) => {
    // Get all registered users
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Find user with matching name and password
    const foundUser = users.find(
      (u) => u.name === name && u.password === password
    );

    if (foundUser) {
      // Remove password from user object before storing
      const { password: _, ...userWithoutPassword } = foundUser;
      
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return true;
    }
    
    return false; // Login failed
  };

  const register = (name, password) => {
    // Get all registered users
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Check if name already exists
    if (users.find((u) => u.name === name)) {
      return { success: false, error: 'username_exists' };
    }
    
    // Create new user with trimmed name
    const newUser = {
      name: name.trim(), // Store trimmed full name
      email: `${name.toLowerCase().replace(/\s+/g, '')}@stayora.com`, // Auto-generate dummy email
      password, // Store password for login validation
      preferences: {
        theme: 'light',
        language: 'ID'
      },
      registeredAt: new Date().toISOString()
    };
    
    // Add to users array
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    return { success: true }; // Registration successful
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const updateProfile = (updates) => {
    if (!user) return false;

    // 1. Update in 'users' array (database)
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === user.email);
    
    if (userIndex !== -1) {
      const updatedUserDB = { ...users[userIndex], ...updates };
      users[userIndex] = updatedUserDB;
      localStorage.setItem('users', JSON.stringify(users));
      
      // 2. Update current session user (exclude password)
      const { password: _, ...userWithoutPassword } = updatedUserDB;
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return true;
    }
    return false;
  };

  const deleteAccount = () => {
    if (!user) return false;

    // 1. Remove from 'users' array
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const updatedUsers = users.filter(u => u.email !== user.email);
    localStorage.setItem('users', JSON.stringify(updatedUsers));

    // 2. Clear related data (Optional but good practice)
    // - Reviews
    const reviews = JSON.parse(localStorage.getItem('hotelReviews') || '[]');
    const updatedReviews = reviews.filter(r => r.userId !== user.email);
    localStorage.setItem('hotelReviews', JSON.stringify(updatedReviews));

    // - Favorites
    const favorites = JSON.parse(localStorage.getItem('userFavorites') || '[]');
    const updatedFavorites = favorites.filter(f => f.userId !== user.email);
    localStorage.setItem('userFavorites', JSON.stringify(updatedFavorites));

    // - Trips
    const trips = JSON.parse(localStorage.getItem('userTrips') || '[]');
    const updatedTrips = trips.filter(t => t.userId !== user.email);
    localStorage.setItem('userTrips', JSON.stringify(updatedTrips));

    // - Recent Searches
    const searches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    const updatedSearches = searches.filter(s => s.userId !== user.email);
    localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));

    // 3. Logout
    logout();
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
