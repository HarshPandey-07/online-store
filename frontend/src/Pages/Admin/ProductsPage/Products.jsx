import { useState, useEffect } from 'react';
import ControlPanel from './ControlPanel';
import { LuSearch } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../Context/useAuth';
import { handleProductSearchAdmin } from '../../../Service/productService';
import Pagination from '../../../Components/Pagination';
import ProductCard from './ProductCard';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [pageInfo, setPageInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [productVersion, setProductVersion] = useState(1);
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
        <Pagination
          pageInfo={hasSearched ? searchPageInfo : pageInfo}
          page={hasSearched ? searchPage : page}
          onPrev={hasSearched ? searchPageBackward : pageBackward}
          onNext={hasSearched ? searchPageForward : pageForward}
        />

        {/* Search */}
        <div className="flex w-full sm:w-auto sm:ml-auto">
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
      <div className="w-full flex flex-wrap justify-start gap-6">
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
        ) : (
          <ProductCard products={hasSearched ? results : products} openControl={openControl} />
        )}
      </div>
    </div>
  );
};

export default Products;
