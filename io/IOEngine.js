const chokidar = require('chokidar');
const clipboard = require('clipboardy');
const say = require('say');
const config = require('../config');
const memory = require('../memory/MemoryManager');

class IOEngine {
    constructor() {
        this.watchers = [];
    }

    startFSWatcher(dir = config.ROOT_DIR) {
        console.log(`[+] FS Background Watcher Active`);
        const watcher = chokidar.watch(dir, {
            ignored: [
                '**/node_modules/**',
                '**/data/**',
                '**/.git/**',
                '**/package-lock.json'
            ],
            persistent: true,
            ignoreInitial: true // Don't spam on startup
        });

        watcher.on('all', (event, path) => {
            // Memory storage is silent, logging is only for important events
            memory.addShortTerm(`File system event: ${event}: ${path}`, { type: 'fs_event', path, event });
            // Only log if not in ignored paths (Extra safety)
            if (!path.includes('node_modules') && !path.includes('data')) {
                console.log(`[FS EVENT] ${event}: ${path}`);
            }
        });

        this.watchers.push(watcher);
    }

    startClipboardMonitor() {
        console.log("Starting Clipboard Monitor");
        let lastContent = '';
        setInterval(async () => {
            try {
                const currentContent = await clipboard.read();
                if (currentContent && currentContent !== lastContent) {
                    lastContent = currentContent;
                    console.log(`[CLIPBOARD] New content detected`);
                    memory.addShortTerm(currentContent, { type: 'clipboard' });
                }
            } catch (e) {
                // Silently handle empty clipboard or errors
            }
        }, 2000);
    }

    async speak(text) {
        return new Promise((resolve) => {
            say.speak(text, null, 1.0, (err) => {
                if (err) console.error('TTS Error:', err);
                resolve();
            });
        });
    }

    async listen() {
        // Implementation for mic input → STT (whisper or similar)
        // For now, return a placeholder as it requires specific binaries
        console.log("Listening... (Input simulation)");
    }
}

module.exports = new IOEngine();
