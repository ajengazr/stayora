import React, { createContext, useState, useContext } from 'react';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const [recentSearches, setRecentSearches] = useState([]);

  const addSearch = (term) => {
    setRecentSearches(prev => {
      const newSearches = [term, ...prev.filter(s => s !== term)].slice(0, 5);
      // Ideally save to localStorage here
      return newSearches;
    });
  };

  return (
    <SearchContext.Provider value={{ recentSearches, addSearch }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => useContext(SearchContext);
