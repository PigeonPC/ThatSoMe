import { Router } from 'express';

import db from '../database/connection.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';


const router = Router();

// ===========================================
// GET profile
// ===========================================
router.get('/api/profiles/me', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    try {
        const profile = db.prepare(`
            SELECT profiles.*,
                users.username,
                users.created_at,
                moods.name AS mood_name,
                moods.emoticon AS mood_emoticon,
                profile_themes.background_color,
                profile_themes.surface_color,
                profile_themes.title_bar_color,
                profile_themes.accent_color
            FROM profiles
            INNER JOIN users ON profiles.user_id = users.id
            LEFT JOIN moods ON profiles.mood_id = moods.id
            LEFT JOIN profile_themes ON profiles.user_id = profile_themes.user_id
            WHERE profiles.user_id = ?
        `).get(userId);

        if (!profile) {
            return res.status(404).send({ errorMessage: "Profile not found" });
        }

        res.send({ data: profile });

    } catch (error) {
        res.status(500).send({ errorMessage: "Could not retrieve profile" });
    }
});

// ===========================================
// PATCH: update profile
// ===========================================
router.patch('/api/profiles/me', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    try {
        const profile = db.prepare(`
            SELECT *
            FROM profiles
            WHERE user_id = ?
        `).get(userId);

        if (!profile) {
            return res.status(404).send({ errorMessage: "Profile not found" });
        }

        const {
            display_name = profile.display_name,
            bio = profile.bio,
            personal_message = profile.personal_message,
            mood_id = profile.mood_id
        } = req.body ?? {};

        // Validation
        if (typeof display_name !== "string" || !display_name.trim()) {
            return res.status(400).send({ errorMessage: "Invalid display name" });
        }

        if (bio !== null && typeof bio !== "string") {
            return res.status(400).send({ errorMessage: "Invalid bio" });
        }

        if (personal_message !== null && typeof personal_message !== "string") {
            return res.status(400).send({ errorMessage: "Invalid personal message" });
        }

        if (mood_id !== null && !Number.isInteger(mood_id)) {
            return res.status(400).send({ errorMessage: "Invalid mood ID" });
        }

        if (mood_id !== null) {
            const mood = db.prepare(`
                SELECT id
                FROM moods
                WHERE id = ?
            `).get(mood_id);

            if (!mood) {
                return res.status(400).send({ errorMessage: "Invalid mood" });
            }
        }

        db.prepare(`
            UPDATE profiles
            SET display_name = ?,
                bio = ?,
                personal_message = ?,
                mood_id = ?
            WHERE user_id = ?
        `).run(display_name.trim(), bio, personal_message, mood_id, userId);

        res.send({ data: "Profile updated successfully" });

    } catch (error) {
        res.status(500).send({ errorMessage: "Could not update profile" });
    }
});


// ===========================================
// GET moods
// ===========================================
router.get('/api/moods', isAuthenticated, (req, res) => {

    try {
        const moods = db.prepare(`
            SELECT * FROM moods

        `).all();

        res.send({ data: moods });
    } catch (error) {
        res.status(500).send({ errorMessage: "Could not retrieve moods"});
    }

});


export default router;