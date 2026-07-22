import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Customer
import MenuPage from './pages/customer/MenuPage';
import CartPage from './pages/customer/CartPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';

// Chef
import ChefLogin from './pages/chef/ChefLogin';
import ChefDashboard from './pages/chef/ChefDashboard';

// Waiter
import WaiterLogin from './pages/waiter/WaiterLogin';
import WaiterDashboard from './pages/waiter/WaiterDashboard';

// Admin
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import MenuManagement from './pages/admin/MenuManagement';
import TableManagement from './pages/admin/TableManagement';
import OrderHistory from './pages/admin/OrderHistory';
import StaffManagement from './pages/admin/StaffManagement';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user } = useAuth();
  if (!user) {
    const loginPath = requiredRole === 'ADMIN' ? '/admin/login'
      : requiredRole === 'CHEF' ? '/chef/login' : '/waiter/login';
    return <Navigate to={loginPath} replace />;
  }
  if (requiredRole && user.role !== requiredRole) return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <SocketProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: '#1f2937',
                  color: '#f9fafb',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                }
              }}
            />
            <Routes>
              {/* Customer Routes */}
              <Route path="/" element={<Navigate to="/table/1" replace />} />
              <Route path="/table/:tableId" element={<MenuPage />} />
              <Route path="/table/:tableId/cart" element={<CartPage />} />
              <Route path="/table/:tableId/order/:orderId" element={<OrderTrackingPage />} />

              {/* Chef Routes */}
              <Route path="/chef/login" element={<ChefLogin />} />
              <Route path="/chef/dashboard" element={
                <ProtectedRoute requiredRole="CHEF"><ChefDashboard /></ProtectedRoute>
              } />

              {/* Waiter Routes */}
              <Route path="/waiter/login" element={<WaiterLogin />} />
              <Route path="/waiter/dashboard" element={
                <ProtectedRoute requiredRole="WAITER"><WaiterDashboard /></ProtectedRoute>
              } />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={
                <ProtectedRoute requiredRole="ADMIN"><AdminDashboard /></ProtectedRoute>
              } />
              <Route path="/admin/menu" element={
                <ProtectedRoute requiredRole="ADMIN"><MenuManagement /></ProtectedRoute>
              } />
              <Route path="/admin/tables" element={
                <ProtectedRoute requiredRole="ADMIN"><TableManagement /></ProtectedRoute>
              } />
              <Route path="/admin/orders" element={
                <ProtectedRoute requiredRole="ADMIN"><OrderHistory /></ProtectedRoute>
              } />
              <Route path="/admin/staff" element={
                <ProtectedRoute requiredRole="ADMIN"><StaffManagement /></ProtectedRoute>
              } />
            </Routes>
          </SocketProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
