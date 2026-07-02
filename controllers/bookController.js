const Book = require('../models/Book');

// Escapes special regex characters so user search input is treated as a literal
// string, not a regex pattern (prevents regex injection / ReDoS).
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Create a new book
// @route   POST /books
exports.createBook = async (req, res) => {
  try {
    const { title, author, price, isbn, publishedDate } = req.body;

    const book = await Book.create({
      title,
      author,
      price,
      isbn,
      publishedDate,
    });

    res.status(201).json({
      success: true,
      data: book,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A book with this ISBN already exists',
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all books (supports pagination & search)
// @route   GET /books?page=1&limit=10&search=alchemist&author=coelho
exports.getBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = {};

    // Generic search across title and author
    if (req.query.search) {
      const safeSearch = escapeRegex(req.query.search);
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { author: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    // Specific filters
    if (req.query.author) {
      filter.author = { $regex: escapeRegex(req.query.author), $options: 'i' };
    }
    if (req.query.title) {
      filter.title = { $regex: escapeRegex(req.query.title), $options: 'i' };
    }

    const [books, total] = await Promise.all([
      Book.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Book.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get a single book by ID
// @route   GET /books/:id
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid book ID',
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update a book by ID
// @route   PUT /books/:id
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid book ID',
      });
    }
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A book with this ISBN already exists',
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a book by ID
// @route   DELETE /books/:id
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
      data: book,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid book ID',
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
