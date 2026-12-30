import React, { useState } from 'react';
import { useAuth } from '../Context/useAuth';
import { formatINR } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';
import { orderProduct } from '../Service/cartService';

const ProductCard = ({ products, quantities, setQuantities, isResult }) => {
  const { user } = useAuth();

  const [isDisable, setIsDisable] = useState(false);
  const [overlay, setOverlay] = useState(false);

  const navigate = useNavigate();

  const updateQuantity = (productId, value, stock) => {
    const qty = Math.max(1, Math.min(stock, Number(value)));

    setQuantities((prev) => ({
      ...prev,
      [productId]: qty,
    }));
  };

  const handleOrder = async (product, quantity) => {
    if (user === null) {
      setIsDisable(true);
      setOverlay(true);
      console.log('User not logged in');
      return;
    }

    setIsDisable(true);

    try {
      await orderProduct(product.id, quantity);
    } catch (error) {
      console.log('Something went wrong', error);
    } finally {
      setIsDisable(false);
    }
  };

  const isResultCheck = (product) => {
    if (isResult) return true;

    return product?.stock > 0;
  };

  return products?.length === 0 ? (
    <i className="text-muted text-sm">No products yet!</i>
  ) : (
    products.map(
      (product) =>
        isResultCheck(product) && ( // Ensure 0 stock product won't show on home page, this may change to make them have a visual indicator that this item is out of stock, but still appear.
          <React.Fragment key={product.id}>
            {/* Overlay on screen to redirect users to login screen */}
            {overlay && (
              <div className="bg-ink/40 flex items-center justify-center fixed inset-0 z-50 px-4">
                <div className="bg-card border border-line rounded-xl w-full max-w-sm p-6 shadow-lg flex flex-col justify-center gap-6">
                  <p className="text-ink text-lg font-semibold text-center">Login to continue!</p>
                  <div className="flex justify-center gap-3">
                    <button
                      className="bg-brand hover:bg-brand-hover text-inverse font-medium h-10 w-full rounded-md cursor-pointer transition-colors"
                      onClick={() => {
                        navigate('/login');
                      }}
                    >
                      Login
                    </button>
                    <button
                      className="bg-page hover:bg-line/60 text-ink border border-line font-medium h-10 w-full rounded-md cursor-pointer transition-colors"
                      onClick={() => {
                        setIsDisable(false);
                        setOverlay(false);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="w-64 bg-card border border-line text-ink rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col justify-between gap-4">
              {/* Product Details */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted bg-page border border-line px-2 py-0.5 rounded-full truncate">
                    {product.categoryName}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      product.stock < 25 ? 'text-red-600' : 'text-emerald-600'
                    }`}
                  >
                    {product.stock} in stock
                  </span>
                </div>

                <h2 className="text-base font-bold text-ink pt-1 line-clamp-1">{product.name}</h2>
                <p className="text-sm text-muted line-clamp-2">{product.description}</p>
                <p className="text-lg font-bold text-ink pt-1">{formatINR(product.price)}</p>
              </div>

              {/* Quantity & Action */}
              <div className="space-y-2.5 pt-2 border-t border-line">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">Qty</span>
                  <div className="flex items-center border border-line rounded-md bg-page">
                    <button
                      onClick={() =>
                        updateQuantity(product.id, quantities[product.id] - 1, product.stock)
                      }
                      className="px-2.5 py-1 text-ink font-medium hover:bg-line/50 rounded-l-md cursor-pointer transition-colors"
                    >
                      -
                    </button>

                    <input
                      type="number"
                      value={quantities[product.id] || 1}
                      min={1}
                      max={product.stock}
                      onChange={(e) => updateQuantity(product.id, e.target.value, product.stock)}
                      className="w-12 text-center text-sm font-medium text-ink bg-transparent outline-none no-spinner"
                    />

                    <button
                      onClick={() =>
                        updateQuantity(product.id, quantities[product.id] + 1, product.stock)
                      }
                      className="px-2.5 py-1 text-ink font-medium hover:bg-line/50 rounded-r-md cursor-pointer transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  disabled={isDisable}
                  onClick={() => {
                    handleOrder(product, quantities[product.id]);
                  }}
                  className="w-full py-2 bg-brand hover:bg-brand-hover text-inverse text-sm font-medium rounded-md cursor-pointer transition-colors disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isDisable ? 'Processing....' : 'Add to cart'}
                </button>
              </div>
            </div>
          </React.Fragment>
        )
    )
  );
};

export default ProductCard;
