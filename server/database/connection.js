import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('thatsome.db');

export default db;