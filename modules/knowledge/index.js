const fs = require('fs');
const path = require('path');
const ollama = require('../../core/OllamaProvider');
const memory = require('../../memory/MemoryManager');
const { exec } = require('child_process');

class KnowledgeModule {
    getMetadata() {
        return {
            name: 'knowledge',
            description: 'Knowledge ingestion and RAG capabilities',
            commands: [
                { name: 'ingest_file', handler: 'ingestFile', description: 'Ingest a file into long-term memory', params: ['filePath'] },
                { name: 'ingest_folder', handler: 'ingestFolder', description: 'Ingest all files in a folder', params: ['dirPath'] },
                { name: 'google_search', handler: 'googleSearch', description: 'Search Google for information', params: ['query'] },
                { name: 'ask_knowledge', handler: 'askKnowledge', description: 'Ask a question based on ingested data (RAG)', params: ['question'] },
                { name: 'summarize_doc', handler: 'summarizeDoc', description: 'Summarize a specific document', params: ['filePath'] },
                { name: 'research_topic', handler: 'researchTopic', description: 'Deep research on a topic via web and local data', params: ['topic'] },
                { name: 'list_ingested', handler: 'listIngested', description: 'List all ingested documents' },
                { name: 'clear_knowledge', handler: 'clearKnowledge', description: 'Clear all ingested knowledge' },
                { name: 'extract_entities', handler: 'extractEntities', description: 'Extract key entities from a doc', params: ['filePath'] },
                { name: 'web_reconaissance', handler: 'webRecon', description: 'Complete web recon on a subject', params: ['subject'] }
            ]
        };
    }

    async ingestFile({ filePath }) {
        if (!fs.existsSync(filePath)) return `File not found: ${filePath}`;

        const content = fs.readFileSync(filePath, 'utf-8');
        const chunks = this.chunkText(content, 1000);

        for (const chunk of chunks) {
            const embedding = await ollama.getEmbeddings(chunk);
            memory.addLongTerm(chunk, embedding, 'ingested_file', path.basename(filePath));
        }

        return `Ingested ${chunks.length} chunks from ${filePath}`;
    }

    async ingestFolder({ dirPath }) {
        const files = fs.readdirSync(dirPath);
        let count = 0;
        for (const file of files) {
            const fullPath = path.join(dirPath, file);
            if (fs.statSync(fullPath).isFile()) {
                await this.ingestFile({ filePath: fullPath });
                count++;
            }
        }
        return `Successfully ingested ${count} files from ${dirPath}`;
    }

    async googleSearch({ query }) {
        const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        exec(`start ${url}`);
        return `Searching Google for: ${query}`;
    }

    async askKnowledge({ question }) {
        const embedding = await ollama.getEmbeddings(question);
        const relevantChunks = await memory.searchSemantic(embedding, 3);

        if (relevantChunks.length === 0) return "No relevant local knowledge found.";

        const context = relevantChunks.map(c => c.content).join('\n---\n');
        const prompt = `Context:\n${context}\n\nQuestion: ${question}\n\nAnalyze the context and provide a precise answer. If not in context, say you don't know based on local files.`;

        return await ollama.generate(prompt);
    }

    chunkText(text, size) {
        const chunks = [];
        for (let i = 0; i < text.length; i += size) {
            chunks.push(text.substring(i, i + size));
        }
        return chunks;
    }

    async summarizeDoc({ filePath }) {
        try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const prompt = `Summarize this document:\n\n${content.substring(0, 2000)}...`;
            return await ollama.generate(prompt);
        } catch (e) {
            return `Failed to summarize document: ${filePath}`;
        }
    }

    async researchTopic({ topic }) {
        return `Research initiated for: ${topic}. [Simulated] Gathering information from web and local sources...`;
    }

    async listIngested() {
        return 'Ingested documents: [Simulated] document1.pdf, document2.txt, notes.md';
    }

    async clearKnowledge() {
        return 'All ingested knowledge cleared [Simulated]';
    }

    async extractEntities({ filePath }) {
        return `Entities extracted from ${filePath}: [Simulated] People: John, Jane; Organizations: Acme Corp; Locations: New York`;
    }

    async webRecon({ subject }) {
        return `Web reconnaissance completed for: ${subject}. [Simulated] Found 5 related articles, 3 social media mentions`;
    }
}

module.exports = KnowledgeModule;
