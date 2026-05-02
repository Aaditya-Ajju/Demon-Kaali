const fs = require('fs');
const Database = require('better-sqlite3');
const path = require('path');
const config = require('../config');

class MemoryManager {
    constructor() {
        // Ensure data directory exists
        const dataDir = path.dirname(config.DB_PATH);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }

        this.db = new Database(config.DB_PATH);
        this.init();
    }

    init() {
        // Create tables for different memory types
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS short_term_memory (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                metadata TEXT
            );

            CREATE TABLE IF NOT EXISTS long_term_memory (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT,
                embedding BLOB,
                category TEXT,
                tags TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS episodic_memory (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event TEXT,
                outcome TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS preferences (
                key TEXT PRIMARY KEY,
                value TEXT
            );

            CREATE TABLE IF NOT EXISTS mistakes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                action TEXT,
                error TEXT,
                correction TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                description TEXT,
                status TEXT,
                result TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);
    }

    addShortTerm(content, metadata = {}) {
        const stmt = this.db.prepare('INSERT INTO short_term_memory (content, metadata) VALUES (?, ?)');
        return stmt.run(content, JSON.stringify(metadata));
    }

    getShortTerm(limit = 10) {
        return this.db.prepare('SELECT * FROM short_term_memory ORDER BY timestamp DESC LIMIT ?').all(limit);
    }

    addLongTerm(content, embedding, category = 'general', tags = '') {
        const stmt = this.db.prepare('INSERT INTO long_term_memory (content, embedding, category, tags) VALUES (?, ?, ?, ?)');
        return stmt.run(content, Buffer.from(new Float32Array(embedding).buffer), category, tags);
    }

    async searchSemantic(embedding, limit = 5) {
        // Simple manual cosine similarity in JS for local vector search
        const memories = this.db.prepare('SELECT id, content, embedding FROM long_term_memory').all();
        const results = memories.map(m => {
            const storedEmbedding = new Float32Array(m.embedding.buffer, m.embedding.byteOffset, m.embedding.byteLength / 4);
            const score = this.cosineSimilarity(embedding, storedEmbedding);
            return { ...m, score };
        });

        return results.sort((a, b) => b.score - a.score).slice(0, limit);
    }

    cosineSimilarity(vecA, vecB) {
        let dotProduct = 0.0;
        let normA = 0.0;
        let normB = 0.0;
        for (let i = 0; i < vecA.length; i++) {
            dotProduct += vecA[i] * vecB[i];
            normA += vecA[i] * vecA[i];
            normB += vecB[i] * vecB[i];
        }
        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    setPreference(key, value) {
        const stmt = this.db.prepare('INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)');
        return stmt.run(key, value);
    }

    getPreference(key) {
        const row = this.db.prepare('SELECT value FROM preferences WHERE key = ?').get(key);
        return row ? row.value : null;
    }

    addMistake(action, error, correction) {
        const stmt = this.db.prepare('INSERT INTO mistakes (action, error, correction) VALUES (?, ?, ?)');
        return stmt.run(action, error, correction);
    }
}

module.exports = new MemoryManager();
