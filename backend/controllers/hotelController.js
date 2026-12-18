const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

// Helper to build a readable error message for database errors
function getDatabaseErrorMessage(error, fallbackMessage) {
  if (error && error.code === 'ECONNREFUSED') {
    return 'Cannot connect to MySQL database. Please make sure MySQL is running.';
  }
  if (error && error.code === 'ER_ACCESS_DENIED_ERROR') {
    return 'MySQL access denied. Please check DB_USER and DB_PASSWORD in backend/.env.';
  }
  if (error && error.code === 'ER_BAD_DB_ERROR') {
    return 'MySQL database does not exist. Please check DB_NAME or run database.sql.';
  }
  if (error && error.code === 'ER_NO_SUCH_TABLE') {
    return 'The "hotels" table does not exist. Please run backend/database.sql.';
  }
  if (error && error.message) {
    return `${fallbackMessage}: ${error.message}`;
  }
  return fallbackMessage;
}

// Helper to delete a local image file from the uploads folder
function deleteLocalImage(imagePath) {
  if (!imagePath) {
    return;
  }

  const fileName = path.basename(imagePath);
  const fullPath = path.join(__dirname, '..', 'uploads', fileName);

  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) {
        console.error('Failed to delete image file:', err.message);
      }
    });
  }
}

// Helper to validate hotel fields from request body
function validateHotelInput(body) {
  const errors = [];

  const title = body.title ? body.title.trim() : '';
  const description = body.description ? body.description.trim() : '';
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const price = Number(body.price);

  if (!title) {
    errors.push('Title is required');
  }

  if (!description) {
    errors.push('Description is required');
  }

  if (
    body.latitude === undefined ||
    body.latitude === '' ||
    Number.isNaN(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    errors.push('Latitude must be a valid number between -90 and 90');
  }

  if (
    body.longitude === undefined ||
    body.longitude === '' ||
    Number.isNaN(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    errors.push('Longitude must be a valid number between -180 and 180');
  }

  if (body.price === undefined || body.price === '' || Number.isNaN(price) || price <= 0) {
    errors.push('Price must be a valid number greater than 0');
  }

  return {
    errors,
    data: { title, description, latitude, longitude, price },
  };
}

// POST /api/hotels - Create a new hotel
async function createHotel(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Hotel image is required' });
    }

    const { errors, data } = validateHotelInput(req.body);

    if (errors.length > 0) {
      deleteLocalImage(req.file.filename);
      return res.status(400).json({ message: errors.join(', '), errors });
    }

    const imagePath = `/uploads/${req.file.filename}`;

    const query = `
      INSERT INTO hotels (title, description, image, latitude, longitude, price)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
      data.title,
      data.description,
      imagePath,
      data.latitude,
      data.longitude,
      data.price,
    ];

    const [insertResult] = await pool.query(query, values);
    const [rows] = await pool.query('SELECT * FROM hotels WHERE id = ?', [insertResult.insertId]);

    return res.status(201).json({
      message: 'Hotel created successfully',
      hotel: rows[0],
    });
  } catch (error) {
    if (req.file) {
      deleteLocalImage(req.file.filename);
    }
    console.error('Create hotel error:', error);
    return res.status(500).json({
      message: getDatabaseErrorMessage(error, 'Failed to create hotel'),
    });
  }
}

// GET /api/hotels - Fetch hotels with search, price filters, and pagination
async function getHotels(req, res) {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;
    const limit = req.query.limit !== undefined ? Number(req.query.limit) : 6;
    const offset = req.query.offset !== undefined ? Number(req.query.offset) : 0;

    if (!Number.isInteger(limit) || limit < 1) {
      return res.status(400).json({ message: 'Limit must be a positive integer' });
    }

    if (!Number.isInteger(offset) || offset < 0) {
      return res.status(400).json({ message: 'Offset must be 0 or a positive integer' });
    }

    const conditions = [];
    const values = [];

    if (search) {
      values.push(`%${search}%`);
      conditions.push('LOWER(title) LIKE LOWER(?)');
    }

    if (minPrice !== undefined && minPrice !== '') {
      const parsedMin = Number(minPrice);
      if (Number.isNaN(parsedMin) || parsedMin < 0) {
        return res.status(400).json({ message: 'Minimum price must be a valid number' });
      }
      values.push(parsedMin);
      conditions.push('price >= ?');
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const parsedMax = Number(maxPrice);
      if (Number.isNaN(parsedMax) || parsedMax < 0) {
        return res.status(400).json({ message: 'Maximum price must be a valid number' });
      }
      values.push(parsedMax);
      conditions.push('price <= ?');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) AS count FROM hotels ${whereClause}`;
    const [countRows] = await pool.query(countQuery, values);
    const total = Number(countRows[0].count);

    // Get paginated rows
    const dataValues = [...values, limit, offset];
    const dataQuery = `
      SELECT * FROM hotels
      ${whereClause}
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `;

    const [dataRows] = await pool.query(dataQuery, dataValues);

    return res.json({
      hotels: dataRows,
      total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Get hotels error:', error);
    return res.status(500).json({
      message: getDatabaseErrorMessage(error, 'Failed to fetch hotels'),
    });
  }
}

// GET /api/hotels/:id - Fetch a single hotel by ID
async function getHotelById(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const [rows] = await pool.query('SELECT * FROM hotels WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    return res.json({ hotel: rows[0] });
  } catch (error) {
    console.error('Get hotel by ID error:', error);
    return res.status(500).json({
      message: getDatabaseErrorMessage(error, 'Failed to fetch hotel'),
    });
  }
}

// PUT /api/hotels/:id - Update an existing hotel
async function updateHotel(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      if (req.file) {
        deleteLocalImage(req.file.filename);
      }
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const [existingRows] = await pool.query('SELECT * FROM hotels WHERE id = ?', [id]);

    if (existingRows.length === 0) {
      if (req.file) {
        deleteLocalImage(req.file.filename);
      }
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const existingHotel = existingRows[0];
    const { errors, data } = validateHotelInput(req.body);

    if (errors.length > 0) {
      if (req.file) {
        deleteLocalImage(req.file.filename);
      }
      return res.status(400).json({ message: errors.join(', '), errors });
    }

    let updatedImagePath = existingHotel.image;
    if (req.file) {
      updatedImagePath = `/uploads/${req.file.filename}`;
    }

    const query = `
      UPDATE hotels
      SET title = ?,
          description = ?,
          image = ?,
          latitude = ?,
          longitude = ?,
          price = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    const values = [
      data.title,
      data.description,
      updatedImagePath,
      data.latitude,
      data.longitude,
      data.price,
      id,
    ];

    await pool.query(query, values);
    const [updatedRows] = await pool.query('SELECT * FROM hotels WHERE id = ?', [id]);

    // Delete old image only after the database update succeeds
    if (req.file && existingHotel.image) {
      deleteLocalImage(existingHotel.image);
    }

    return res.json({
      message: 'Hotel updated successfully',
      hotel: updatedRows[0],
    });
  } catch (error) {
    if (req.file) {
      deleteLocalImage(req.file.filename);
    }
    console.error('Update hotel error:', error);
    return res.status(500).json({
      message: getDatabaseErrorMessage(error, 'Failed to update hotel'),
    });
  }
}

// DELETE /api/hotels/:id - Delete a hotel and its image file
async function deleteHotel(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const [existingRows] = await pool.query('SELECT * FROM hotels WHERE id = ?', [id]);

    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const deletedHotel = existingRows[0];
    await pool.query('DELETE FROM hotels WHERE id = ?', [id]);

    // Remove the image file from uploads folder if requested or by default
    const deleteImageParam = req.query.deleteImage;
    if (deleteImageParam !== 'false') {
      deleteLocalImage(deletedHotel.image);
    }

    return res.json({
      message: 'Hotel deleted successfully',
      hotel: deletedHotel,
    });
  } catch (error) {
    console.error('Delete hotel error:', error);
    return res.status(500).json({
      message: getDatabaseErrorMessage(error, 'Failed to delete hotel'),
    });
  }
}

module.exports = {
  createHotel,
  getHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
};
