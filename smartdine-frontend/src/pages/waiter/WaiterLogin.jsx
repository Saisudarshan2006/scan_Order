import LoginPage from '../../components/LoginPage';
import '../../components/LoginPage.css';
export default function WaiterLogin() {
  return <LoginPage role="WAITER" icon="🧑‍🍽️" title="Waiter Dashboard Login" subtitle="Order Delivery Management" redirectPath="/waiter/dashboard" accentColor="#3b82f6" />;
}
