import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/useAuth';
import { formatINR, formatNumber } from '../../utils/formatters';

const Dashboard = () => {
  const [order, setOrder] = useState([]);
  const [isCompleted, setIsCompleted] = useState({});

  const [orderStats, setOrderStats] = useState({
    orders: 0,
    ordersPending: 0,
    ordersDelivered: 0,
    ordersCanceled: 0,
  });

  const [productStats, setProductStats] = useState({
    products: 0,
    categories: 0,
  });

  const [userStats, setUserStats] = useState({
    totalUser: 0,
    admin: 0,
    user: 0,
  });

  const [orderVersion, setOrderVersion] = useState(0);

  const { user } = useAuth();

  const navigate = useNavigate();

  const updateOrderVersion = () => {
    setOrderVersion((prev) => prev + 1);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const dateObj = new Date(date);

    if (isNaN(dateObj)) return 'Invalid date';

    const displayDate = dateObj.toLocaleDateString('en-IN', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    return displayDate;
  };

  const handleDelivered = async (id) => {
    setIsCompleted((prev) => ({
      ...prev,
      [id]: true,
    }));
    try {
      const res = await fetch(`/api/admin/order/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        console.log('Something went wrong!');
        return;
      }
      setIsCompleted((prev) => ({
        ...prev,
        [id]: true,
      }));
      updateOrderVersion();
    } catch (error) {
      console.log('Something went wrong: ', error);
      setIsCompleted((prev) => ({
        ...prev,
        [id]: false,
      }));
    }
  };

  const handleCancel = async (id) => {
    setIsCompleted((prev) => ({
      ...prev,
      [id]: true,
    }));
    try {
      const res = await fetch(`/api/admin/order/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        console.log('Cannot cancel the order: ', res.json());
        return;
      }
      console.log(res.json());
      setIsCompleted((prev) => ({
        ...prev,
        [id]: true,
      }));
      updateOrderVersion();
    } catch (error) {
      console.log('Something went wrong: ', error);
      setIsCompleted((prev) => ({
        ...prev,
        [id]: false,
      }));
    }
  };

  useEffect(() => {
    if (user === null || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    const loadDashboard = async () => {
      await Promise.all([
        fetch('/api/admin/order/stats', { credentials: 'include' })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => data && setOrderStats(data))
          .catch((err) => console.log('Something went wrong: ', err)),

        fetch('/api/admin/product/stats', { credentials: 'include' })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => data && setProductStats(data))
          .catch((err) => console.log('Something went wrong: ', err)),

        fetch('/api/auth/admin/stats', { credentials: 'include' })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => data && setUserStats(data))
          .catch((err) => console.log('Something went wrong: ', err)),

        fetch('/api/admin/last-order', { credentials: 'include' })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!data) return;
            setOrder(data);
            const orderState = {};
            data.forEach((item) => {
              orderState[item.id] = item.status === 'DELIVERED' || item.status === 'CANCELED';
            });
            setIsCompleted(orderState);
          })
          .catch((err) => console.log('Something went wrong: ', err)),
      ]);
    };

    loadDashboard();
  }, [orderVersion, navigate, user]);

  if (user === null || user?.role !== 'admin')
    return (
      <div className="bg-card border border-line rounded-xl p-12 text-center max-w-md mx-auto my-12 space-y-4">
        <p className="text-lg font-semibold text-red-600">
          User not logged in or not an admin{' '}
          <span className="block text-sm font-normal text-muted mt-1">Please login first</span>
        </p>
        <button
          onClick={() => {
            navigate('/login');
          }}
          className="px-5 py-2 rounded-md bg-brand hover:bg-brand-hover text-inverse text-sm font-medium cursor-pointer transition-colors"
        >
          Login
        </button>
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Products & Categories Card */}
        <div className="bg-card border border-line rounded-xl shadow-sm p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Products</p>
              <p className="text-3xl font-bold text-ink mt-1">
                {formatNumber(productStats.products)}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Catalog
            </span>
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between text-sm">
            <span className="text-muted">Categories</span>
            <span className="font-semibold text-ink">{formatNumber(productStats.categories)}</span>
          </div>
        </div>

        {/* Users & Admins Card */}
        <div className="bg-card border border-line rounded-xl shadow-sm p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Users
              </p>
              <p className="text-3xl font-bold text-ink mt-1">
                {formatNumber(userStats.totalUser)}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              Accounts
            </span>
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between text-sm">
            <span className="text-muted">
              Admins: <strong className="text-ink">{formatNumber(userStats.admin)}</strong>
            </span>
            <span className="text-muted">
              Customers: <strong className="text-ink">{formatNumber(userStats.user)}</strong>
            </span>
          </div>
        </div>

        {/* Orders Breakdown Card */}
        <div className="bg-card border border-line rounded-xl shadow-sm p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Orders
              </p>
              <p className="text-3xl font-bold text-ink mt-1">{formatNumber(orderStats.orders)}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-brand border border-blue-200">
              Sales
            </span>
          </div>

          <div className="pt-3 border-t border-line grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-page rounded-md py-1.5 px-1">
              <p className="text-muted">Pending</p>
              <p className="font-bold text-ink text-sm mt-0.5">
                {formatNumber(orderStats.ordersPending)}
              </p>
            </div>
            <div className="bg-page rounded-md py-1.5 px-1">
              <p className="text-muted">Delivered</p>
              <p className="font-bold text-emerald-600 text-sm mt-0.5">
                {formatNumber(orderStats.ordersDelivered)}
              </p>
            </div>
            <div className="bg-page rounded-md py-1.5 px-1">
              <p className="text-muted">Canceled</p>
              <p className="font-bold text-red-600 text-sm mt-0.5">
                {formatNumber(orderStats.ordersCanceled)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-card border border-line rounded-xl shadow-sm p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink">Last Orders</h2>
            <p className="text-xs text-muted mt-0.5">Manage recent customer orders</p>
          </div>

          <NavLink to={'/admin/orders'} className="text-sm font-medium text-brand hover:underline">
            View all orders &rarr;
          </NavLink>
        </div>

        {order.length === 0 ? (
          <div className="bg-page border border-line rounded-lg p-10 text-center">
            <p className="text-sm text-muted">No orders yet!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {order.map((item) => (
              <div
                key={item.id}
                className="bg-page border border-line text-ink rounded-xl p-4 flex flex-col justify-between gap-4"
              >
                {/* Header: ID & Cancel Button */}
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-line">
                  <div>
                    <span className="text-xs font-medium text-muted">Order ID: #{item.id}</span>
                    <p className="text-xs text-muted mt-0.5">
                      {formatDate(item.createdAt)} · {item.username}
                    </p>
                  </div>

                  <button
                    disabled={isCompleted[item.id]}
                    onClick={() => {
                      handleCancel(item.id);
                    }}
                    className={`px-2.5 py-1 rounded-md border border-red-200 bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 cursor-pointer transition-colors ${isCompleted[item.id] ? 'hidden' : ''}`}
                  >
                    Cancel
                  </button>
                </div>

                {/* Products List */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                    Products
                  </h3>
                  <div className="bg-card border border-line rounded-lg p-3 space-y-1.5">
                    {item.orderItems.map((i) => (
                      <div key={i.id} className="flex items-center justify-between text-sm gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-medium text-ink truncate">{i.product}</span>
                          <span className="text-xs text-muted shrink-0">× {i.quantity}</span>
                        </div>
                        <span className="font-medium text-ink shrink-0">
                          {formatINR(i.priceAtPurchased)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer: Status, Total, & Mark Delivered */}
                <div className="space-y-3 pt-3 border-t border-line">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        item.status === 'DELIVERED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : item.status === 'CANCELED'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-blue-50 text-brand border border-blue-200'
                      }`}
                    >
                      {item.status}
                    </span>

                    <p className="text-sm font-bold text-ink">{formatINR(item.totalPrice)}</p>
                  </div>

                  {!isCompleted[item.id] && (
                    <button
                      disabled={isCompleted[item.id]}
                      onClick={() => {
                        handleDelivered(item.id);
                      }}
                      className="w-full py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Mark as Delivered
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
