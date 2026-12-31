import { useState, useEffect } from 'react';
import ControlPanel from './ControlPanel';
import { LuEllipsisVertical, LuSearch } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../Context/useAuth';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [pageInfo, setPageInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [productVersion, setProductVersion] = useState(1); // To keep product list up-to-date I'm using this method, for now
  const [categories, setCategories] = useState([]);

  const [isControlOpen, setIsControlOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState({});

  const [results, setResults] = useState([]);
  const [search, setSearch] = useState({
    keyword: '',
  });

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user === null || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/product?page=${page}&size=10`);
        if (res.ok) {
          const data = await res.json();

          setProducts(data.content);
          setPageInfo({
            page: data.page,
            size: data.size,
            totalElements: data.totalElements,
            totalPages: data.totalPages,
          });
        }
      } catch (error) {
        setError(`Something went wrong ${error}`);
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    const getCategories = async () => {
      const response = await fetch('/api/product/categories', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    };

    getCategories();
    fetchData();
  }, [page, productVersion, navigate, user]);

  const pageForward = (e) => {
    e.preventDefault();
    if (pageInfo.totalPages > page) setPage(page + 1);
  };
  const pageBackward = (e) => {
    e.preventDefault();
    if (page !== 0) setPage(page - 1);
  };

  const openControl = (product) => {
    setIsControlOpen(true);
    setSelectedProduct(product);
  };

  const handleSearch = async () => {
    if (search.keyword === null || search.keyword === '') return;

    try {
      const res = await fetch(`/api/product/search?keyword=${search.keyword}`);
      if (!res.ok) {
        console.log('Something went wrong: ', res.statusText);
        return;
      }
      const data = await res.json();

      setResults(data);
    } catch (error) {
      console.log('Error: ', error);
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
    <div className="space-y-6">
      <ControlPanel
        key={selectedProduct.id}
        isControlOpen={isControlOpen}
        setIsControlOpen={setIsControlOpen}
        setProductVersion={setProductVersion}
        selectedProduct={selectedProduct}
        categories={categories}
      />

      {/* Top Bar: Pagination + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-line rounded-xl p-4">
        {/* Pagination */}
        {!pageInfo || Object.keys(pageInfo).length === 0 ? (
          <i className="text-sm text-muted">No items</i>
        ) : (
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-4 text-sm text-muted">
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

        {/* Search */}
        <div className="flex w-full sm:w-auto">
          <input
            onChange={(e) => {
              setSearch({ ...search, [e.target.name]: e.target.value });
            }}
            type="search"
            name="keyword"
            placeholder="Search products..."
            className="flex-1 sm:w-64 bg-page border border-line rounded-l-md text-ink placeholder:text-muted py-1.5 px-3 text-sm outline-none focus:border-brand"
          />
          <button
            onClick={() => {
              handleSearch();
            }}
            className="px-3.5 py-1.5 bg-brand hover:bg-brand-hover text-inverse rounded-r-md cursor-pointer transition-colors flex items-center justify-center"
          >
            <LuSearch className="text-lg" />
          </button>
        </div>
      </div>

      {/* Products Grid */}
      <div className="w-full flex flex-wrap justify-center gap-6">
        {loading ? (
          <div className="loader"></div>
        ) : error ? (
          <p className="text-red-600 text-sm">{error}</p>
        ) : results.length !== 0 ? (
          results.map((product) => (
            <div
              key={product?.id}
              className="w-64 bg-card border border-line text-ink rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted bg-page border border-line px-2 py-0.5 rounded-full truncate">
                    {product?.categoryName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      openControl(product);
                    }}
                    aria-label="Edit product"
                    className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer transition-colors"
                  >
                    <LuEllipsisVertical className="text-base" />
                  </button>
                </div>

                <h2 className="text-base font-bold text-ink pt-1 line-clamp-1">{product?.name}</h2>
                <p className="text-sm text-muted line-clamp-2">{product?.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-line">
                <p className="text-base font-bold text-ink">₹{product?.price}</p>
                <p
                  className={`text-xs font-medium ${
                    product?.stock < 25 ? 'text-red-600' : 'text-emerald-600'
                  }`}
                >
                  {product?.stock} in stock
                </p>
              </div>
            </div>
          ))
        ) : products.length === 0 ? (
          <i className="text-muted text-sm">No products yet!</i>
        ) : (
          products.map((product) => (
            <div
              key={product?.id}
              className="w-64 bg-card border border-line text-ink rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted bg-page border border-line px-2 py-0.5 rounded-full truncate">
                    {product?.categoryName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      openControl(product);
                    }}
                    aria-label="Edit product"
                    className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-page cursor-pointer transition-colors"
                  >
                    <LuEllipsisVertical className="text-base" />
                  </button>
                </div>

                <h2 className="text-base font-bold text-ink pt-1 line-clamp-1">{product?.name}</h2>
                <p className="text-sm text-muted line-clamp-2">{product?.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-line">
                <p className="text-base font-bold text-ink">₹{product?.price}</p>
                <p
                  className={`text-xs font-medium ${
                    product?.stock < 25 ? 'text-red-600' : 'text-emerald-600'
                  }`}
                >
                  {product?.stock} in stock
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Products;
