import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import HotelCard from '../components/HotelCard';
import Pagination from '../components/Pagination';
import PopupModal from '../components/PopupModal';
import { clearHotelStatus, deleteHotel, fetchHotels } from '../redux/hotelSlice';

const ITEMS_PER_PAGE = 6;

function HotelListPage({
  searchInput,
  searchQuery,
  resetCount,
  onSearchChange,
  onSearchSubmit,
  onResetSearch,
}) {
  const dispatch = useDispatch();
  const { hotels, total, loading, error, successMessage } = useSelector(
    (state) => state.hotels
  );

  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');
  const [filterError, setFilterError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deletedPopupOpen, setDeletedPopupOpen] = useState(false);

  // Reset back to page 1 when the search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Clear local price filters when Home reset is triggered
  useEffect(() => {
    if (resetCount > 0) {
      setMinPriceInput('');
      setMaxPriceInput('');
      setAppliedMinPrice('');
      setAppliedMaxPrice('');
      setFilterError('');
      setCurrentPage(1);
    }
  }, [resetCount]);

  // Fetch hotels whenever search, applied price filters, or current page changes
  useEffect(() => {
    const offset = (currentPage - 1) * ITEMS_PER_PAGE;
    const params = {
      limit: ITEMS_PER_PAGE,
      offset,
    };

    if (searchQuery) {
      params.search = searchQuery;
    }

    if (appliedMinPrice !== '') {
      params.minPrice = appliedMinPrice;
    }

    if (appliedMaxPrice !== '') {
      params.maxPrice = appliedMaxPrice;
    }

    dispatch(fetchHotels(params));
  }, [dispatch, searchQuery, appliedMinPrice, appliedMaxPrice, currentPage]);

  const handleApplyFilter = (e) => {
    e.preventDefault();

    if (
      minPriceInput !== '' &&
      maxPriceInput !== '' &&
      Number(minPriceInput) > Number(maxPriceInput)
    ) {
      setFilterError('Minimum price cannot be greater than maximum price.');
      return;
    }

    setFilterError('');
    if (onSearchSubmit) {
      onSearchSubmit();
    }
    setAppliedMinPrice(minPriceInput);
    setAppliedMaxPrice(maxPriceInput);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    setAppliedMinPrice('');
    setAppliedMaxPrice('');
    setFilterError('');
    setCurrentPage(1);
    if (onResetSearch) {
      onResetSearch();
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this hotel?');
    if (!confirmed) {
      return;
    }

    const resultAction = await dispatch(deleteHotel(id));
    if (deleteHotel.fulfilled.match(resultAction)) {
      setDeletedPopupOpen(true);

      if (hotels.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        const offset = (currentPage - 1) * ITEMS_PER_PAGE;
        dispatch(
          fetchHotels({
            limit: ITEMS_PER_PAGE,
            offset,
            search: searchQuery || undefined,
            minPrice: appliedMinPrice || undefined,
            maxPrice: appliedMaxPrice || undefined,
          })
        );
      }
    }
  };

  const handleClosePopup = () => {
    setDeletedPopupOpen(false);
    dispatch(clearHotelStatus());
  };

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  const hasActiveFilters = Boolean(
    searchQuery || appliedMinPrice !== '' || appliedMaxPrice !== ''
  );

  return (
    <>
      <Helmet>
        <title>Hotels | StayFinder</title>
        <meta
          name="description"
          content="Browse hotels, filter by price range, search by title, and explore hotel locations."
        />
      </Helmet>

      <section className="page-header">
        <div className="container page-header-row">
          <div>
            <h1 className="page-title">Available Hotels</h1>
            <p className="page-subtitle">
              Browse verified stays, compare nightly rates, and view property locations.
            </p>
          </div>
          <Link to="/add-hotel" className="btn btn-primary">
            Add New Hotel
          </Link>
        </div>
      </section>

      <main id="hotels-list" className="container page-content">
        <section className="search-filter-card" aria-label="Search and price filters">
          <form className="search-filter-form" onSubmit={handleApplyFilter}>
            <div className="filter-field filter-field-search">
              <label htmlFor="hotelSearch">Search Hotels</label>
              <input
                id="hotelSearch"
                type="text"
                placeholder="Search by hotel name..."
                value={searchInput}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="minPrice">Min Price (₹)</label>
              <input
                id="minPrice"
                type="number"
                min="0"
                placeholder="0"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="maxPrice">Max Price (₹)</label>
              <input
                id="maxPrice"
                type="number"
                min="0"
                placeholder="Any"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
              />
            </div>

            <div className="filter-buttons">
              <button type="submit" className="btn btn-primary">
                Search
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>
          </form>

          {filterError && <p className="filter-error-text">{filterError}</p>}
        </section>

        <div className="results-toolbar">
          <div className="results-summary">
            <span className="results-count">
              {total} {total === 1 ? 'hotel' : 'hotels'} found
            </span>
            {searchQuery && (
              <span className="filter-tag">Search: &ldquo;{searchQuery}&rdquo;</span>
            )}
            {(appliedMinPrice !== '' || appliedMaxPrice !== '') && (
              <span className="filter-tag">
                Price: ₹{appliedMinPrice || '0'} &ndash;{' '}
                {appliedMaxPrice ? `₹${appliedMaxPrice}` : 'Any'}
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="clear-filters-btn"
              onClick={handleResetFilters}
            >
              Clear all filters
            </button>
          )}
        </div>

        {loading && <div className="status-box">Loading hotels...</div>}

        {!loading && error && (
          <div className="status-box status-error">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && hotels.length === 0 && (
          <div className="status-box">
            <p>
              {hasActiveFilters
                ? 'No hotels match your current search or price filters.'
                : 'No hotels have been listed yet.'}
            </p>
            {!hasActiveFilters && (
              <div className="status-box-action">
                <Link to="/add-hotel" className="btn btn-primary">
                  Add First Hotel
                </Link>
              </div>
            )}
          </div>
        )}

        {!loading && !error && hotels.length > 0 && (
          <div className="hotel-grid">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} onDelete={handleDelete} />
            ))}
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </main>

      <PopupModal
        isOpen={deletedPopupOpen}
        title="Hotel Deleted"
        message={successMessage || 'Hotel deleted successfully!'}
        onClose={handleClosePopup}
      />
    </>
  );
}

export default HotelListPage;
