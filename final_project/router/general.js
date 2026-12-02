const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const books = require('./booksdb.js');

const {
    isValid,
    users,
    hashPassword
} = require('./auth_users.js');

const public_users = express.Router();

public_users.post('/register', (req, res) => {
    const { username, password } = req.body;

    if (!isValid(username) ||
        typeof password !== 'string' ||
        !password.trim()) {
        return res.status(400).json({
            message: 'Invalid or existing username or password'
        });
    }

    const salt = crypto.randomBytes(16).toString('hex');

    users.push({
        username,
        salt,
        password: hashPassword(password, salt)
    });

    res.status(201).json({
        message: 'User successfully registered'
    });
});

// Task 1: Get all books
public_users.get('/', (req, res) => {
    res.json(books);
});

// Task 2: Get book by ISBN
public_users.get('/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    res.json(books[isbn]);
});

// Task 3: Get books by author
public_users.get('/author/:author', (req, res) => {
    const author = req.params.author.toLowerCase();

    const result = Object.fromEntries(
        Object.entries(books).filter(([isbn, book]) =>
            book.author.toLowerCase() === author
        )
    );

    res.json(result);
});

// Task 4: Get books by title
public_users.get('/title/:title', (req, res) => {
    const title = req.params.title.toLowerCase();

    const result = Object.fromEntries(
        Object.entries(books).filter(([isbn, book]) =>
            book.title.toLowerCase() === title
        )
    );

    res.json(result);
});

// Task 5: Get book reviews
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    res.json(books[isbn].reviews);
});

const BASE_URL = 'http://127.0.0.1:5000';

// Task 10: Get all books using async/await
async function getAllBooks() {
    const response = await axios.get(BASE_URL + '/');
    return response.data;
}

// Task 11: Search by ISBN using Promises
function getBookByISBN(isbn) {
    return axios.get(
        BASE_URL + '/isbn/' + encodeURIComponent(isbn)
    ).then(response => response.data);
}

// Task 12: Search by author using Promises
function getBooksByAuthor(author) {
    return axios.get(
        BASE_URL + '/author/' + encodeURIComponent(author)
    ).then(response => response.data);
}

// Task 13: Search by title using async/await
async function getBooksByTitle(title) {
    const response = await axios.get(
        BASE_URL + '/title/' + encodeURIComponent(title)
    );
    return response.data;
}

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
