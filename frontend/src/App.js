import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { Toaster } from "sonner";
import LandingPage from "@/pages/LandingPage";
import ProductsPage from "@/pages/ProductsPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import CheckoutPage from "@/pages/CheckoutPage";
import PaymentPage from "@/pages/PaymentPage";
import LoginPage from "@/pages/LoginPage";
import MyOrdersPage from "@/pages/MyOrdersPage";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProducts from "@/pages/admin/AdminProducts";
import AdminOrders from "@/pages/admin/AdminOrders";
import AdminStock from "@/pages/admin/AdminStock";

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#0B0B0F]">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/produtos" element={<ProductsPage />} />
            <Route path="/produto/:slug" element={<ProductDetailPage />} />
            <Route path="/checkout/:productId" element={<CheckoutPage />} />
            <Route path="/pagamento/:orderId" element={<PaymentPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/meus-pedidos" element={<MyOrdersPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/produtos" element={<AdminProducts />} />
            <Route path="/admin/pedidos" element={<AdminOrders />} />
            <Route path="/admin/estoque/:productId" element={<AdminStock />} />
          </Routes>
        </BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#16161E', color: '#e4e4e7', border: '1px solid rgba(124,58,237,0.3)' },
          }}
        />
      </div>
    </AuthProvider>
  );
}

export default App;
