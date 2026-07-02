const { body, param, validationResult } = require('express-validator');

// Middleware that checks for validation errors and returns a 400 response
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// Validation rules for creating a book (all fields required)
exports.validateCreateBook = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('isbn').trim().notEmpty().withMessage('ISBN is required'),
  body('publishedDate')
    .notEmpty().withMessage('Published date is required')
    .isISO8601().withMessage('Published date must be a valid date (YYYY-MM-DD)'),
  handleValidationErrors,
];

// Validation rules for updating a book (fields optional, but validated if present)
exports.validateUpdateBook = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('author').optional().trim().notEmpty().withMessage('Author cannot be empty'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('isbn').optional().trim().notEmpty().withMessage('ISBN cannot be empty'),
  body('publishedDate').optional().isISO8601().withMessage('Published date must be a valid date'),
  handleValidationErrors,
];

// Validation for ID params (must be a valid Mongo ObjectId)
exports.validateMongoId = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  handleValidationErrors,
];

// Validation for user creation
exports.validateCreateUser = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Email must be a valid email address')
    .normalizeEmail(),
  handleValidationErrors,
];

// Validation for the :id/:bookId params used when associating a book with a user
exports.validateUserBookParams = [
  param('id').isMongoId().withMessage('Invalid user ID format'),
  param('bookId').isMongoId().withMessage('Invalid book ID format'),
  handleValidationErrors,
];
