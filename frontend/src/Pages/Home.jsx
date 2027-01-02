import { useState, useEffect } from 'react';
import { LuSearch } from 'react-icons/lu';
import ProductCard from '../Components/ProductCard';
import { fetchProductsUser, handleProductSearch } from '../Service/productService';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [pageInfo, setPageInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);

  const [results, setResults] = useState([]);

  const [search, setSearch] = useState('');
  const [searchPage, setSearchPage] = useState(0);
  const [searchPageInfo, setSearchPageInfo] = useState({});
  const [searchQuantities, setSearchQuantities] = useState({});
  const [hasSearched, setHasSearched] = useState(false);
  const [searchedText, setSearchedText] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { initialQty, productRes } = await fetchProductsUser(page);
        setQuantities(initialQty);
        setProducts(productRes.content);
        setPageInfo({
          page: productRes.page,
          size: productRes.size,
          totalElements: productRes.totalElements,
          totalPages: productRes.totalPages,
        });
      } catch (error) {
        setError(`Something went wrong: ${error.message || error}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page]);

  const pageForward = () => {
    if (pageInfo.totalPages > page + 1) setPage(page + 1);
  };

  const pageBackward = () => {
    if (page !== 0) setPage(page - 1);
  };

  const fetchSearchPage = async (targetPage) => {
    if (!search.trim()) {
      setResults([]);
      return;
    }
    try {
      const { initialQty, productRes } = await handleProductSearch(search, targetPage);
      setSearchQuantities(initialQty);
      setResults(productRes.content);
      setSearchPageInfo({
        page: productRes.page,
        size: productRes.size,
        totalElements: productRes.totalElements,
        totalPages: productRes.totalPages,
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
      {/* Top Bar: Search + Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-line rounded-lg p-4">
        {/* Search Form */}
        <form onSubmit={handleSearch} className="flex w-full sm:max-w-md">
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
            name="search"
            placeholder="Search products..."
            className="flex-1 bg-page border border-line rounded-l-md px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-brand"
          />
          <button
            type="submit"
            className="bg-brand hover:bg-brand-hover text-inverse px-4 py-2 rounded-r-md transition-colors cursor-pointer flex items-center justify-center"
          >
            <LuSearch className="text-lg" />
          </button>
        </form>

        {/* Unified Pagination Controls */}
        {hasSearched
          ? searchPageInfo &&
            Object.keys(searchPageInfo).length > 0 && (
              <div className="flex items-center justify-between sm:justify-end gap-4 text-sm text-muted">
                <span>
                  Page <strong className="text-ink">{searchPageInfo.page + 1}</strong> of{' '}
                  <strong className="text-ink">{searchPageInfo.totalPages}</strong> (
                  {searchPageInfo.totalElements} items)
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={searchPageBackward}
                    disabled={searchPage === 0}
                    className="px-3 py-1.5 rounded-md border border-line bg-page text-ink font-medium hover:bg-line/50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    onClick={searchPageForward}
                    disabled={searchPageInfo.totalPages <= searchPage + 1}
                    className="px-3 py-1.5 rounded-md border border-line bg-page text-ink font-medium hover:bg-line/50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )
          : pageInfo &&
            Object.keys(pageInfo).length > 0 && (
              <div className="flex items-center justify-between sm:justify-end gap-4 text-sm text-muted">
                <span>
                  Page <strong className="text-ink">{pageInfo.page + 1}</strong> of{' '}
                  <strong className="text-ink">{pageInfo.totalPages}</strong> (
                  {pageInfo.totalElements} items)
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={pageBackward}
                    disabled={page === 0}
                    className="px-3 py-1.5 rounded-md border border-line bg-page text-ink font-medium hover:bg-line/50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    onClick={pageForward}
                    disabled={pageInfo.totalPages <= page + 1}
                    className="px-3 py-1.5 rounded-md border border-line bg-page text-ink font-medium hover:bg-line/50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="loader"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      ) : hasSearched && results.length === 0 ? (
        <div className="text-center py-16 bg-card border border-line rounded-lg">
          <p className="text-ink font-medium">No results found for "{searchedText}"</p>
          <p className="text-sm text-muted mt-1">
            Try checking your spelling or using different keywords.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <ProductCard
            products={hasSearched ? results : products}
            quantities={hasSearched ? searchQuantities : quantities}
            setQuantities={hasSearched ? setSearchQuantities : setQuantities}
            isResult={hasSearched}
          />
        </div>
      )}
    </div>
  );
};

export default Home;
