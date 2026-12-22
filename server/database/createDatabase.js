import db from './connection.js';

const createMode = process.argv.includes('--create-database');

if (createMode) {
    db.exec(`
        DROP TABLE IF EXISTS guestbook_entries;
        DROP TABLE IF EXISTS reactions;
        DROP TABLE IF EXISTS comments;
        DROP TABLE IF EXISTS post_images;
        DROP TABLE IF EXISTS posts;
        DROP TABLE IF EXISTS reaction_types;
        DROP TABLE IF EXISTS friendships;
        DROP TABLE IF EXISTS profile_themes;
        DROP TABLE IF EXISTS profiles;
        DROP TABLE IF EXISTS moods;
        DROP TABLE IF EXISTS users;
    `);
}

// =====================================================
// DDL
// =====================================================

// USERS
db.exec(
    `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// MOODS
db.exec(
    `CREATE TABLE IF NOT EXISTS moods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    emoticon TEXT NOT NULL
    )
`);

// PROFILES
db.exec(
    `CREATE TABLE IF NOT EXISTS profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    bio TEXT,
    avatar TEXT,
    mood_id INTEGER REFERENCES moods(id) ON DELETE SET NULL,
    personal_message TEXT
    )
`);

// PROFILE THEMES
db.exec(
    `CREATE TABLE IF NOT EXISTS profile_themes (
    user_id INTEGER PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
    background_color TEXT NOT NULL,
    surface_color TEXT NOT NULL,
    title_bar_color TEXT NOT NULL,
    accent_color TEXT NOT NULL,
    surface_text_color TEXT NOT NULL,
    title_bar_text_color TEXT NOT NULL
)
`);

// FRIENDSHIPS
db.exec(
    `CREATE TABLE IF NOT EXISTS friendships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requester_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    accepted_at DATETIME,
    CHECK (requester_id <> receiver_id)
    )
`);

// UNIQUE FRIENDSHIP PAIR
db.exec(
    `CREATE UNIQUE INDEX IF NOT EXISTS unique_friendship_pair ON friendships (MIN(requester_id, receiver_id), MAX(requester_id, receiver_id));
`);

// POSTS
db.exec(
    `CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME
    )
`);

// POST IMAGES
db.exec(
    `CREATE TABLE IF NOT EXISTS post_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL CHECK (sort_order >= 0),
    UNIQUE (post_id, sort_order)
    )
`);

// COMMENTS
db.exec(
    `CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
`);

// REACTION TYPES
db.exec(
    `CREATE TABLE IF NOT EXISTS reaction_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    emoticon TEXT NOT NULL
    )
`);

// REACTIONS
db.exec(
    `CREATE TABLE IF NOT EXISTS reactions (
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reaction_type_id INTEGER NOT NULL REFERENCES reaction_types(id) ON DELETE RESTRICT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id, user_id)
    )
`);

// GUESTBOOK ENTRIES
db.exec(
    `CREATE TABLE IF NOT EXISTS guestbook_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_user_id INTEGER NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (profile_user_id <> author_id)
    )
`);

// =====================================================
// DML
// =====================================================

// MOODS
db.exec(
    `INSERT INTO moods (name, emoticon)
    VALUES
    ('Happy', ':D'),
    ('Sad', ':('),
    ('Sleepy', '-_-'),
    ('Flirty', ';)'),
    ('Meh', ':/'),
    ('Excited', '^_^')
    ON CONFLICT (name) DO NOTHING
`);

// REACTION TYPES
db.exec(
    `INSERT INTO reaction_types (name, emoticon)
    VALUES
    ('Love', '<3'),
    ('Funny', 'xD'),
    ('Sweet', ':'')'),
    ('Surprised', ':O'),
    ('Sad', '</3'),
    ('Happy', '^_^')
    ON CONFLICT (name) DO NOTHING
`);