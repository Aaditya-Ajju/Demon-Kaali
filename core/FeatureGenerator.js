const fs = require('fs');
const path = require('path');
const ollama = require('./OllamaProvider');
const config = require('../config');

class FeatureGenerator {
    async generateModule(description) {
        console.log(`Generating module for: ${description}`);

        const prompt = `
        You are the Demon Kali Module Architect.
        The user wants a new module for: ${description}
        
        Create a Node.js class for this module.
        Follow this strict template:
        
        class NewModule {
            getMetadata() {
                return {
                    name: 'name_here',
                    description: 'description_here',
                    commands: [
                        { name: 'cmd_name', handler: 'handlerName', description: 'desc', params: ['p1'] }
                    ]
                };
            }
            async handlerName({ p1 }) {
                // Implementation here
            }
        }
        module.exports = NewModule;
        
        Provide only the code, no markdown blocks, no explanations.
        Make it functional and robust. Use standard Node.js libs (fs, path, child_process, crypto, etc).
        `;

        const code = await ollama.generate(prompt);

        // Extract metadata to get module name
        const nameMatch = code.match(/name:\s*'([^']+)'/);
        const moduleName = nameMatch ? nameMatch[1] : `auto_${Date.now()}`;

        const moduleDir = path.join(config.MODULES_DIR, moduleName);
        if (!fs.existsSync(moduleDir)) fs.mkdirSync(moduleDir);

        fs.writeFileSync(path.join(moduleDir, 'index.js'), code);
        return { status: 'success', moduleName, path: moduleDir };
    }
}

module.exports = new FeatureGenerator();
