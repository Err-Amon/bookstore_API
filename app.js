require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const bookRoutes = require('./routes/books');
const userRoutes = require('./routes/users');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/books', bookRoutes);
app.use('/users', userRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Bookstore API',
    endpoints: {
      books: {
        'POST /books': 'Add a new book',
        'GET /books': 'Fetch all books (supports ?page, ?limit, ?search, ?author, ?title)',
        'GET /books/:id': 'Fetch one book by ID',
        'PUT /books/:id': "Update a book's details",
        'DELETE /books/:id': 'Remove a book',
      },
      users_bonus: {
        'POST /users': 'Create a new user',
        'GET /users': 'Get all users with their associated books',
        'POST /users/:id/books/:bookId': 'Associate a book with a user',
      },
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global error handler (catches unexpected errors)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong on the server',
  });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB, then start the server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });

module.exports = app;
