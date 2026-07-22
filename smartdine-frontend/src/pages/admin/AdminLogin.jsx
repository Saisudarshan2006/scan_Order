import LoginPage from '../../components/LoginPage';
import '../../components/LoginPage.css';
export default function AdminLogin() {
  return <LoginPage role="ADMIN" icon="⚙️" title="Admin Dashboard Login" subtitle="Restaurant Management System" redirectPath="/admin/dashboard" accentColor="#14532D" />;
}
