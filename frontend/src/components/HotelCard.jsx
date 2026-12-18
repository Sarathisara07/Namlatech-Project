import { useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:5000';

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='400' viewBox='0 0 640 400'%3E%3Crect width='640' height='400' fill='%23eef1f5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-family='Arial,sans-serif' font-size='18'%3ENo Hotel Image%3C/text%3E%3C/svg%3E";

function HotelCard({ hotel, onDelete }) {
  const [imgError, setImgError] = useState(false);

  const imageUrl =
    !imgError && hotel.image
      ? hotel.image.startsWith('http')
        ? hotel.image
        : `${API_BASE_URL}${hotel.image}`
      : FALLBACK_IMAGE;

  return (
    <article className="hotel-card">
      <Link to={`/hotels/${hotel.id}`} className="hotel-card-media">
        <img
          src={imageUrl}
          alt={`${hotel.title} hotel`}
          className="hotel-card-img"
          onError={() => setImgError(true)}
        />
      </Link>

      <div className="hotel-card-body">
        <Link to={`/hotels/${hotel.id}`} className="hotel-card-title-link">
          <h3 className="hotel-card-title">{hotel.title}</h3>
        </Link>

        <div className="hotel-card-location">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>
            {Number(hotel.latitude).toFixed(4)}, {Number(hotel.longitude).toFixed(4)}
          </span>
        </div>

        <p className="hotel-card-desc">{hotel.description}</p>

        <div className="hotel-card-footer">
          <div className="hotel-card-price-row">
            <div className="hotel-card-price">
              ₹{Number(hotel.price).toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              <span> / night</span>
            </div>
            <Link to={`/hotels/${hotel.id}`} className="hotel-card-details-link">
              View Details
            </Link>
          </div>

          <div className="hotel-card-actions">
            <Link to={`/edit-hotel/${hotel.id}`} className="btn btn-outline btn-sm">
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(hotel.id)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default HotelCard;
