const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const books = require('./booksdb.js');

const regd_users = express.Router();
const users = [];

const isValid = username =>
    typeof username === 'string' &&
    username.trim().length > 0 &&
    !users.some(user => user.username === username);

const hashPassword = (password, salt) =>
    crypto.scryptSync(password, salt, 64).toString('hex');

const authenticatedUser = (username, password) => {
    const user = users.find(u => u.username === username);
    return !!user &&
        typeof password === 'string' &&
        hashPassword(password, user.salt) === user.password;
};

regd_users.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!authenticatedUser(username, password)) {
        return res.status(401).json({
            message: 'Invalid username or password'
        });
    }

    const accessToken = jwt.sign(
        { username },
        req.app.locals.jwtSecret,
        { expiresIn: '1h' }
    );

    req.session.authorization = {
        accessToken,
        username
    };

    res.json({ message: 'Login successful' });
});

regd_users.put('/auth/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const username = req.user.username;
    const review = req.query.review || req.body.review;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    if (typeof review !== 'string' || !review.trim()) {
        return res.status(400).json({
            message: 'Review is required'
        });
    }

    Object.defineProperty(books[isbn].reviews, username, {
        value: review,
        writable: true,
        enumerable: true,
        configurable: true
    });

    res.json({
        message: 'Book review added or updated successfully',
        isbn,
        reviews: books[isbn].reviews
    });
});

regd_users.delete('/auth/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const username = req.user.username;

    if (!Object.hasOwn(books, isbn)) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    if (!Object.hasOwn(books[isbn].reviews, username)) {
        return res.status(404).json({
            message: 'Review not found'
        });
    }

    delete books[isbn].reviews[username];

    res.json({
        message: 'Book review deleted successfully',
        isbn,
        reviews: books[isbn].reviews
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
module.exports.hashPassword = hashPassword;
