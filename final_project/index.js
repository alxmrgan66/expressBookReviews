const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const crypto = require('crypto');

const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();
const PORT = 5000;

app.locals.jwtSecret = process.env.JWT_SECRET ||
    crypto.randomBytes(32).toString('hex');

app.use(express.json());

app.use('/customer', session({
    secret: app.locals.jwtSecret,
    resave: false,
    saveUninitialized: false
}));

app.use('/customer/auth', (req, res, next) => {
    try {
        const token = req.session.authorization?.accessToken;
        if (!token) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }

        req.user = jwt.verify(token, app.locals.jwtSecret);
        next();
    } catch (error) {
        res.status(403).json({
            message: 'Invalid or expired token'
        });
    }
});

app.use('/customer', customer_routes);
app.use('/', genl_routes);

app.listen(PORT, '127.0.0.1', () => {
    console.log('Server is running on port ' + PORT);
});
