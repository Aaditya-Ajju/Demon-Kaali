const { Ollama } = require('ollama');
const config = require('../config');

class OllamaProvider {
    constructor() {
        this.ollama = new Ollama({ host: config.OLLAMA_URL });
        this.model = config.OLLAMA_MODEL;
    }

    async chat(messages, options = {}) {
        try {
            const response = await this.ollama.chat({
                model: this.model,
                messages,
                stream: false,
                ...options
            });
            return response.message.content;
        } catch (error) {
            console.error('Ollama Chat Error:', error);
            throw error;
        }
    }

    async generate(prompt, options = {}) {
        try {
            const response = await this.ollama.generate({
                model: this.model,
                prompt,
                stream: false,
                ...options
            });
            return response.response;
        } catch (error) {
            console.error('Ollama Generate Error:', error);
            throw error;
        }
    }

    async getEmbeddings(text) {
        try {
            const response = await this.ollama.embeddings({
                model: this.model,
                prompt: text
            });
            return response.embedding;
        } catch (error) {
            console.error('Ollama Embedding Error:', error);
            throw error;
        }
    }
}

module.exports = new OllamaProvider();
