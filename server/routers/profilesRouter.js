import { Router } from 'express';

import db from '../database/connection.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';

const router = Router();

// ===========================================
// GET profile - mood - profile theme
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
                profile_themes.accent_color,
                profile_themes.surface_text_color,
                profile_themes.title_bar_text_color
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
// GET other users profile - check if friend or not
// ===========================================
router.get('/api/profiles/:userId', isAuthenticated, (req, res) => {
    const providedUserId = Number(req.params.userId);
    const userId = req.session.userId;

    try {
        const friendProfile = db.prepare(`
        SELECT 
            profiles.user_id,
            profiles.display_name,
            profiles.bio,
            profiles.avatar,
            users.username,
            profile_themes.background_color,
            profile_themes.surface_color,
            profile_themes.title_bar_color,
            profile_themes.accent_color,
            profile_themes.surface_text_color,
            profile_themes.title_bar_text_color
        FROM profiles
        INNER JOIN users ON profiles.user_id = users.id
        LEFT JOIN profile_themes ON profiles.user_id = profile_themes.user_id
        WHERE profiles.user_id = ?
        `).get(providedUserId)

        if (!friendProfile) {
            return res.status(404).send({ errorMessage: "Profile not found" });
        }

        const friendship = db.prepare(`
        SELECT id
        FROM friendships
        WHERE status = 'accepted'
        AND (
            (requester_id = ? AND receiver_id = ?)
            OR
            (requester_id = ? AND receiver_id = ?)
        )
        `).get(userId, providedUserId, providedUserId, userId);

        if (friendship || userId === providedUserId) {
            const friendshipProfile = db.prepare(`
            SELECT 
                profiles.personal_message,
                moods.name AS mood_name,
                moods.emoticon AS mood_emoticon
            FROM profiles
            LEFT JOIN moods ON profiles.mood_id = moods.id
            WHERE profiles.user_id = ?
    `).get(providedUserId);

            return res.send({
                data: { ...friendProfile, ...friendshipProfile }
            });
        }

        res.send({ data: friendProfile });
    }

    catch (error) {
        res.status(500).send({ errorMessage: "Could not retrieve profile" });
    }


});


// ===========================================
// PATCH: update profile - display name, bio, personal message, mood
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
// PUT profile theme
// ===========================================
router.put('/api/profiles/me/theme', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    try {
        const {
            background_color,
            surface_color,
            title_bar_color,
            accent_color,
            surface_text_color,
            title_bar_text_color
        } = req.body ?? {};

        const colors = [
            background_color,
            surface_color,
            title_bar_color,
            accent_color,
            surface_text_color,
            title_bar_text_color
        ];

        const isValid = colors.every(color =>
            typeof color === "string" &&
            /^#[0-9a-fA-F]{6}$/.test(color)
        );

        if (!isValid) {
            return res.status(400).send({ errorMessage: "Invalid theme colors" });
        }

        db.prepare(`
            INSERT INTO profile_themes (
                user_id,
                background_color,
                surface_color,
                title_bar_color,
                accent_color,
                surface_text_color,
                title_bar_text_color
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (user_id) DO UPDATE SET
                background_color = excluded.background_color,
                surface_color = excluded.surface_color,
                title_bar_color = excluded.title_bar_color,
                accent_color = excluded.accent_color,
                surface_text_color = excluded.surface_text_color,
                title_bar_text_color = excluded.title_bar_text_color
        `).run(
            userId,
            background_color,
            surface_color,
            title_bar_color,
            accent_color,
            surface_text_color,
            title_bar_text_color
        );

        res.send({ data: "Profile theme updated successfully" });

    } catch (error) {
        res.status(500).send({ errorMessage: "Could not update profile theme" });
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
        res.status(500).send({ errorMessage: "Could not retrieve moods" });
    }
});

export default router;