const fs = require('fs');
const path = require('path');
const config = require('../config');

class ModuleManager {
    constructor() {
        this.modules = new Map();
        this.commands = new Map();
    }

    async loadModules() {
        const modulesDir = config.MODULES_DIR;
        if (!fs.existsSync(modulesDir)) {
            fs.mkdirSync(modulesDir);
        }

        const folders = fs.readdirSync(modulesDir);
        for (const folder of folders) {
            const modulePath = path.join(modulesDir, folder, 'index.js');
            if (fs.existsSync(modulePath)) {
                try {
                    const ModuleClass = require(modulePath);
                    const moduleInstance = new ModuleClass();

                    // Self-registration
                    const meta = moduleInstance.getMetadata();
                    this.modules.set(meta.name, {
                        instance: moduleInstance,
                        metadata: meta
                    });

                    // Register commands
                    if (meta.commands) {
                        for (const cmd of meta.commands) {
                            if (typeof moduleInstance[cmd.handler] === 'function') {
                                this.commands.set(cmd.name, {
                                    module: meta.name,
                                    handler: moduleInstance[cmd.handler].bind(moduleInstance),
                                    description: cmd.description,
                                    params: cmd.params
                                });
                            }
                        }
                    }
                    console.log(`Loaded module: ${meta.name}`);
                } catch (error) {
                    console.error(`Failed to load module ${folder}:`, error);
                }
            }
        }
    }

    async executeCommand(commandName, args) {
        if (this.commands.has(commandName)) {
            const cmd = this.commands.get(commandName);
            return await cmd.handler(args);
        } else {
            throw new Error(`Command ${commandName} not found.`);
        }
    }

    getAvailableCommands() {
        const list = [];
        this.commands.forEach((cmd, name) => {
            list.push({ name, description: cmd.description, module: cmd.module });
        });
        return list;
    }
}

module.exports = new ModuleManager();
