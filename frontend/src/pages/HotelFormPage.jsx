import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import HotelForm from '../components/HotelForm';
import {
  clearHotelStatus,
  clearSelectedHotel,
  createHotel,
  fetchHotelById,
  updateHotel,
} from '../redux/hotelSlice';

function HotelFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedHotel, loading, error } = useSelector((state) => state.hotels);

  useEffect(() => {
    dispatch(clearHotelStatus());

    if (isEditMode) {
      dispatch(fetchHotelById(id));
    } else {
      dispatch(clearSelectedHotel());
    }

    return () => {
      dispatch(clearHotelStatus());
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id, isEditMode]);

  const handleFormSubmit = async (formData) => {
    if (isEditMode) {
      const resultAction = await dispatch(updateHotel({ id, formData }));
      if (updateHotel.fulfilled.match(resultAction)) {
        navigate('/');
      }
    } else {
      const resultAction = await dispatch(createHotel(formData));
      if (createHotel.fulfilled.match(resultAction)) {
        navigate('/');
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>{isEditMode ? 'Edit Hotel' : 'Add Hotel'} | StayFinder</title>
        <meta
          name="description"
          content={isEditMode ? 'Update hotel details and location.' : 'Add a new hotel listing.'}
        />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>{isEditMode ? 'Edit Hotel' : 'Add Hotel'}</span>
          </div>
          <h1 className="page-title">{isEditMode ? 'Edit Hotel Listing' : 'Add New Hotel'}</h1>
          <p className="page-subtitle">
            {isEditMode
              ? 'Update the property details, pricing, or coordinates below.'
              : 'Enter the hotel details, location coordinates, and upload a photo.'}
          </p>
        </div>
      </section>

      <main className="container page-content">
        <div className="form-card">
          {isEditMode && loading && !selectedHotel ? (
            <div className="status-box">Loading hotel details...</div>
          ) : (
            <HotelForm
              initialData={isEditMode ? selectedHotel : null}
              isEditMode={isEditMode}
              loading={loading}
              serverError={error}
              onSubmit={handleFormSubmit}
            />
          )}
        </div>
      </main>
    </>
  );
}

export default HotelFormPage;
