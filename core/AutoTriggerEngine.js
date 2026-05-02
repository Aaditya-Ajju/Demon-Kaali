const chokidar = require('chokidar');
const clipboard = require('clipboardy');
const EventEmitter = require('events');
const memory = require('../memory/MemoryManager');
const agentSystem = require('./AgentSystem');
const config = require('../config');

class AutoTriggerEngine extends EventEmitter {
    constructor() {
        super();
        this.isActive = false;
        this.triggers = new Map();
        this.context = {
            lastFiles: [],
            lastClipboard: [],
            systemEvents: [],
            userPatterns: new Map(),
            timePatterns: new Map()
        };
        this.intelligence = new IntelligenceEngine();
        
        // Add cooldown system to prevent spam
        this.triggerCooldowns = new Map();
        this.lastTriggerTimes = new Map();
        this.cooldownPeriod = 30000; // 30 seconds cooldown per trigger type
        this.globalCooldown = 5000; // 5 seconds between any triggers
        this.lastGlobalTrigger = 0;
        
        // Store intervals for proper cleanup
        this.intervals = [];
        this.watchers = [];
    }

    async start() {
        console.log('🧠 Starting Auto-Trigger Intelligence Engine...');
        this.isActive = true;
        
        // Start all monitoring systems
        this.startFileIntelligence();
        this.startClipboardIntelligence();
        this.startSystemIntelligence();
        this.startTimeIntelligence();
        this.startPatternLearning();
        
        console.log('✅ Auto-Trigger Engine Active - Monitoring for intelligent actions');
    }

    startFileIntelligence() {
        const watcher = chokidar.watch(config.ROOT_DIR, {
            ignored: ['**/node_modules/**', '**/data/**', '**/.git/**'],
            persistent: true,
            ignoreInitial: true
        });

        watcher.on('all', async (event, filePath) => {
            if (!this.isActive) return;
            
            const fileInfo = {
                event,
                path: filePath,
                timestamp: Date.now(),
                type: this.getFileType(filePath)
            };
            
            // Update context
            this.context.lastFiles.unshift(fileInfo);
            if (this.context.lastFiles.length > 10) this.context.lastFiles.pop();
            
            // Analyze for triggers
            await this.analyzeFileEvent(fileInfo);
        });
        
        this.watchers.push(watcher);
    }

    startClipboardIntelligence() {
        let lastContent = '';
        
        const interval = setInterval(async () => {
            if (!this.isActive) return;
            
            try {
                const currentContent = await clipboard.read();
                if (currentContent && currentContent !== lastContent) {
                    lastContent = currentContent;
                    
                    const clipboardInfo = {
                        content: currentContent,
                        timestamp: Date.now(),
                        type: this.analyzeContentType(currentContent)
                    };
                    
                    this.context.lastClipboard.unshift(clipboardInfo);
                    if (this.context.lastClipboard.length > 5) this.context.lastClipboard.pop();
                    
                    await this.analyzeClipboardEvent(clipboardInfo);
                }
            } catch (e) {
                // Handle clipboard errors silently
            }
        }, 1000);
        
        this.intervals.push(interval);
    }

    startSystemIntelligence() {
        // Monitor system events (CPU, memory, network, etc.)
        const interval = setInterval(async () => {
            if (!this.isActive) return;
            
            const systemInfo = {
                timestamp: Date.now(),
                cpu: this.getCPUUsage(),
                memory: this.getMemoryUsage(),
                activeWindow: this.getActiveWindow(),
                networkActivity: this.getNetworkActivity()
            };
            
            this.context.systemEvents.unshift(systemInfo);
            if (this.context.systemEvents.length > 20) this.context.systemEvents.pop();
            
            await this.analyzeSystemEvent(systemInfo);
        }, 30000); // Check every 30 seconds instead of 5
        
        this.intervals.push(interval);
    }

    startTimeIntelligence() {
        // Time-based triggers
        const interval = setInterval(async () => {
            if (!this.isActive) return;
            
            const now = new Date();
            const timeContext = {
                hour: now.getHours(),
                minute: now.getMinutes(),
                day: now.getDay(),
                timestamp: Date.now()
            };
            
            await this.analyzeTimeEvent(timeContext);
        }, 60000); // Check every minute
        
        this.intervals.push(interval);
    }

    startPatternLearning() {
        // Pattern learning and adaptation
        const interval = setInterval(async () => {
            if (!this.isActive) return;
            
            this.intelligence.learnFromContext(this.context);
        }, 300000); // Learn every 5 minutes
        
        this.intervals.push(interval);
    }

    async analyzeFileEvent(fileInfo) {
        const triggers = [
            {
                condition: () => fileInfo.path.includes('.js') && fileInfo.event === 'change',
                action: 'auto_save_backup',
                priority: 'medium',
                description: 'Auto-backup JavaScript file on change'
            },
            {
                condition: () => fileInfo.path.includes('error') && fileInfo.event === 'add',
                action: 'analyze_error_log',
                priority: 'high',
                description: 'Analyze error log automatically'
            },
            {
                condition: () => fileInfo.path.endsWith('.md') && fileInfo.event === 'change',
                action: 'update_documentation_index',
                priority: 'low',
                description: 'Update documentation index'
            },
            {
                condition: () => fileInfo.path.includes('package.json') && fileInfo.event === 'change',
                action: 'check_dependencies',
                priority: 'medium',
                description: 'Check for dependency updates'
            }
        ];

        for (const trigger of triggers) {
            if (trigger.condition()) {
                await this.executeTrigger(trigger, fileInfo);
            }
        }
    }

    async analyzeClipboardEvent(clipboardInfo) {
        const triggers = [
            {
                condition: () => clipboardInfo.content.includes('http') && clipboardInfo.content.length < 200,
                action: 'analyze_url',
                priority: 'medium',
                description: 'Analyze URL in clipboard'
            },
            {
                condition: () => clipboardInfo.content.includes('error') && clipboardInfo.content.length > 50,
                action: 'debug_error',
                priority: 'high',
                description: 'Debug error from clipboard'
            },
            {
                condition: () => clipboardInfo.type === 'code' && clipboardInfo.content.length > 100,
                action: 'code_review',
                priority: 'medium',
                description: 'Auto code review'
            },
            {
                condition: () => clipboardInfo.content.includes('password') || clipboardInfo.content.includes('secret'),
                action: 'security_alert',
                priority: 'critical',
                description: 'Security alert for sensitive data'
            }
        ];

        for (const trigger of triggers) {
            if (trigger.condition()) {
                await this.executeTrigger(trigger, clipboardInfo);
            }
        }
    }

    async analyzeSystemEvent(systemInfo) {
        const triggers = [
            {
                condition: () => systemInfo.memory > 80,
                action: 'memory_cleanup',
                priority: 'high',
                description: 'High memory usage detected'
            },
            {
                condition: () => systemInfo.cpu > 90,
                action: 'process_analysis',
                priority: 'high',
                description: 'High CPU usage detected'
            },
            {
                condition: () => systemInfo.activeWindow.includes('code'),
                action: 'developer_mode',
                priority: 'low',
                description: 'Developer mode activated'
            }
        ];

        for (const trigger of triggers) {
            if (trigger.condition()) {
                await this.executeTrigger(trigger, systemInfo);
            }
        }
    }

    async analyzeTimeTriggers(timeContext) {
        const triggers = [
            {
                condition: () => timeContext.hour === 9 && timeContext.minute === 0,
                action: 'morning_briefing',
                priority: 'medium',
                description: 'Daily morning briefing'
            },
            {
                condition: () => timeContext.hour === 17 && timeContext.minute === 30,
                action: 'end_day_summary',
                priority: 'low',
                description: 'End of day summary'
            },
            {
                condition: () => timeContext.day === 1 && timeContext.hour === 10,
                action: 'monthly_report',
                priority: 'low',
                description: 'Monthly activity report'
            }
        ];

        for (const trigger of triggers) {
            if (trigger.condition()) {
                await this.executeTrigger(trigger, timeContext);
            }
        }
    }

    async executeTrigger(trigger, context) {
        // Check cooldowns to prevent spam
        if (!this.canExecuteTrigger(trigger.action)) {
            return; // Skip due to cooldown
        }

        console.log(`🎯 Auto-Trigger: ${trigger.description}`);
        
        try {
            // Execute the action through agent system
            const result = await agentSystem.handleTask(trigger.action);
            
            // Update cooldown tracking
            this.updateTriggerCooldown(trigger.action);
            
            // Log the trigger execution
            memory.addShortTerm(`Auto-trigger executed: ${trigger.action}`, {
                type: 'auto_trigger',
                trigger: trigger.description,
                result: result,
                timestamp: Date.now()
            });
            
            // Emit event for other systems
            this.emit('triggerExecuted', {
                trigger,
                context,
                result
            });
            
        } catch (error) {
            console.error(`Auto-Trigger failed: ${trigger.action}`, error);
        }
    }

    canExecuteTrigger(triggerAction) {
        const now = Date.now();
        
        // Check global cooldown
        if (now - this.lastGlobalTrigger < this.globalCooldown) {
            return false;
        }
        
        // Check specific trigger cooldown
        const lastTriggerTime = this.lastTriggerTimes.get(triggerAction) || 0;
        if (now - lastTriggerTime < this.cooldownPeriod) {
            return false;
        }
        
        return true;
    }

    updateTriggerCooldown(triggerAction) {
        const now = Date.now();
        this.lastGlobalTrigger = now;
        this.lastTriggerTimes.set(triggerAction, now);
    }

    // Helper methods
    getFileType(filePath) {
        const ext = filePath.split('.').pop().toLowerCase();
        const typeMap = {
            'js': 'code', 'py': 'code', 'java': 'code', 'cpp': 'code',
            'md': 'documentation', 'txt': 'text', 'json': 'data',
            'jpg': 'image', 'png': 'image', 'gif': 'image',
            'mp3': 'audio', 'mp4': 'video', 'pdf': 'document'
        };
        return typeMap[ext] || 'unknown';
    }

    analyzeContentType(content) {
        if (content.includes('http')) return 'url';
        if (content.includes('function') || content.includes('class')) return 'code';
        if (content.includes('error') || content.includes('exception')) return 'error';
        if (content.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)) return 'email';
        return 'text';
    }

    getCPUUsage() {
        // Simulated CPU usage
        return Math.random() * 100;
    }

    getMemoryUsage() {
        const used = process.memoryUsage().heapUsed / 1024 / 1024;
        const total = process.memoryUsage().heapTotal / 1024 / 1024;
        const percentage = (used / total) * 100;
        
        // Only return high usage if actually high (>85% and >100MB)
        if (used > 100 && percentage > 85) {
            return percentage;
        }
        
        return Math.min(percentage, 70); // Cap at 70% for normal usage
    }

    getActiveWindow() {
        // Simulated active window
        return 'code';
    }

    getNetworkActivity() {
        // Simulated network activity
        return Math.random() > 0.5 ? 'active' : 'idle';
    }

    stop() {
        console.log('🛑 Stopping Auto-Trigger Engine...');
        this.isActive = false;
        this.clearCooldowns();
    }

    clearCooldowns() {
        this.triggerCooldowns.clear();
        this.lastTriggerTimes.clear();
        this.lastGlobalTrigger = 0;
    }

    getCooldownStatus() {
        const now = Date.now();
        const status = {};
        
        for (const [trigger, lastTime] of this.lastTriggerTimes.entries()) {
            const timeSince = now - lastTime;
            const remainingCooldown = Math.max(0, this.cooldownPeriod - timeSince);
            status[trigger] = {
                lastTrigger: lastTime,
                timeSince: timeSince,
                remainingCooldown: remainingCooldown
            };
        }
        
        return status;
    }
}

class IntelligenceEngine {
    constructor() {
        this.patterns = new Map();
        this.userPreferences = new Map();
    }

    learnFromContext(context) {
        // Machine learning implementation
        console.log('🧠 Learning from user patterns...');
        
        // Analyze file patterns
        this.analyzeFilePatterns(context.lastFiles);
        
        // Analyze time patterns
        this.analyzeTimePatterns(context.systemEvents);
        
        // Update user preferences
        this.updatePreferences(context);
    }

    analyzeFilePatterns(files) {
        // Pattern recognition for file operations
        const fileTypes = {};
        files.forEach(file => {
            fileTypes[file.type] = (fileTypes[file.type] || 0) + 1;
        });
        
        // Store patterns for future predictions
        this.patterns.set('fileTypes', fileTypes);
    }

    analyzeTimePatterns(events) {
        // Time-based pattern recognition
        const hourlyActivity = new Array(24).fill(0);
        events.forEach(event => {
            const hour = new Date(event.timestamp).getHours();
            hourlyActivity[hour]++;
        });
        
        this.patterns.set('hourlyActivity', hourlyActivity);
    }

    updatePreferences(context) {
        // Update user preferences based on behavior
        // This would involve more sophisticated ML in production
    }

    predictNextAction() {
        // Predict what user might want to do next
        return 'open_google'; // Placeholder
    }
}

module.exports = new AutoTriggerEngine();
