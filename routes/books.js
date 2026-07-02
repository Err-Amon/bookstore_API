const express = require('express');
const router = express.Router();
const {
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
} = require('../controllers/bookController');
const {
  validateCreateBook,
  validateUpdateBook,
  validateMongoId,
} = require('../middleware/validators');

// POST /books        - Add a new book
router.post('/', validateCreateBook, createBook);

// GET /books         - Fetch all books (supports ?page, ?limit, ?search)
router.get('/', getBooks);

// GET /books/:id     - Fetch one book by ID
router.get('/:id', validateMongoId, getBookById);

// PUT /books/:id     - Update a book's details
router.put('/:id', validateMongoId, validateUpdateBook, updateBook);

// DELETE /books/:id  - Remove a book
router.delete('/:id', validateMongoId, deleteBook);

module.exports = router;
