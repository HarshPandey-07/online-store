import { useState, useEffect } from 'react';
import ControlPanel from './ControlPanel';
import { LuEllipsisVertical, LuSearch } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../Context/useAuth';
import { handleProductSearchAdmin } from '../../../Service/productService';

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
  const [search, setSearch] = useState('');
  const [searchPage, setSearchPage] = useState(0);
  const [searchPageInfo, setSearchPageInfo] = useState({});
  const [hasSearched, setHasSearched] = useState(false);
  const [searchedText, setSearchedText] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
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

  const fetchSearchPage = async (targetPage) => {
    if (!search.trim()) {
      setResults([]);
      return;
    }
    try {
      const data = await handleProductSearchAdmin(search, targetPage);
      setResults(data.content);
      setSearchPageInfo({
        page: data.page,
        size: data.size,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
      });
      setHasSearched(true);
      setSearchedText(search);
    } catch (error) {
      console.error('Error: ', error);
    }
  };

  const handleSearch = async (e) => {
    e?.preventDefault();
    setSearchPage(0);
    fetchSearchPage(0);
  };

  const searchPageForward = () => {
    if (searchPageInfo.totalPages > searchPage + 1) {
      const nextPage = searchPage + 1;
      setSearchPage(nextPage);
      fetchSearchPage(nextPage);
    }
  };

  const searchPageBackward = () => {
    if (searchPage !== 0) {
      const nextPage = searchPage - 1;
      setSearchPage(nextPage);
      fetchSearchPage(nextPage);
    }
  };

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
        {/* Unified Pagination Controls */}
        {hasSearched
          ? searchPageInfo &&
            Object.keys(searchPageInfo).length > 0 && (
              <div className="flex items-center justify-between sm:justify-end gap-4 text-sm text-muted">
                <p>
                  {searchPageInfo.page + 1}-{searchPageInfo.totalPages} of{' '}
                  {searchPageInfo.totalElements} results, and size of {searchPageInfo.size}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={searchPageBackward}
                    className={`px-3 py-1.5 rounded-md border border-line bg-page text-brand font-medium cursor-pointer hover:bg-line/50 ${searchPage === 0 ? 'hidden' : ''}`}
                  >
                    Previous
                  </button>
                  <button
                    onClick={searchPageForward}
                    className={`px-3 py-1.5 rounded-md border border-line bg-page text-brand font-medium cursor-pointer hover:bg-line/50 ${searchPageInfo.totalPages === searchPage + 1 ? 'hidden' : ''}`}
                  >
                    Next
                  </button>
                </div>
              </div>
            )
          : pageInfo &&
            Object.keys(pageInfo).length > 0 && (
              <div className="flex items-center justify-between sm:justify-end gap-4 text-sm text-muted">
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
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value === '') {
                setSearchPage(0);
                setSearchPageInfo({});
                setResults([]);
                setHasSearched(false);
              }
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
        ) : hasSearched && results.length === 0 ? (
          <div className="w-full text-center py-16 bg-card border border-line rounded-lg">
            <p className="text-ink font-medium">No results found for "{searchedText}"</p>
            <p className="text-sm text-muted mt-1">
              Try checking your spelling or using different keywords.
            </p>
          </div>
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
