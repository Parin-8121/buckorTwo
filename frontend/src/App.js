import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import OrderBalloonsPage from './pages/OrderBalloonsPage';
import BalloonBundlesPage from './pages/BalloonBundlesPage';
import BalloonGalleryPage from './pages/BalloonGalleryPage';
import StoreProductsPage from './pages/StoreProductsPage';
import ContactPage from './pages/ContactPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <div className="min-h-screen flex flex-col bg-white">
          <Toaster position="top-right" richColors />
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/order" element={<OrderBalloonsPage />} />
              <Route path="/bundles" element={<BalloonBundlesPage />} />
              <Route path="/gallery" element={<BalloonGalleryPage />} />
              <Route path="/store-products" element={<StoreProductsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/payment-success" element={<PaymentSuccessPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
