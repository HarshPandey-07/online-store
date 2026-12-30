import { useState } from 'react';
import { LuX } from 'react-icons/lu';

const ControlPanel = ({
  isControlOpen,
  setIsControlOpen,
  setProductVersion,
  selectedProduct,
  categories,
}) => {
  const [stocks, setStocks] = useState(0);

  const [productDetails, setProductDetails] = useState({
    name: selectedProduct.name,
    description: selectedProduct.description,
    categoryId: selectedProduct.categoryId,
    price: selectedProduct.price,
    stock: selectedProduct.stock,
  });
  const [disable, setDisable] = useState(false);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    setProductDetails({
      ...productDetails,
      [name]: type === 'number' ? Number(value) : value,
    });
  };

  const handleRefill = async (productID) => {
    if (stocks <= 0) return;

    try {
      const res = await fetch(`/api/admin/product/refill/${productID}?stocks=${stocks}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        console.log('Something went wrong: ', res.status, ' ', res.statusText);
        return;
      }
      setProductVersion((prev) => prev + 1);
      console.log(await res.text());
    } catch (error) {
      console.log('Something went wrong: ', error);
    }
  };

  const handleDelete = async (productID) => {
    try {
      const res = await fetch(`/api/admin/product/${productID}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        console.log('Something went wrong: ', res);
        return;
      }
      setProductVersion((prev) => prev + 1);
    } catch (error) {
      console.log('Something went wrong: ', error);
    }
  };

  const handleEdit = async (e, productID) => {
    e.preventDefault();
    setDisable(true);

    try {
      const res = await fetch(`/api/admin/product/${productID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productDetails),
        credentials: 'include',
      });

      if (res.ok) {
        setProductVersion((prev) => prev + 1);
        setIsControlOpen(false);
      }
    } catch (error) {
      console.log('Something went wrong: ', error);
    } finally {
      setDisable(false);
    }
  };

  return (
    <>
      {/* Dimmed Backdrop */}
      {isControlOpen && (
        <div
          onClick={() => setIsControlOpen(false)}
          className="fixed inset-0 z-50 bg-ink/40 transition-opacity"
        />
      )}

      {/* Right Slide-Over Drawer */}
      <aside
        onClick={() => {
          setIsControlOpen(false);
        }}
        className={`fixed top-0 right-0 z-50 h-full w-80 px-5 py-5 border-l border-line bg-card text-ink flex flex-col justify-between overflow-y-auto shadow-xl transition-transform duration-300 ease-in-out ${
          isControlOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Edit Product
              </span>
              <h3 className="text-base font-bold text-ink truncate max-w-52">
                {selectedProduct.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsControlOpen(false)}
              className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer transition-colors"
            >
              <LuX className="text-lg" />
            </button>
          </div>

          {/* Edit Details Form */}
          <form
            onClick={(e) => {
              e.stopPropagation();
            }}
            onSubmit={(e) => {
              handleEdit(e, selectedProduct.id);
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Name</label>
              <input
                onChange={(e) => {
                  handleChange(e);
                }}
                value={productDetails.name}
                maxLength={30}
                required
                type="text"
                placeholder="Name"
                name="name"
                className="w-full bg-page text-ink text-sm border border-line outline-none focus:border-brand px-3 py-1.5 rounded-md transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1">Category</label>
              <select
                onChange={(e) => {
                  handleChange(e);
                }}
                value={productDetails.categoryId}
                required
                name="categoryId"
                className="w-full bg-page text-ink text-sm border border-line outline-none focus:border-brand px-3 py-1.5 rounded-md transition-colors cursor-pointer"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1">Description</label>
              <textarea
                onChange={(e) => {
                  handleChange(e);
                }}
                value={productDetails.description}
                maxLength={240}
                required
                rows={3}
                placeholder="Description"
                name="description"
                className="w-full bg-page text-ink text-sm border resize-none border-line outline-none focus:border-brand px-3 py-1.5 rounded-md transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Price (₹)</label>
                <input
                  onChange={(e) => {
                    handleChange(e);
                  }}
                  value={productDetails.price}
                  min={0}
                  type="number"
                  required
                  placeholder="Price"
                  name="price"
                  className="w-full no-spinner bg-page text-ink text-sm border border-line outline-none focus:border-brand px-3 py-1.5 rounded-md transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">Stock</label>
                <input
                  onChange={(e) => {
                    handleChange(e);
                  }}
                  value={productDetails.stock}
                  min={0}
                  type="number"
                  required
                  placeholder="Stock"
                  name="stock"
                  className="w-full no-spinner bg-page text-ink text-sm border border-line outline-none focus:border-brand px-3 py-1.5 rounded-md transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={disable}
              className="w-full py-2 rounded-md bg-brand hover:bg-brand-hover text-inverse text-sm font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:pointer-events-none"
            >
              {disable ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          {/* Quick Stock Refill Section */}
          <div
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="pt-4 border-t border-line space-y-2.5"
          >
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Quick Refill Stock
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                onChange={(e) => {
                  setStocks(e.target.value);
                }}
                placeholder="Qty to add"
                className="flex-1 bg-page text-ink text-sm outline-none border border-line focus:border-brand px-3 py-1.5 rounded-md no-spinner"
              />
              <button
                type="button"
                onClick={() => {
                  handleRefill(selectedProduct.id);
                }}
                className="px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer transition-colors"
              >
                Refill
              </button>
            </div>
          </div>
        </div>

        {/* Danger Zone: Delete Product */}
        <div className="pt-4 mt-6 border-t border-line">
          <button
            type="button"
            onClick={() => {
              handleDelete(selectedProduct.id);
            }}
            className="w-full py-2 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium cursor-pointer transition-colors"
          >
            Delete Product
          </button>
        </div>
      </aside>
    </>
  );
};

export default ControlPanel;
