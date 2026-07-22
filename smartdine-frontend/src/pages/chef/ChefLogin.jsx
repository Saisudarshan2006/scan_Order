import LoginPage from '../../components/LoginPage';
import '../../components/LoginPage.css';
export default function ChefLogin() {
  return <LoginPage role="CHEF" icon="👨‍🍳" title="Chef Dashboard Login" subtitle="Kitchen Management System" redirectPath="/chef/dashboard" accentColor="#F97316" />;
}
