import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import PopupModal from '../components/PopupModal';
import {
  clearHotelStatus,
  clearSelectedHotel,
  deleteHotel,
  fetchHotelById,
} from '../redux/hotelSlice';

// Fix Leaflet default marker icons when bundling with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const API_BASE_URL = 'http://localhost:5000';

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='540' viewBox='0 0 900 540'%3E%3Crect width='900' height='540' fill='%23eef1f5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-family='Arial,sans-serif' font-size='22'%3ENo Hotel Image Available%3C/text%3E%3C/svg%3E";

function HotelDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const [geoMessage, setGeoMessage] = useState('');
  const [deletedPopupOpen, setDeletedPopupOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const { selectedHotel, loading, error, successMessage } = useSelector(
    (state) => state.hotels
  );

  useEffect(() => {
    setImgError(false);
    dispatch(clearHotelStatus());
    dispatch(fetchHotelById(id));

    return () => {
      dispatch(clearSelectedHotel());
      dispatch(clearHotelStatus());
    };
  }, [dispatch, id]);

  // Initialize Leaflet map when hotel coordinates are available
  useEffect(() => {
    if (!selectedHotel || !mapContainerRef.current) {
      return undefined;
    }

    const lat = Number(selectedHotel.latitude);
    const lng = Number(selectedHotel.longitude);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return undefined;
    }

    const map = L.map(mapContainerRef.current).setView([lat, lng], 14);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    L.marker([lat, lng])
      .addTo(map)
      .bindPopup(
        `<strong>${selectedHotel.title}</strong><br />₹${Number(selectedHotel.price).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} / night`
      )
      .openPopup();

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [selectedHotel]);

  const handleShowMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation is not supported by your browser.');
      return;
    }

    setGeoMessage('Finding your location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        if (mapInstanceRef.current && selectedHotel) {
          const hotelLat = Number(selectedHotel.latitude);
          const hotelLng = Number(selectedHotel.longitude);

          L.circleMarker([userLat, userLng], {
            radius: 8,
            color: '#166534',
            fillColor: '#22c55e',
            fillOpacity: 0.9,
          })
            .addTo(mapInstanceRef.current)
            .bindPopup('Your Current Location')
            .openPopup();

          const bounds = L.latLngBounds([
            [hotelLat, hotelLng],
            [userLat, userLng],
          ]);
          mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40] });
        }

        setGeoMessage(
          `Your location: ${userLat.toFixed(4)}, ${userLng.toFixed(4)}`
        );
      },
      () => {
        setGeoMessage('Unable to access your location. Please allow location permission.');
      }
    );
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this hotel?');
    if (!confirmed) {
      return;
    }

    const resultAction = await dispatch(deleteHotel(id));
    if (deleteHotel.fulfilled.match(resultAction)) {
      setDeletedPopupOpen(true);
    }
  };

  const handleCloseDeletedPopup = () => {
    setDeletedPopupOpen(false);
    dispatch(clearHotelStatus());
    navigate('/');
  };

  const imageUrl =
    !imgError && selectedHotel && selectedHotel.image
      ? selectedHotel.image.startsWith('http')
        ? selectedHotel.image
        : `${API_BASE_URL}${selectedHotel.image}`
      : FALLBACK_IMAGE;

  return (
    <>
      <Helmet>
        <title>
          {selectedHotel ? `${selectedHotel.title} | StayFinder` : 'Hotel Details | StayFinder'}
        </title>
        <meta
          name="description"
          content={
            selectedHotel
              ? selectedHotel.description.slice(0, 150)
              : 'View hotel details and map location.'
          }
        />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/">Hotels</Link>
            <span>/</span>
            <span>{selectedHotel ? selectedHotel.title : `Hotel #${id}`}</span>
          </div>
          <h1 className="page-title">
            {selectedHotel ? selectedHotel.title : 'Hotel Details'}
          </h1>
          {selectedHotel && (
            <p className="page-subtitle">
              Coordinates: {Number(selectedHotel.latitude).toFixed(4)},{' '}
              {Number(selectedHotel.longitude).toFixed(4)}
            </p>
          )}
        </div>
      </section>

      <main className="container page-content">
        {loading && !deletedPopupOpen && (
          <div className="status-box">Loading hotel details...</div>
        )}

        {!loading && error && (
          <div className="status-box status-error">
            <p>{error}</p>
            <div className="status-box-action">
              <Link to="/" className="btn btn-outline">
                Back to Hotels
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && selectedHotel && (
          <>
            <div className="detail-grid">
              <div className="detail-main">
                <div className="detail-image-frame">
                  <img
                    src={imageUrl}
                    alt={`${selectedHotel.title} hotel`}
                    className="detail-image"
                    onError={() => setImgError(true)}
                  />
                </div>

                <div className="detail-description-card">
                  <h2 className="detail-section-heading">About This Hotel</h2>
                  <p className="detail-description">{selectedHotel.description}</p>
                </div>
              </div>

              <aside className="detail-summary-card">
                <h2 className="detail-title">{selectedHotel.title}</h2>

                <div className="detail-price-box">
                  <span className="detail-price-label">Nightly Rate</span>
                  <p className="detail-price">
                    ₹{Number(selectedHotel.price).toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    <span>/ night</span>
                  </p>
                </div>

                <div className="detail-facts">
                  <div className="detail-fact-row">
                    <span className="detail-fact-label">Latitude</span>
                    <span className="detail-fact-value">
                      {Number(selectedHotel.latitude).toFixed(6)}
                    </span>
                  </div>
                  <div className="detail-fact-row">
                    <span className="detail-fact-label">Longitude</span>
                    <span className="detail-fact-value">
                      {Number(selectedHotel.longitude).toFixed(6)}
                    </span>
                  </div>
                </div>

                <div className="detail-actions">
                  <Link
                    to={`/edit-hotel/${selectedHotel.id}`}
                    className="btn btn-primary btn-full"
                  >
                    Edit Hotel
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-full"
                    onClick={handleDelete}
                  >
                    Delete Hotel
                  </button>
                  <Link to="/" className="btn btn-outline btn-full">
                    Back to Hotels
                  </Link>
                </div>
              </aside>
            </div>

            <section className="detail-map-card" aria-label="Hotel location map">
              <div className="map-header">
                <div>
                  <h3>Hotel Location</h3>
                  <p className="map-subtitle">
                    Latitude {selectedHotel.latitude}, Longitude {selectedHotel.longitude}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleShowMyLocation}
                >
                  Show My Location
                </button>
              </div>

              {geoMessage && <p className="geo-message">{geoMessage}</p>}

              <div ref={mapContainerRef} className="hotel-map" />
            </section>
          </>
        )}
      </main>

      <PopupModal
        isOpen={deletedPopupOpen}
        title="Hotel Deleted"
        message={successMessage || 'Hotel deleted successfully!'}
        onClose={handleCloseDeletedPopup}
      />
    </>
  );
}

export default HotelDetailPage;
