import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:5000';

function HotelForm({ initialData, isEditMode, loading, serverError, onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [geoStatus, setGeoStatus] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode && initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setLatitude(initialData.latitude !== undefined ? String(initialData.latitude) : '');
      setLongitude(initialData.longitude !== undefined ? String(initialData.longitude) : '');
      setPrice(initialData.price !== undefined ? String(initialData.price) : '');

      if (initialData.image) {
        const existingUrl = initialData.image.startsWith('http')
          ? initialData.image
          : `${API_BASE_URL}${initialData.image}`;
        setImagePreview(existingUrl);
      }
    }
  }, [isEditMode, initialData]);

  // Clean up local object URL when preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please select a valid image file (JPG, PNG, WEBP, or GIF)',
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must be less than 5 MB',
      }));
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: '' }));
  };

  const handleFillCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }

    setGeoStatus('Detecting your coordinates...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setGeoStatus('Coordinates filled from your current location.');
        setErrors((prev) => ({ ...prev, latitude: '', longitude: '' }));
      },
      () => {
        setGeoStatus('Could not access location. Please enter coordinates manually.');
      }
    );
  };

  const validateForm = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Hotel title is required';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Hotel title must be at least 3 characters';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    } else if (description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    const latNum = Number(latitude);
    if (latitude.trim() === '' || Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
      newErrors.latitude = 'Latitude must be a number between -90 and 90';
    }

    const lngNum = Number(longitude);
    if (longitude.trim() === '' || Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      newErrors.longitude = 'Longitude must be a number between -180 and 180';
    }

    const priceNum = Number(price);
    if (price.trim() === '' || Number.isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Price must be a valid number greater than 0';
    }

    if (!isEditMode && !imageFile) {
      newErrors.image = 'Please upload a hotel image';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('latitude', latitude.trim());
    formData.append('longitude', longitude.trim());
    formData.append('price', price.trim());

    if (imageFile) {
      formData.append('image', imageFile);
    }

    onSubmit(formData);
  };

  return (
    <form className="hotel-form" onSubmit={handleSubmit} noValidate>
      {serverError && <div className="server-error-box">{serverError}</div>}

      <div className="form-section">
        <div className="form-section-header">
          <h2 className="form-section-title">Basic Information</h2>
        </div>

        <div className="form-group">
          <label htmlFor="title">Hotel Name *</label>
          <input
            id="title"
            type="text"
            placeholder="e.g. Ocean View Grand Hotel"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          {errors.title && <p className="form-error">{errors.title}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="price">Price per Night (INR ₹) *</label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="1"
            placeholder="e.g. 2500"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          {errors.price && <p className="form-error">{errors.price}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            rows="4"
            placeholder="Describe the rooms, amenities, nearby landmarks, and guest experience..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {errors.description && <p className="form-error">{errors.description}</p>}
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-header">
          <h2 className="form-section-title">Location Coordinates</h2>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleFillCurrentLocation}
          >
            Use Current Location
          </button>
        </div>

        {geoStatus && <p className="geo-message">{geoStatus}</p>}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="latitude">Latitude *</label>
            <input
              id="latitude"
              type="number"
              step="any"
              placeholder="e.g. 12.9716"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
            />
            {errors.latitude && <p className="form-error">{errors.latitude}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="longitude">Longitude *</label>
            <input
              id="longitude"
              type="number"
              step="any"
              placeholder="e.g. 77.5946"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
            />
            {errors.longitude && <p className="form-error">{errors.longitude}</p>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-header">
          <h2 className="form-section-title">Hotel Photo</h2>
        </div>

        <div className="file-upload-panel">
          <div className="form-group">
            <label htmlFor="image">
              {isEditMode
                ? 'Upload New Image (Optional - leave empty to keep current photo)'
                : 'Upload Image *'}
            </label>
            <input
              id="image"
              type="file"
              className="file-input"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
              onChange={handleImageChange}
            />
            <span className="form-hint">Supported formats: JPG, PNG, WEBP, GIF (Max 5 MB)</span>
            {errors.image && <p className="form-error">{errors.image}</p>}
          </div>

          {imagePreview && (
            <div className="image-preview-wrapper">
              <span className="image-preview-label">Image Preview</span>
              <img
                src={imagePreview}
                alt={title ? `${title} preview` : 'Hotel preview'}
                className="image-preview"
              />
            </div>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add Hotel'}
        </button>
        <Link to="/" className="btn btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default HotelForm;
