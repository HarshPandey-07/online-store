import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/useAuth';
import { formatINR } from '../../utils/formatters';

const Orders = () => {
  const [order, setOrder] = useState([]);
  const [pageInfo, setPageInfo] = useState({});
  const [page, setPage] = useState(0);
  const [isCompleted, setIsCompleted] = useState({});
  const [orderVersion, setOrderVersion] = useState(1);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user === null || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    const fetchAdminOrder = async () => {
      try {
        const res = await fetch(`/api/admin/order?page=${page}&size=4`, {
          credentials: 'include',
        });
        if (!res.ok) {
          console.log('Something went wrong');
          return;
        }
        const data = await res.json();
        setOrder(data.content);
        const orderState = {};

        data.content.forEach((item) => {
          orderState[item.id] = item.status === 'DELIVERED' || item.status === 'CANCELED';
        });

        setIsCompleted(orderState);
        setPageInfo({
          page: data.page,
          size: data.size,
          totalElements: data.totalElements,
          totalPages: data.totalPages,
        });
      } catch (error) {
        console.log('Something went wrong: ', error);
      }
    };

    fetchAdminOrder();
  }, [page, orderVersion, navigate, user]);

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
      setOrderVersion((prev) => prev + 1);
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
      setOrderVersion((prev) => prev + 1);
    } catch (error) {
      console.log('Something went wrong: ', error);
      setIsCompleted((prev) => ({
        ...prev,
        [id]: false,
      }));
    }
  };

  const pageForward = () => {
    if (pageInfo.totalPages > page) setPage(page + 1);
  };
  const pageBackward = () => {
    if (page !== 0) setPage(page - 1);
  };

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
      {/* Header Bar & Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-line rounded-xl p-4 sm:p-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink">Manage Orders</h2>
          <p className="text-xs text-muted mt-0.5">Review, fulfill, or cancel customer orders</p>
        </div>

        {!pageInfo || Object.keys(pageInfo).length === 0 ? (
          <i className="text-sm text-muted">No items</i>
        ) : (
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 text-sm text-muted">
            <p>
              {pageInfo.page + 1}-{pageInfo.totalPages} of {pageInfo.totalElements} results, and
              size of {pageInfo.size}
            </p>
            <div className="flex gap-2">
              <button
                onClick={pageBackward}
                className={`px-3 py-1.5 rounded-md border border-line bg-page text-brand font-medium cursor-pointer hover:bg-line/50 ${page === 0 ? 'hidden' : ''}`}
              >
                Previous
              </button>
              <button
                onClick={pageForward}
                className={`px-3 py-1.5 rounded-md border border-line bg-page text-brand font-medium cursor-pointer hover:bg-line/50 ${pageInfo.totalPages === page + 1 ? 'hidden' : ''}`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Orders Grid */}
      {order.length === 0 ? (
        <div className="bg-card border border-line rounded-xl p-12 text-center">
          <p className="text-muted text-sm">No orders yet!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {order.map((item) => (
            <div
              key={item.id}
              className="bg-card border border-line text-ink rounded-xl shadow-sm p-5 flex flex-col justify-between gap-4"
            >
              {/* Top Row: ID & Cancel Button */}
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
                  className={`px-3 py-1 rounded-md border border-red-200 bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 cursor-pointer transition-colors ${isCompleted[item.id] && 'hidden'}`}
                >
                  Cancel
                </button>
              </div>

              {/* Products List */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Products
                </h3>
                <div className="bg-page border border-line rounded-lg p-3 space-y-2">
                  {item.orderItems.map((i) => (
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

              {/* Bottom Row: Status, Total Price, & Delivered Action */}
              <div className="space-y-3 pt-3 border-t border-line">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      item.status === 'DELIVERED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : item.status === 'CANCELED'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-blue-50 text-brand border border-blue-200'
                    }`}
                  >
                    {item.status}
                  </span>

                  <p className="text-sm text-muted">
                    Total:{' '}
                    <span className="text-base font-bold text-ink">
                      {formatINR(item.totalPrice)}
                    </span>
                  </p>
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
  );
};

export default Orders;
