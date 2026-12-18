import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

function getErrorMessage(error) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  return error.message || 'Something went wrong';
}

// Fetch hotel list with search, price filters, and pagination
export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/hotels', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Fetch single hotel by ID
export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/hotels/${id}`);
      return response.data.hotel;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Create a new hotel (multipart/form-data)
export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post('/hotels', formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Update an existing hotel (multipart/form-data)
export const updateHotel = createAsyncThunk(
  'hotels/updateHotel',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/hotels/${id}`, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Delete a hotel by ID
export const deleteHotel = createAsyncThunk(
  'hotels/deleteHotel',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/hotels/${id}`);
      return { id, message: response.data.message };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  hotels: [],
  selectedHotel: null,
  total: 0,
  loading: false,
  error: null,
  successMessage: null,
};

const hotelSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    clearHotelStatus: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    clearSelectedHotel: (state) => {
      state.selectedHotel = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all hotels
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.hotels = action.payload.hotels;
        state.total = action.payload.total;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch single hotel
      .addCase(fetchHotelById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedHotel = action.payload;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create hotel
      .addCase(createHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message || 'Hotel created successfully';
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update hotel
      .addCase(updateHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedHotel = action.payload.hotel;
        state.successMessage = action.payload.message || 'Hotel updated successfully';
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete hotel
      .addCase(deleteHotel.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.loading = false;
        state.hotels = state.hotels.filter((hotel) => hotel.id !== action.payload.id);
        state.total = Math.max(0, state.total - 1);
        state.successMessage = action.payload.message || 'Hotel deleted successfully';
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearHotelStatus, clearSelectedHotel } = hotelSlice.actions;
export default hotelSlice.reducer;
