const User = require('../models/User');
const Book = require('../models/Book');

// @desc    Create a new user
// @route   POST /users
exports.createUser = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.create({ name, email });

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists',
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all users (with their associated books)
// @route   GET /users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().populate('books');
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Associate a book with a user
// @route   POST /users/:id/books/:bookId
exports.addBookToUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    const alreadyAssociated = user.books.some(
      (bookObjectId) => bookObjectId.toString() === req.params.bookId
    );

    if (!alreadyAssociated) {
      user.books.push(req.params.bookId);
      await user.save();
    }

    const populatedUser = await user.populate('books');

    res.status(200).json({
      success: true,
      data: populatedUser,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
