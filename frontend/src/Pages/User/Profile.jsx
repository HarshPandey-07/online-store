import { useEffect, useState } from 'react';
import { useAuth } from '../../Context/useAuth';
import { useNavigate } from 'react-router-dom';
import { formatINR } from '../../utils/formatters';
import { LuLogOut, LuPen, LuUser } from 'react-icons/lu';
import { apiClient } from '../../Service/apiClient';

const Profile = () => {
  const [order, setOrder] = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiClient('/api/auth/logout', {
        method: 'POST',
      });

      logout();
      navigate('/');
    } catch (error) {
      console.log('Something went wrong: ', error);
    }
  };

  useEffect(() => {
    if (user === null) {
      return;
    }
    const fetchLastOrder = async () => {
      try {
        const res = await fetch(`/api/user/last-order`, {
          credentials: 'include',
        });

        if (res.status === 200) {
          const data = await res.json();

          if (data.orderItems !== null) setOrder(data);
        }
      } catch (error) {
        console.log(`Something went wrong: ${error}`);
      }
    };

    fetchLastOrder();
  }, [user]);

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const dateObj = new Date(date);

    if (isNaN(dateObj)) return 'Invalid date';

    return dateObj.toLocaleDateString('en-IN', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (user === null) {
    return (
      <div className="bg-card border border-line rounded-xl p-12 text-center max-w-md mx-auto my-12 space-y-4">
        <p className="text-lg font-semibold text-red-600">
          User not logged in{' '}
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
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Left Card: Profile Details */}
      <div className="bg-card border border-line rounded-xl shadow-sm p-6 flex flex-col justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 pb-4 border-b border-line">
            <LuUser className="text-xl text-brand" />
            <h2 className="text-xl font-bold tracking-tight text-ink">Profile</h2>
          </div>

          <div className="divide-y divide-line mt-2">
            {/* Username Row */}
            <div className="py-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted">Username</p>
                <p className="text-base font-medium text-ink mt-0.5">{user?.username}</p>
              </div>
              <abbr title="Edit" className="no-underline">
                <button
                  type="button"
                  className="p-2 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer transition-colors"
                >
                  <LuPen className="text-base" />
                </button>
              </abbr>
            </div>

            {/* Password Row */}
            <div className="py-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted">Password</p>
                <p className="text-base font-medium text-ink mt-0.5">••••••••</p>
              </div>
              <abbr title="Edit" className="no-underline">
                <button
                  type="button"
                  className="p-2 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer transition-colors"
                >
                  <LuPen className="text-base" />
                </button>
              </abbr>
            </div>

            {/* Email Row */}
            <div className="py-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted">Email</p>
                <p className="text-base font-medium text-ink mt-0.5">{user?.email}</p>
              </div>
              <abbr title="Edit" className="no-underline">
                <button
                  type="button"
                  className="p-2 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer transition-colors"
                >
                  <LuPen className="text-base" />
                </button>
              </abbr>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <div className="pt-4 border-t border-line">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-md border border-red-200 bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 cursor-pointer transition-colors"
          >
            <LuLogOut className="text-base" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Right Card: Last Order */}
      <div className="bg-card border border-line rounded-xl shadow-sm p-6 flex flex-col">
        <div className="pb-4 border-b border-line">
          <h2 className="text-xl font-bold tracking-tight text-ink">Last Order</h2>
        </div>

        <div className="flex-1 flex flex-col justify-center mt-4">
          {order.length === 0 ? (
            <div className="bg-page border border-line rounded-lg p-8 text-center">
              <p className="text-sm text-muted">No orders yet!</p>
            </div>
          ) : (
            <div className="bg-page border border-line rounded-xl p-5 space-y-4">
              {/* Order Header */}
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div>
                  <span className="text-xs font-medium text-muted">Order ID: #{order.id}</span>
                  <p className="text-xs text-muted mt-0.5">
                    {formatDate(order.createdAt)} · {order.username}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    order.status === 'DELIVERED'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : order.status === 'CANCELED'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-blue-50 text-brand border border-blue-200'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Products
                </h3>
                <div className="bg-card border border-line rounded-lg p-3 space-y-2">
                  {order.orderItems.map((i) => (
                    <div key={i.id} className="flex items-center justify-between text-sm gap-2">
                      <div className="flex items-center gap-2 min-w-0">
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

              {/* Total Price */}
              <div className="flex items-center justify-between pt-3 border-t border-line">
                <span className="text-sm text-muted">Total price</span>
                <span className="text-base font-bold text-ink">{formatINR(order.totalPrice)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
