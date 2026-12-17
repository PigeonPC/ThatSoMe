import { Router } from 'express';
import db from '../database/connection.js';
import { hashPassword, comparePassword } from '../util/passwordUtil.js';
import { sendWelcomeEmail } from '../util/emailUtil.js';


const router = Router();

// =============================
//  AUTHENTICATION
// =============================

function isAuthenticated(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).send({ errorMessage: "Not authenticated" });
    }
    next();
};

router.get('/auth/session', isAuthenticated, (req, res) => {
    try {
        const existingUser = db.prepare(
            `SELECT id, email, username FROM users WHERE id = ?`
        ).get(req.session.userId);

        if (!existingUser) {
            return res.status(401).send({ errorMessage: "User not found " });
        }

        res.send({ data: existingUser });
    }
    catch (error) {
        console.log(error);
        res.status(500).send({ errorMessage: "Error retrieving session" })
    }
});


// =============================
//  LOGIN
// =============================
router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).send({ errorMessage: "The key `email` and `password` must be defined in the body" });
    }

    try {
        const existingUser = db.prepare(
            `SELECT * FROM users WHERE email = ?`
        ).get(email);

        if (!existingUser) {
            return res.status(401).send({ errorMessage: "Invalid email or password" });
        }

        const isPasswordValid = await comparePassword(password, existingUser.password_hash);
        if (!isPasswordValid) {
            return res.status(401).send({ errorMessage: "Invalid email or password" });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).send({ errorMessage: "Error creating session" });
            }

            req.session.userId = existingUser.id;

            res.send({ data: "Login successful" });
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).send({ errorMessage: "Error logging in" });
    }

});

// =============================
//  SIGNUP
// =============================
router.post('/auth/signup', async (req, res) => {
    const { email, username, password } = req.body || {};

    if (!email || !username || !password) {
        return res.status(400).send({ errorMessage: "The key `email`, `username` and `password` must be defined in the body" });
    }

    try {
        const existingUser = db.prepare(
            'SELECT * FROM users WHERE email = ? OR username = ?'
        ).get(email, username);

        if (existingUser) {
            return res.status(409).send({ errorMessage: "Email or username already exists" });
        }

        const hashedPassword = await hashPassword(password);

        db.exec("BEGIN");
        
        try {
            const result = db.prepare(
                'INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)'
            ).run(email, username, hashedPassword);
            db.prepare(
                'INSERT INTO profiles (user_id, display_name) VALUES (?, ?)'
            ).run(result.lastInsertRowid, username);

            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }

        try {
            await sendWelcomeEmail(email, username);
        } catch (error) {
            console.log("Error sending welcome email:", error);
        }

        res.status(201).send({ data: "User created successfully" });
    }

    catch (error) {
        console.log(error);
        res.status(500).send({ errorMessage: "Error in creating new user" });
    }
});

// =============================
//  LOGOUT
// =============================
router.post("/auth/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).send({ errorMessage: "Error logging out" });
        };

        res.clearCookie('connect.sid');

        res.send({ data: "Logged out successfully" });
    })
});


export default router;