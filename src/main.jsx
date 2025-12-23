import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';

import App from './App.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Help from './pages/Help.jsx';
import CityDetails from './pages/CityDetails.jsx';
import Explore from './pages/Explore.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { SearchProvider } from './context/SearchContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import HotelDetails from './pages/HotelDetails.jsx';
import SearchResults from './pages/SearchResults.jsx';
import ReviewForm from './pages/ReviewForm.jsx';
import ReviewBooking from './pages/ReviewBooking.jsx';
import { BookingProvider } from './context/BookingContext.jsx';
import BookingPage from './pages/BookingPage.jsx';
import ProfileLayout from './pages/profile/ProfileLayout.jsx';
import FavoriteListPage from './pages/profile/FavoriteListPage.jsx';
import MyOrdersPage from './pages/profile/MyOrdersPage.jsx';
import MyReviewsPage from './pages/profile/MyReviewsPage.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/about", element: <About /> },
      { path: "/help", element: <Help /> },
      { path: "/search-results", element: <SearchResults /> },
      { path: "/explore", element: <Explore /> },
      { path: "/destinations", element: <Explore /> },
      { path: "/city/:slug", element: <CityDetails /> },
      { path: "/hotel/:id", element: <HotelDetails /> },
      { path: "/hotel/:id/review", element: <ReviewForm /> },
      { path: "/booking", element: <BookingPage /> },
      { path: "/review-booking", element: <ReviewBooking /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      {
        path: "/profile",
        element: <ProfileLayout />,
        children: [
          { path: "favorites", element: <FavoriteListPage /> },
          { path: "orders", element: <MyOrdersPage /> },
          { path: "reviews", element: <MyReviewsPage /> },
        ]
      },
      { path: "*", element: <NotFoundPage /> }
    ]
  }
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SearchProvider>
            <BookingProvider>
              <RouterProvider router={router} />
            </BookingProvider>
          </SearchProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
