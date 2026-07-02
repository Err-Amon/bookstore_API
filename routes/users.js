const express = require('express');
const router = express.Router();
const {
  createUser,
  getUsers,
  addBookToUser,
} = require('../controllers/userController');
const {
  validateCreateUser,
  validateUserBookParams,
} = require('../middleware/validators');

// POST /users                     - Create a new user
router.post('/', validateCreateUser, createUser);

// GET /users                      - Get all users with their books
router.get('/', getUsers);

// POST /users/:id/books/:bookId   - Associate a book with a user
router.post('/:id/books/:bookId', validateUserBookParams, addBookToUser);

module.exports = router;
