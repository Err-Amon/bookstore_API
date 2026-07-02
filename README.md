# Bookstore API

A simple RESTful API for managing a bookstore's inventory, built with Node.js, Express, and MongoDB (via Mongoose). It supports full CRUD operations on books, plus bonus features: input validation, pagination/search, and a `User` model associated with books.

## Project Overview

This API allows clients to create, read, update, and delete book records. Each book has a title, author, price, ISBN, and published date. It was built as part of a Backend Development Internship task to demonstrate REST API design, MongoDB integration, and clean project structure.

## Technologies Used

- **Node.js** — JavaScript runtime
- **Express.js** — Web framework for routing and middleware
- **MongoDB** — NoSQL database
- **Mongoose** — ODM for MongoDB schema modeling and validation
- **dotenv** — Environment variable management
- **express-validator** — Request input validation (bonus)
- **nodemon** — Auto-restart dev server (dev dependency)

## Project Structure

```
bookstore-api/
├── app.js                       # App entry point, DB connection, server start
├── package.json
├── .env.example                 # Template for environment variables
├── .gitignore
├── models/
│   ├── Book.js                  # Book schema
│   └── User.js                  # User schema (bonus)
├── controllers/
│   ├── bookController.js        # Book CRUD logic
│   └── userController.js        # User logic (bonus)
├── routes/
│   ├── books.js                 # /books routes
│   └── users.js                 # /users routes (bonus)
├── middleware/
│   └── validators.js            # express-validator rules (bonus)
└── Bookstore-API.postman_collection.json
```

## How to Run Locally

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- MongoDB — either a local instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your MongoDB connection string:
   ```bash
   cp .env.example .env
   ```
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/bookstore
   PORT=5000
   ```
   For MongoDB Atlas, use a connection string like:
   `mongodb+srv://<username>:<password>@cluster0.mongodb.net/bookstore`

3. **Start the server**

   Production mode:
   ```bash
   npm start
   ```
   Development mode (auto-restart on file changes):
   ```bash
   npm run dev
   ```

4. The API will be running at `http://localhost:5000`

## Endpoints

### Book Endpoints

| Action | Method | Endpoint | Description |
|---|---|---|---|
| Create a book | POST | `/books` | Add a new book |
| Get all books | GET | `/books` | Fetch all books (supports pagination & search) |
| Get a book | GET | `/books/:id` | Fetch one book by its ID |
| Update a book | PUT | `/books/:id` | Update a book's details |
| Delete a book | DELETE | `/books/:id` | Remove a book |

#### Query parameters for `GET /books`

| Param | Description | Example |
|---|---|---|
| `page` | Page number (default 1) | `?page=2` |
| `limit` | Results per page (default 10) | `?limit=5` |
| `search` | Case-insensitive search across title & author | `?search=alchemist` |
| `title` | Filter by title | `?title=atomic` |
| `author` | Filter by author | `?author=coelho` |

### Sample Requests & Responses

**POST /books**

Request body:
```json
{
  "title": "Atomic Habits",
  "author": "James Clear",
  "price": 20,
  "isbn": "1234567890",
  "publishedDate": "2018-10-16"
}
```

Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "title": "Atomic Habits",
    "author": "James Clear",
    "price": 20,
    "isbn": "1234567890",
    "publishedDate": "2018-10-16T00:00:00.000Z",
    "createdAt": "2026-06-30T10:00:00.000Z",
    "updatedAt": "2026-06-30T10:00:00.000Z"
  }
}
```

**GET /books?search=atomic&page=1&limit=10**

Response (`200 OK`):
```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "totalPages": 1,
  "data": [
    { "_id": "665f1a2b3c4d5e6f7a8b9c0d", "title": "Atomic Habits", "author": "James Clear", "price": 20, "isbn": "1234567890", "publishedDate": "2018-10-16T00:00:00.000Z" }
  ]
}
```

**GET /books/:id**

Response (`200 OK`):
```json
{ "success": true, "data": { "_id": "665f1a2b3c4d5e6f7a8b9c0d", "title": "Atomic Habits", "author": "James Clear", "price": 20, "isbn": "1234567890", "publishedDate": "2018-10-16T00:00:00.000Z" } }
```

Response when not found (`404 Not Found`):
```json
{ "success": false, "message": "Book not found" }
```

**PUT /books/:id**

Request body (only fields you want to change):
```json
{ "price": 18 }
```

Response (`200 OK`):
```json
{ "success": true, "data": { "_id": "665f1a2b3c4d5e6f7a8b9c0d", "title": "Atomic Habits", "author": "James Clear", "price": 18, "isbn": "1234567890", "publishedDate": "2018-10-16T00:00:00.000Z" } }
```

**DELETE /books/:id**

Response (`200 OK`):
```json
{ "success": true, "message": "Book deleted successfully", "data": { "_id": "665f1a2b3c4d5e6f7a8b9c0d", "title": "Atomic Habits" } }
```

### Error Responses

| Status | Meaning | Example trigger |
|---|---|---|
| `400` | Validation error / invalid ID format | Missing required field, malformed ID |
| `404` | Resource not found | Book ID doesn't exist |
| `409` | Conflict | Duplicate ISBN |
| `500` | Server error | Unexpected failure |

```json
{
  "success": false,
  "errors": [
    { "field": "title", "message": "Title is required" },
    { "field": "price", "message": "Price must be a positive number" }
  ]
}
```

## Bonus Features Implemented

- **Input validation** using `express-validator` — every `POST`/`PUT` request is validated for required fields, correct types, and valid date formats before touching the database. ID params are checked for valid MongoDB ObjectId format.
- **Pagination and search filter** — `GET /books` supports `page`, `limit`, `search`, `title`, and `author` query parameters.
- **Second model: `User`**, associated with books via a `POST /users/:id/books/:bookId` endpoint (many-to-many style reference array).

### User Endpoints (Bonus)

| Action | Method | Endpoint | Description |
|---|---|---|---|
| Create a user | POST | `/users` | Add a new user (`name`, `email`) |
| Get all users | GET | `/users` | Fetch all users with their associated books populated |
| Associate a book | POST | `/users/:id/books/:bookId` | Link a book to a user's collection |

## Testing

A Postman collection (`Bookstore-API.postman_collection.json`) is included in this repo with pre-configured requests for every endpoint, including valid and invalid examples. Import it into Postman and set the `baseUrl` variable (default `http://localhost:5000`) to get started immediately.

## License

MIT
