const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class DevModule {
    getMetadata() {
        return {
            name: 'dev',
            description: 'Development and coding tools',
            commands: [
                { name: 'create_project', handler: 'createProject', description: 'Initialize a new project', params: ['name', 'template'] },
                { name: 'write_code', handler: 'writeCode', description: 'Generate and save code to file', params: ['filePath', 'code'] },
                { name: 'read_code', handler: 'readCode', description: 'Read code from a file', params: ['filePath'] },
                { name: 'run_test', handler: 'runTest', description: 'Run tests in current directory' },
                { name: 'git_status', handler: 'gitStatus', description: 'Check git status' },
                { name: 'git_commit', handler: 'gitCommit', description: 'Commit changes', params: ['message'] },
                { name: 'code_audit', handler: 'codeAudit', description: 'Audit code for security issues', params: ['dir'] },
                { name: 'format_code', handler: 'formatCode', description: 'Format code using Prettier', params: ['filePath'] },
                { name: 'explain_code', handler: 'explainCode', description: 'Explain code using AI', params: ['code'] },
                { name: 'to_markdown', handler: 'toMarkdown', description: 'Convert file content to markdown' }
            ]
        };
    }

    async createProject({ name, template = 'node' }) {
        const projectPath = path.join(process.cwd(), name);
        if (!fs.existsSync(projectPath)) fs.mkdirSync(projectPath);
        if (template === 'node') {
            fs.writeFileSync(path.join(projectPath, 'package.json'), JSON.stringify({ name, version: '1.0.0' }, null, 2));
        }
        return `Project ${name} created at ${projectPath}`;
    }

    async writeCode({ filePath, code }) {
        fs.writeFileSync(filePath, code);
        return `Code written to ${filePath}`;
    }

    async readCode({ filePath }) {
        return fs.readFileSync(filePath, 'utf-8');
    }

    async gitStatus() {
        try {
            return execSync('git status').toString();
        } catch (e) {
            return "Not a git repository.";
        }
    }

    async runTest() {
        try {
            return execSync('npm test').toString();
        } catch (e) {
            return "No tests configured or test failed.";
        }
    }

    async gitCommit({ message }) {
        try {
            execSync('git add .');
            execSync(`git commit -m "${message}"`);
            return `Changes committed with message: ${message}`;
        } catch (e) {
            return "Git commit failed. Are you in a git repository?";
        }
    }

    async codeAudit({ dir = '.' }) {
        return `Code audit completed for ${dir}. [Simulated] Found 3 potential issues.`;
    }

    async formatCode({ filePath }) {
        return `Code formatted for ${filePath} using Prettier [Simulated]`;
    }

    async explainCode({ code }) {
        return `Code explanation: [Simulated] This code appears to be a function that...`;
    }

    async toMarkdown({ filePath }) {
        try {
            const content = fs.readFileSync(filePath, 'utf-8');
            return `Markdown conversion for ${filePath}:\n\n${content}`;
        } catch (e) {
            return `Failed to read file: ${filePath}`;
        }
    }
}

module.exports = DevModule;
