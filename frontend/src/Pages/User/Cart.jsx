import { useEffect, useState } from 'react';
import { formatINR } from '../../utils/formatters';
import { useAuth } from '../../Context/useAuth';
import { LuTrash2 } from 'react-icons/lu';

const Cart = () => {
  const { user } = useAuth();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [disable, setDisable] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [cartVersion, setCartVersion] = useState(0);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch('/api/cart', {
          credentials: 'include',
        });

        if (!res.ok) {
          if (res.status === 401) {
            setError('User not logged in');
          } else if (res.status === 403) {
            setError('Access denied');
          }
          return;
        }

        const data = await res.json();
        setDisable(data.items.length === 0);
        setCart(data.items);
      } catch (error) {
        setError(`Something went wrong ${error}`);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [cartVersion]);

  // Update cart version
  const updateCartVersion = () => {
    setCartVersion((prev) => prev + 1);
  };

  // 1. PURE FRONTEND: Grand Total Calculation
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // 2. BACKEND REQUIRED: Update Quantity (- / +)
  const handleUpdateQty = async (productId, newQty) => {
    if (newQty < 1) return;
    setUpdatingId(productId);

    try {
      // TODO: Match this URL, method (PATCH/PUT), and body to your backend controller
      const res = await fetch(`/api/cart/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQty }),
        credentials: 'include',
      });

      if (!res.ok) {
        console.log('Failed to update quantity', res.status, res.statusText);
        return;
      }

      updateCartVersion();
    } catch (error) {
      console.log('Error updating quantity:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  // 3. BACKEND REQUIRED: Remove Single Item
  const handleRemoveItem = async (productId) => {
    setUpdatingId(productId);

    try {
      // TODO: Match this URL and method (DELETE) to your backend controller
      const res = await fetch(`/api/cart/${productId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        console.log('Failed to remove item', res.status, res.statusText);
        return;
      }

      updateCartVersion();
    } catch (error) {
      console.log('Error removing item:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePlaceOrder = () => {
    if (disable) return;
    setIsProcessing(true);
  };

  const handleOrder = async () => {
    if (user === null) {
      setDisable(true);
      console.log('User not logged in');
      return;
    }

    setDisable(true);

    try {
      const res = await fetch('/api/user/order/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!res.ok) {
        console.log('Something went wrong while sending order', res.status, res.statusText);
        return;
      }

      console.log(await res.text());
    } catch (error) {
      console.log('Something went wrong', error);
    } finally {
      setIsProcessing(false);
      updateCartVersion();
    }
  };

  const handleClearCart = async () => {
    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!res.ok) {
        console.log('Something went wrong while sending order', res.status, res.statusText);
        return;
      }

      setDisable(true);
    } catch (error) {
      console.log(`Something went wrong ${error}`);
    } finally {
      updateCartVersion();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar + Grand Total */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-line rounded-xl p-4 sm:p-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink">Cart Items</h2>
          {!disable && (
            <p className="text-sm text-muted mt-0.5">
              Total: <span className="font-bold text-ink">{formatINR(cartTotal)}</span>
            </p>
          )}
        </div>

        {!disable && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleClearCart}
              className="px-4 py-2 rounded-md border border-red-200 bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 cursor-pointer transition-colors"
            >
              Clear cart
            </button>
            <button
              onClick={handlePlaceOrder}
              className="px-5 py-2 rounded-md bg-brand hover:bg-brand-hover text-inverse text-sm font-medium cursor-pointer transition-colors"
            >
              Order ({formatINR(cartTotal)})
            </button>
          </div>
        )}
      </div>

      {/* Cart Items Grid */}
      {loading && cart.length === 0 ? (
        <div className="flex justify-center py-20">
          <div className="loader"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      ) : cart.length === 0 ? (
        <div className="bg-card border border-line rounded-xl p-12 text-center">
          <p className="text-muted text-sm">No products added yet!</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-6">
          {cart.map((item) => (
            <div
              key={item.productId}
              className="w-full sm:w-64 bg-card border border-line text-ink rounded-xl shadow-sm p-5 flex flex-col justify-between gap-4"
            >
              {/* Title + Remove Icon */}
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold text-ink line-clamp-1">{item.productName}</h3>
                <button
                  type="button"
                  disabled={updatingId === item.productId}
                  onClick={() => handleRemoveItem(item.productId)}
                  aria-label="Remove item"
                  className="text-muted hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <LuTrash2 className="text-base" />
                </button>
              </div>

              {/* Unit Price & Item Subtotal */}
              <div className="space-y-1 pt-2 border-t border-line text-sm">
                <p className="text-muted flex justify-between">
                  <span>Unit price</span>
                  <span className="font-medium text-ink">{formatINR(item.price)}</span>
                </p>
                <p className="text-muted flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-ink">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </p>
              </div>

              {/* Quantity Stepper (- / +) */}
              <div className="flex items-center justify-between pt-2 border-t border-line">
                <span className="text-xs font-medium text-muted">Qty</span>
                <div className="flex items-center border border-line rounded-md bg-page">
                  <button
                    type="button"
                    disabled={item.quantity <= 1 || updatingId === item.productId}
                    onClick={() => handleUpdateQty(item.productId, item.quantity - 1)}
                    className="px-2.5 py-1 text-ink font-medium hover:bg-line/50 rounded-l-md cursor-pointer transition-colors disabled:opacity-40 disabled:pointer-events-none"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-sm font-medium text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={updatingId === item.productId}
                    onClick={() => handleUpdateQty(item.productId, item.quantity + 1)}
                    className="px-2.5 py-1 text-ink font-medium hover:bg-line/50 rounded-r-md cursor-pointer transition-colors disabled:opacity-40 disabled:pointer-events-none"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-card border border-line p-6 text-ink shadow-xl">
            {user === null ? (
              <>
                <p className="text-lg font-semibold text-ink">Please login first!</p>

                <button
                  onClick={() => {
                    setIsProcessing(false);
                  }}
                  className="mt-5 w-full rounded-md bg-brand hover:bg-brand-hover text-inverse py-2.5 text-sm font-medium cursor-pointer transition-colors"
                >
                  Ok
                </button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-ink">Order confirmation!</h3>
                <p className="text-sm text-muted mt-1">
                  Confirm order for <strong className="text-ink">{formatINR(cartTotal)}</strong>?
                </p>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => handleOrder()}
                    className="w-full rounded-md bg-brand hover:bg-brand-hover text-inverse py-2.5 text-sm font-medium cursor-pointer transition-colors"
                  >
                    Confirm
                  </button>

                  <button
                    onClick={() => {
                      setIsProcessing(false);
                    }}
                    className="w-full rounded-md bg-page hover:bg-line/60 text-ink border border-line py-2.5 text-sm font-medium cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
