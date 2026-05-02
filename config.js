require('dotenv').config();
const path = require('path');

module.exports = {
    ROOT_DIR: __dirname,
    DATA_DIR: path.join(__dirname, 'data'),
    MODULES_DIR: path.join(__dirname, 'modules'),
    CORE_DIR: path.join(__dirname, 'core'),
    MEMORY_DIR: path.join(__dirname, 'memory'),
    LOGS_DIR: path.join(__dirname, 'logs'),
    DB_PATH: path.join(__dirname, 'data', 'memory.db'),
    OLLAMA_MODEL: 'deepseek-coder:6.7b',
    OLLAMA_URL: 'http://localhost:11434',
    AGENT_CONFIG: {
        maxRetries: 3,
        autoExecute: true
    },
    SECURITY_LEVEL: 'high', // 'low', 'medium', 'high'
};
