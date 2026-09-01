import React, { createContext, useState, useContext, useEffect } from 'react';

const BookingContext = createContext();

export const useBooking = () => {
  return useContext(BookingContext);
};

const STORAGE_KEY = 'stayoraRoomStocks';

// Load persisted stocks so a refresh keeps the same availability
const loadInitialStocks = () => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

// Persist the whole stock map whenever it changes
const persistStocks = (stocks) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stocks));
  } catch {
    // ignore quota / serialization errors
  }
};

export const BookingProvider = ({ children }) => {
  const [roomStocks, setRoomStocks] = useState(() => {
    const initial = loadInitialStocks();
    persistStocks(initial);
    return initial;
  });

  // Persist on every change so a page refresh keeps availability
  useEffect(() => {
    persistStocks(roomStocks);
  }, [roomStocks]);

  // Initialize stocks with a default value if a given room has none yet.
  // Called only from event handlers so it never triggers a render-time update.
  const ensureStock = (hotelId, roomType) => {
    const key = `${hotelId}-${roomType}`;
    let current = roomStocks[key];
    if (current === undefined) {
      current = 3;
      setRoomStocks(prev => {
        if (prev[key] !== undefined) return prev;
        return { ...prev, [key]: current };
      });
    }
    return current;
  };

  const getStock = (hotelId, roomType) => {
    const key = `${hotelId}-${roomType}`;
    const stored = roomStocks[key];
    return stored === undefined ? 3 : stored;
  };

  const decreaseStock = (hotelId, roomType) => {
    const key = `${hotelId}-${roomType}`;
    const current = roomStocks[key] === undefined ? 3 : roomStocks[key];
    if (current <= 0) return false;
    setRoomStocks(prev => ({ ...prev, [key]: current - 1 }));
    return true;
  };

  const bookingDraftKey = 'tempBookingDraft';
  const [bookingDraft, setBookingDraft] = useState(() => {
    try {
      const saved = sessionStorage.getItem(bookingDraftKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const saveBookingDraft = (data) => {
    setBookingDraft(data);
    try {
      sessionStorage.setItem(bookingDraftKey, JSON.stringify(data));
    } catch {
      // ignore quota / serialization errors
    }
  };

  const value = {
    roomStocks,
    getStock,
    ensureStock,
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
