import { Routes, Route } from "react-router-dom";

import Index from "@/pages/Index";
import Shop from "@/pages/Shop";
import ProductDetails from "@/pages/Product/ProductDetails";
import Cart from "@/pages/Cart/Cart";
import Wishlist from "@/pages/Wishlist/Wishlist";
import Checkout from "@/pages/Checkout/Checkout";
import OrderSuccess from "@/pages/OrderSuccess";

import Register from "@/pages/Register";
import Account from "@/pages/UserDashboard/Account";

import About from "@/pages/About/About";
import Contact from "@/pages/Contact/Contact";
import Privacy from "@/pages/Privacy";
import Refund from "@/pages/Refund";
import TrackOrder from "@/pages/TrackOrder";

import NotFound from "@/pages/NotFound";
import MainLayout from "@/components/layout/MainLayout";
import ResetPassword from "@/pages/ResetPassword";
import PrivateRoute from "@/components/PrivateRoute/PrivateRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Login from "@/pages/Login";
import PaymentSuccess from "@/pages/Checkout/PaymentSuccess";
import PaymentCancel from "@/pages/Checkout/PaymentCancel";
import PaymentFailed from "@/pages/Checkout/PaymentFailed";
import Categories from "@/pages/Categories/Categories";
import Campaign from "@/pages/Campaign/Campaign";

const AppRoutes = () => {
  return (
    <Routes>
      {/* ================= MAIN LAYOUT ================= */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Index />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/campaign" element={<Campaign />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/campaign/:slug" element={<Shop />} />
        <Route path="/product/slug/:slug" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-cancel" element={<PaymentCancel />} />
        <Route path="/payment-failed" element={<PaymentFailed />} />
        <Route path="/order-success" element={<OrderSuccess />} />

        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/refund" element={<Refund />} />
        <Route path="/track" element={<TrackOrder />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="account" element={<Account />} />
      </Route>

      {/* ================= DASHBOARD (PROTECTED) ================= */}
      <Route
        path="/dashboard/*"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        {/* <Route path="account" element={<Account />} /> */}
      </Route>

      {/* ================= 404 ================= */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;