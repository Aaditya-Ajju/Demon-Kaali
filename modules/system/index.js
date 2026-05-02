const { exec } = require('child_process');
const os = require('os');
const fs = require('fs');

class SystemModule {
    getMetadata() {
        return {
            name: 'system',
            description: 'Core system control and monitoring',
            commands: [
                { name: 'open_app', handler: 'openApp', description: 'Open a local application', params: ['appName'] },
                { name: 'open_google', handler: 'openGoogle', description: 'Open Google in browser' },
                { name: 'run_shell', handler: 'runShell', description: 'Run a shell command', params: ['command'] },
                { name: 'get_sys_info', handler: 'getSysInfo', description: 'Get hardware and OS info' },
                { name: 'list_processes', handler: 'listProcesses', description: 'List running processes' },
                { name: 'kill_process', handler: 'killProcess', description: 'Kill a process by PID', params: ['pid'] },
                { name: 'get_battery', handler: 'getBattery', description: 'Get battery status' },
                { name: 'set_volume', handler: 'setVolume', description: 'Set system volume', params: ['level'] },
                { name: 'take_screenshot', handler: 'takeScreenshot', description: 'Take a screen capture' },
                { name: 'reboot', handler: 'reboot', description: 'Reboot the system' },
                { name: 'shutdown', handler: 'shutdown', description: 'Shutdown the system' }
            ]
        };
    }

    async openApp({ appName }) {
        return new Promise((resolve, reject) => {
            exec(`start "" "${appName}"`, (err) => {
                if (err) reject(err);
                else resolve(`Opening ${appName}`);
            });
        });
    }

    async openGoogle() {
        exec('start "" "https://www.google.com"');
        return "Opening Google in your browser.";
    }

    async runShell({ command }) {
        return new Promise((resolve, reject) => {
            exec(command, (err, stdout, stderr) => {
                if (err) resolve(stderr);
                else resolve(stdout);
            });
        });
    }

    async getSysInfo() {
        return {
            platform: os.platform(),
            release: os.release(),
            arch: os.arch(),
            cpus: os.cpus().length,
            freeMem: Math.round(os.freemem() / 1024 / 1024) + ' MB',
            totalMem: Math.round(os.totalmem() / 1024 / 1024) + ' MB',
            uptime: Math.round(os.uptime() / 3600) + ' hours'
        };
    }

    async listProcesses() {
        // Platform dependent command
        return await this.runShell({ command: 'tasklist' });
    }

    async killProcess({ pid }) {
        return new Promise((resolve, reject) => {
            exec(`taskkill /PID ${pid} /F`, (err, stdout, stderr) => {
                if (err) {
                    reject(new Error(`Failed to kill process ${pid}: ${stderr || err.message}`));
                } else {
                    resolve(`Process ${pid} terminated`);
                }
            });
        });
    }

    async getBattery() {
        return `Battery status: [Simulated] 85% remaining, 2 hours estimated`;
    }

    async setVolume({ level }) {
        return `Volume set to ${level}% [Simulated]`;
    }

    async takeScreenshot() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `screenshot-${timestamp}.png`;
        return `Screenshot saved as ${filename} [Simulated]`;
    }

    async reboot() {
        exec('shutdown /r /t 10');
        return 'System will reboot in 10 seconds';
    }

    async shutdown() {
        exec('shutdown /s /t 10');
        return 'System will shutdown in 10 seconds';
    }
}

module.exports = SystemModule;
