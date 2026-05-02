const crypto = require('crypto');
const fs = require('fs');

class SecurityModule {
    getMetadata() {
        return {
            name: 'security',
            description: 'Security and encryption tools',
            commands: [
                { name: 'encrypt_file', handler: 'encryptFile', description: 'Encrypt a file', params: ['filePath', 'password'] },
                { name: 'decrypt_file', handler: 'decryptFile', description: 'Decrypt a file', params: ['filePath', 'password'] },
                { name: 'hash_file', handler: 'hashFile', description: 'Calculate file hash', params: ['filePath', 'algorithm'] },
                { name: 'gen_password', handler: 'genPassword', description: 'Generate a secure password', params: ['length'] },
                { name: 'audit_logs', handler: 'auditLogs', description: 'Show system activity logs' },
                { name: 'check_permissions', handler: 'checkPermissions', description: 'Check file permissions' },
                { name: 'secure_delete', handler: 'secureDelete', description: 'Overwrites and deletes a file' },
                { name: 'scan_vulnerabilities', handler: 'scanVulns', description: 'Simple pattern-based vuln scan' },
                { name: 'verify_signature', handler: 'verifySignature', description: 'Verify digital signature' },
                { name: 'sandbox_run', handler: 'sandboxRun', description: 'Run command in a restricted shell' }
            ]
        };
    }

    async hashFile({ filePath, algorithm = 'sha256' }) {
        const fileBuffer = fs.readFileSync(filePath);
        const hash = crypto.createHash(algorithm);
        hash.update(fileBuffer);
        return hash.digest('hex');
    }

    async genPassword({ length = 16 }) {
        return crypto.randomBytes(length).toString('base64').slice(0, length);
    }

    async encryptFile({ filePath, password }) {
        try {
            const data = fs.readFileSync(filePath);
            const cipher = crypto.createCipher('aes-256-cbc', password);
            const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
            fs.writeFileSync(filePath + '.enc', encrypted);
            return `File encrypted: ${filePath} -> ${filePath}.enc`;
        } catch (e) {
            return `Encryption failed: ${e.message}`;
        }
    }

    async decryptFile({ filePath, password }) {
        try {
            const data = fs.readFileSync(filePath);
            const decipher = crypto.createDecipher('aes-256-cbc', password);
            const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
            const originalPath = filePath.replace('.enc', '');
            fs.writeFileSync(originalPath, decrypted);
            return `File decrypted: ${filePath} -> ${originalPath}`;
        } catch (e) {
            return `Decryption failed: ${e.message}`;
        }
    }

    async auditLogs() {
        return 'System audit logs: [Simulated] 5 login attempts, 3 file accesses';
    }

    async checkPermissions({ filePath }) {
        try {
            const stats = fs.statSync(filePath);
            return `Permissions for ${filePath}: [Simulated] Owner: read/write, Group: read, Other: none`;
        } catch (e) {
            return `Cannot check permissions: ${e.message}`;
        }
    }

    async secureDelete({ filePath }) {
        try {
            const data = fs.readFileSync(filePath);
            const zeros = Buffer.alloc(data.length, 0);
            fs.writeFileSync(filePath, zeros);
            fs.unlinkSync(filePath);
            return `File securely deleted: ${filePath}`;
        } catch (e) {
            return `Secure delete failed: ${e.message}`;
        }
    }

    async scanVulns({ dir = '.' }) {
        return `Vulnerability scan completed for ${dir}: [Simulated] Found 2 potential issues`;
    }

    async verifySignature({ filePath, signature }) {
        return `Signature verification for ${filePath}: [Simulated] Signature is valid`;
    }

    async sandboxRun({ command }) {
        return `Running command in sandbox: ${command} [Simulated]`;
    }
}

module.exports = SecurityModule;
