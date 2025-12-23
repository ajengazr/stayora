import React, { createContext, useState, useContext, useEffect } from 'react';
import data from '../json/data.json';

const BookingContext = createContext();

export const useBooking = () => {
  return useContext(BookingContext);
};

export const BookingProvider = ({ children }) => {
  // Store stock by key: "hotelId-roomType" -> number
  // Example: "101-Deluxe Room": 3
  const [roomStocks, setRoomStocks] = useState({});
  // Initialize from sessionStorage if available to persist refresh
  const [bookingDraft, setBookingDraft] = useState(() => {
    try {
      const saved = sessionStorage.getItem('tempBookingDraft');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Initialize stocks with random values if not present
  // We use data.json to get the list of rooms, but since data.json structure is complex (nested in destinations),
  // we will initialize strictly when requested or lazily.
  // However, for a "realistic" feel, let's pre-populate some stocks or generate them on the fly.
  
  const getStock = (hotelId, roomType) => {
    const key = `${hotelId}-${roomType}`;
    
    // If we already have a stock value in state, return it
    if (roomStocks[key] !== undefined) {
      return roomStocks[key];
    }
    
    // Otherwise, set initial stock to 1 as requested
    // and save it to state so it persists during the session
    const initialStock = 1;
    setRoomStocks(prev => ({
      ...prev,
      [key]: initialStock
    }));
    
    return initialStock;
  };

  const decreaseStock = (hotelId, roomType) => {
    const key = `${hotelId}-${roomType}`;
    const currentStock = getStock(hotelId, roomType);
    
    if (currentStock > 0) {
      setRoomStocks(prev => ({
        ...prev,
        [key]: currentStock - 1
      }));
      return true;
    }
    return false;
  };

  const saveBookingDraft = (data) => {
    setBookingDraft(data);
    sessionStorage.setItem('tempBookingDraft', JSON.stringify(data));
  };

  const value = {
    roomStocks,
    getStock,
    decreaseStock,
    bookingDraft,
    saveBookingDraft
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};
