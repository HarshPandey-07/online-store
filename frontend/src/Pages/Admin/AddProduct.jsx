import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/useAuth';

const AddProduct = () => {
  const { user } = useAuth();

  const [productDetails, setProductDetails] = useState({
    name: '',
    description: '',
    categoryId: 0,
    price: 0,
    stock: 0,
  });
  const [disable, setDisable] = useState(false);

  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (user === null || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    const getCategories = async () => {
      try {
        const response = await fetch('/api/product/categories', {
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        }
      } catch (error) {
        console.log(`Error while fetching categories ${error}`);
      }
    };

    getCategories();
  }, [navigate, user]);

  const handleChange = (e) => {
    setProductDetails({ ...productDetails, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDisable(true);
    try {
      const res = await fetch('/api/admin/product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: productDetails.name,
          description: productDetails.description,
          categoryId: productDetails.categoryId,
          price: productDetails.price,
          stock: productDetails.stock,
        }),
        credentials: 'include',
      });

      if (res.ok) navigate('/admin/products');
    } catch (error) {
      console.log('Something went wrong', error);
    } finally {
      setDisable(false);
    }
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
    <div className="max-w-2xl mx-auto bg-card border border-line rounded-xl shadow-sm p-6 sm:p-8">
      <div className="pb-4 border-b border-line">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Add Product</h1>
        <p className="text-xs text-muted mt-1">Create a new product listing for StackShop</p>
      </div>

      <form
        onSubmit={(e) => {
          handleSubmit(e);
        }}
        className="mt-6 space-y-5"
      >
        {/* Name & Category Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Product Name</label>
            <input
              onChange={(e) => {
                handleChange(e);
              }}
              maxLength={30}
              required
              type="text"
              placeholder="e.g. Wireless Keyboard"
              name="name"
              className="w-full bg-page text-ink placeholder:text-muted text-sm rounded-md outline-none border border-line px-3 py-2 transition-colors focus:border-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Category</label>
            <select
              onChange={(e) => {
                handleChange(e);
              }}
              defaultValue=""
              required
              name="categoryId"
              className="w-full bg-page text-ink text-sm rounded-md outline-none border border-line px-3 py-2 transition-colors focus:border-brand cursor-pointer"
            >
              <option value="" disabled>
                Select category
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Description</label>
          <textarea
            onChange={(e) => {
              handleChange(e);
            }}
            maxLength={240}
            required
            rows={3}
            placeholder="Write a short product description (max 240 chars)..."
            name="description"
            className="w-full bg-page text-ink placeholder:text-muted text-sm rounded-md outline-none border border-line px-3 py-2 resize-none transition-colors focus:border-brand"
          />
        </div>

        {/* Price & Stock Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Price (₹)</label>
            <input
              onChange={(e) => {
                handleChange(e);
              }}
              min={0}
              type="number"
              required
              placeholder="0"
              name="price"
              className="no-spinner w-full bg-page text-ink placeholder:text-muted text-sm rounded-md outline-none border border-line px-3 py-2 transition-colors focus:border-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Stock Quantity</label>
            <input
              onChange={(e) => {
                handleChange(e);
              }}
              min={0}
              type="number"
              required
              placeholder="0"
              name="stock"
              className="no-spinner w-full bg-page text-ink placeholder:text-muted text-sm rounded-md outline-none border border-line px-3 py-2 transition-colors focus:border-brand"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-line">
          <button
            type="reset"
            className="px-4 py-2 rounded-md border border-line bg-page hover:bg-line/60 text-ink text-sm font-medium cursor-pointer transition-colors"
          >
            Reset
          </button>
          <button
            disabled={disable ? true : false}
            type="submit"
            className="px-6 py-2 rounded-md bg-brand hover:bg-brand-hover text-inverse text-sm font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:pointer-events-none"
          >
            {disable ? 'Adding...' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
