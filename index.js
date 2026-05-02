const readline = require('readline');
const chalk = require('chalk');
const figlet = require('figlet');
const boxen = require('boxen');
const config = require('./config');
const memory = require('./memory/MemoryManager');
const moduleManager = require('./core/ModuleManager');
const agentSystem = require('./core/AgentSystem');
const ioEngine = require('./io/IOEngine');
const featureGenerator = require('./core/FeatureGenerator');
const voiceInput = require('./core/VoiceInputEngine');
const autoTrigger = require('./core/AutoTriggerEngine');
const kaliPersonality = require('./core/KaliPersonality');
const autonomousManager = require('./core/AutonomousInteractionManager');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const theme = {
    primary: chalk.hex('#FF003C').bold, // KALI Red
    secondary: chalk.cyan,
    accent: chalk.yellow,
    dim: chalk.gray,
    success: chalk.greenBright,
    kali: chalk.hex('#8B0000').bold // Dark KALI Red
};

function clearTerminal() {
    process.stdout.write('\x1Bc');
}

function showBanner() {
    console.log(theme.kali(figlet.textSync('KALI', { font: 'Slant' })));
    console.log(boxen(
        `${theme.kali('PERSONALITY:')} Autonomous Agent Inspired by Hindu Mythology\n` +
        `${theme.secondary('ROLE:')} Destroy illusion, expose avoidance, force clarity\n` +
        `${theme.kali('MODE:')} Ruthless, Confrontational, Unforgiving`,
        { padding: 1, margin: 1, borderStyle: 'double', borderColor: 'red' }
    ));
}

async function boot() {
    clearTerminal();
    console.log(theme.kali('[🔥] Awakening KALI...'));

    // Check if Ollama is available
    try {
        const ollama = require('./core/OllamaProvider');
        await ollama.chat([{ role: 'user', content: 'test' }]);
        console.log(theme.success('✅ Ollama connection established'));
    } catch (error) {
        console.log(theme.primary('⚠️  Ollama not available - running in simulation mode'));
        console.log(theme.dim('   Make sure Ollama is running: ollama serve'));
    }

    await moduleManager.loadModules();
    ioEngine.startFSWatcher();
    ioEngine.startClipboardMonitor();
    
    // Start advanced AI systems
    console.log(theme.dim('[🎤] Starting Voice Recognition...'));
    voiceInput.startContinuousListening();
    
    console.log(theme.dim('[🧠] Starting Auto-Trigger Intelligence...'));
    autoTrigger.start();
    
    // Start KALI personality systems
    console.log(theme.kali('[🔥] Starting KALI Autonomous Engine...'));
    autonomousManager.start();
    
    // Setup auto-trigger event handling
    autoTrigger.on('triggerExecuted', (data) => {
        console.log(theme.accent(`[AUTO] ${data.trigger.description}`));
        if (data.result && Array.isArray(data.result)) {
            data.result.forEach((res, i) => {
                const status = res.status === 'success' ? theme.success('OK') : theme.primary('FAIL');
                console.log(`${theme.secondary('║')} [AUTO-${i + 1}] ${status} | ${res.result || res.error}`);
            });
        }
    });

    // Setup autonomous intervention handling
    autonomousManager.on('autonomousIntervention', (data) => {
        console.log(theme.kali(`[KALI] Intensity: ${data.intensity}/10`));
    });

    showBanner();

    console.log(`${theme.kali('COMMANDS:')} type 'help' | 'kali status' | 'voice start' | 'auto start'`);
    console.log(theme.dim('------------------------------------------------------------'));
    console.log(theme.kali('🔥 KALI Personality: Active - Will confront and question'));
    console.log(theme.success('🎤 Voice Control: Active - Say "Hey Kali" to wake'));
    console.log(theme.success('🧠 Auto-Trigger: Active - Monitoring for intelligent actions'));
    console.log(theme.kali('⚡ Autonomous: Active - Will question if you remain silent'));
    console.log(theme.dim('------------------------------------------------------------'));

    const setPrompt = () => {
        if (!rl.closed) {
            rl.setPrompt(`${theme.kali('KALI')}@${theme.secondary('AI')} > `);
            rl.prompt();
        }
    };

    setPrompt();

    rl.on('line', async (line) => {
        const input = line.trim();
        
        // FAST PATH: System commands - no personality, no AI processing
        if (isSystemCommand(input)) {
            await handleSystemCommand(input);
            setPrompt();
            return;
        }
        
        // Update autonomous manager with user input
        const kaliResponse = autonomousManager.onUserInput(input);
        
        if (!input) {
            // Handle empty input with KALI personality
            const emptyResponse = kaliPersonality.getResponse('');
            console.log(theme.kali(`KALI: ${emptyResponse}`));
            await ioEngine.speak(emptyResponse);
            setPrompt();
            return;
        }

        if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
            console.log(theme.kali('KALI: Session ending. Progress waits for no one.'));
            
            // Graceful shutdown
            console.log(theme.dim('🛑 Shutting down AI systems...'));
            voiceInput.stopListening();
            autoTrigger.stop();
            autonomousManager.stop();
            
            rl.close();
            process.exit(0);
        }

        if (input.toLowerCase() === 'help' || input.toLowerCase() === 'ls') {
            showHelp();
            setPrompt();
            return;
        }

        // KALI personality commands - handled by fast path
        if (input.toLowerCase().startsWith('kali')) {
            return; // Already handled by handleSystemCommand
        }

        // Voice control commands - handled by fast path
        if (input.toLowerCase().startsWith('voice')) {
            return; // Already handled by handleSystemCommand
        }

        // Auto-trigger control commands - handled by fast path
        if (input.toLowerCase().startsWith('auto')) {
            return; // Already handled by handleSystemCommand
        }

        if (input.toLowerCase().startsWith('add feature')) {
            const desc = input.replace('add feature', '').trim();
            console.log(theme.accent(`\n[!] Initiating Dark Forge for: ${desc}`));
            const result = await featureGenerator.generateModule(desc);
            console.log(theme.success(`[+] Module '${result.moduleName}' generated. Injecting...`));
            await moduleManager.loadModules();
            setPrompt();
            return;
        }

        // Logic processing with KALI personality for user commands only
        try {
            // Show immediate feedback for better UX
            const startTime = Date.now();
            process.stdout.write(theme.kali('[🔥 KALI Thinking...]\r'));
            
            // Get KALI's personality response first
            const personalityResponse = kaliResponse || kaliPersonality.getResponse(input, {
                hasCommands: moduleManager.getAvailableCommands().length > 0
            });
            
            let result;
            // Execute actual command through AI system for non-system commands
            try {
                result = await agentSystem.handleTask(input);
            } catch (error) {
                result = [{ status: 'failed', error: error.message }];
            }
            
            const elapsed = Date.now() - startTime;
            process.stdout.write(' '.repeat(25) + '\r'); // Clear thinking line

            // Display KALI's response
            console.log(`\n${theme.kali('🔥 KALI:')} ${personalityResponse}`);
            
            // Display command results if any
            if (result && Array.isArray(result)) {
                console.log(`\n${theme.secondary('╔══ EXECUTION RESULTS')}`);
                console.log(`${theme.secondary('║')} Response time: ${elapsed}ms`);
                result.forEach((res, i) => {
                    const status = res.status === 'success' ? theme.success('OK') : theme.primary('FAIL');
                    console.log(`${theme.secondary('║')} [${i + 1}] ${status} | ${res.result || res.error}`);
                });
                console.log(`${theme.secondary('╚════════════════════')}\n`);
            }

            // Voice Output with KALI personality
            if (personalityResponse) {
                await ioEngine.speak(personalityResponse);
            }

            memory.addShortTerm(input, { role: 'user' });
            memory.addShortTerm(`KALI: ${personalityResponse}`, { role: 'assistant' });

        } catch (error) {
            process.stdout.write(' '.repeat(25) + '\r'); // Clear thinking line
            const errorResponse = "System failed. Yeh problem hai tumhara ya mera?"
            console.error(`\n${theme.kali('[KALI ERROR]')} ${errorResponse}`);
            await ioEngine.speak(errorResponse);
        }

        setPrompt();
    });

    rl.on('error', (err) => {
        console.error(`Readline error: ${err.message}`);
    });

    rl.on('close', () => {
        console.log('\nDemon Kali session ended.');
        process.exit(0);
    });
}

boot().catch(console.error);

// Helper methods for fast command processing
function isSystemCommand(input) {
    const systemCommands = ['voice', 'auto', 'kali', 'help', 'ls', 'exit', 'quit', 'add feature'];
    return systemCommands.some(cmd => input.toLowerCase().startsWith(cmd));
}

async function handleSystemCommand(input) {
    const cmd = input.toLowerCase();
    
    if (cmd === 'help' || cmd === 'ls') {
        showHelp();
        return;
    }
    
    if (cmd.startsWith('voice')) {
        const voiceCmd = cmd.replace('voice', '').trim();
        if (voiceCmd === 'start') {
            voiceInput.startContinuousListening();
            console.log(theme.success('🎤 Voice listening started'));
        } else if (voiceCmd === 'stop') {
            voiceInput.stopListening();
            console.log(theme.primary('🔇 Voice listening stopped'));
        } else if (voiceCmd === 'test') {
            voiceInput.testVoiceSystem().then(command => {
                console.log(theme.success(`✅ Voice command: "${command}"`));
                agentSystem.handleTask(command).then(result => {
                    console.log(theme.secondary('╔══ VOICE EXECUTION RESULTS'));
                    if (Array.isArray(result)) {
                        result.forEach((res, i) => {
                            const status = res.status === 'success' ? theme.success('OK') : theme.primary('FAIL');
                            console.log(`${theme.secondary('║')} [${i + 1}] ${status} | ${res.result || res.error}`);
                        });
                    }
                    console.log(`${theme.secondary('╚════════════════════')}\n`);
                });
            }).catch(err => {
                console.error(theme.primary('❌ Voice test failed:'), err.message);
            });
        }
        return;
    }
    
    if (cmd.startsWith('auto')) {
        const autoCmd = cmd.replace('auto', '').trim();
        if (autoCmd === 'start') {
            autoTrigger.start();
            console.log(theme.success('🧠 Auto-trigger engine started'));
        } else if (autoCmd === 'stop') {
            autoTrigger.stop();
            console.log(theme.primary('🛑 Auto-trigger engine stopped'));
        } else if (autoCmd === 'status') {
            console.log(theme.accent('🧠 Auto-Trigger Status:'));
            console.log(` - Status: ${autoTrigger.isActive ? theme.success('Active') : theme.primary('Inactive')}`);
            console.log(` - Files monitored: ${autoTrigger.context.lastFiles.length}`);
            console.log(` - Clipboard events: ${autoTrigger.context.lastClipboard.length}`);
            console.log(` - System events: ${autoTrigger.context.systemEvents.length}`);
            
            const cooldownStatus = autoTrigger.getCooldownStatus();
            if (Object.keys(cooldownStatus).length > 0) {
                console.log(theme.accent('\n🕒 Active Cooldowns:'));
                Object.entries(cooldownStatus).forEach(([trigger, status]) => {
                    const remainingSecs = Math.ceil(status.remainingCooldown / 1000);
                    console.log(` - ${trigger}: ${remainingSecs}s remaining`);
                });
            } else {
                console.log(theme.success('\n✅ No active cooldowns'));
            }
        } else if (autoCmd === 'clear') {
            autoTrigger.clearCooldowns();
            console.log(theme.success('🧹 Auto-Trigger cooldowns cleared'));
        } else if (autoCmd === 'reset') {
            autoTrigger.stop();
            setTimeout(() => autoTrigger.start(), 1000);
            console.log(theme.success('🔄 Auto-Trigger engine reset'));
        }
        return;
    }
}

async function handleKaliCommand(input) {
    const cmd = input.toLowerCase().replace('kali', '').trim();
    
    if (cmd === 'status') {
        const state = autonomousManager.getState();
        console.log(theme.kali('\n🔥 KALI STATE:'));
        console.log(` - Mood: ${state.personalityState.mood}`);
        console.log(` - Intensity: ${state.intensity}/10`);
        console.log(` - Consecutive Inactivity: ${state.personalityState.consecutiveInactivity}`);
        console.log(` - Delays Detected: ${state.personalityState.patterns.delays.length}`);
        console.log(` - Excuses Detected: ${state.personalityState.patterns.excuses.length}`);
        console.log(` - Topic Changes: ${state.personalityState.patterns.topicChanges.length}`);
        console.log('\n');
    } else if (cmd.startsWith('mood')) {
        const mood = cmd.replace('mood', '').trim();
        if (['neutral', 'confrontational', 'disappointed'].includes(mood)) {
            kaliPersonality.setMood(mood);
            console.log(theme.kali(`KALI: Mood set to ${mood}`));
        } else {
            console.log(theme.kali('KALI: Valid moods: neutral, confrontational, disappointed'));
        }
    } else if (cmd.startsWith('intensity')) {
        const intensity = parseInt(cmd.replace('intensity', '').trim());
        if (!isNaN(intensity) && intensity >= 0 && intensity <= 10) {
            autonomousManager.setIntensity(intensity);
            console.log(theme.kali(`KALI: Intensity set to ${intensity}/10`));
        } else {
            console.log(theme.kali('KALI: Intensity must be 0-10'));
        }
    } else {
        console.log(theme.kali('KALI: Unknown command. Type "help" for options.'));
    }
}

function showHelp() {
    const commands = moduleManager.getAvailableCommands();
    console.log(theme.secondary('\nAvailable Capabilities:'));
    commands.forEach(cmd => {
        console.log(` - ${theme.primary(cmd.name.padEnd(20))} ${theme.dim('|')} ${cmd.description}`);
    });
    console.log('\n');
    console.log(theme.kali('KALI Commands:'));
    console.log(` - ${theme.primary('kali status'.padEnd(20))} ${theme.dim('|')} Show KALI personality state`);
    console.log(` - ${theme.primary('kali mood [mood]'.padEnd(20))} ${theme.dim('|')} Set KALI mood (neutral/confrontational/disappointed)`);
    console.log(` - ${theme.primary('kali intensity [0-10]'.padEnd(20))} ${theme.dim('|')} Set confrontation intensity`);
    console.log('\n');
    console.log(theme.accent('Voice Commands:'));
    console.log(` - ${theme.primary('voice start'.padEnd(20))} ${theme.dim('|')} Start voice listening`);
    console.log(` - ${theme.primary('voice stop'.padEnd(20))} ${theme.dim('|')} Stop voice listening`);
    console.log(` - ${theme.primary('voice test'.padEnd(20))} ${theme.dim('|')} Test voice recognition`);
    console.log('\n');
    console.log(theme.accent('Auto-Trigger Commands:'));
    console.log(` - ${theme.primary('auto start'.padEnd(20))} ${theme.dim('|')} Start auto-trigger engine`);
    console.log(` - ${theme.primary('auto stop'.padEnd(20))} ${theme.dim('|')} Stop auto-trigger engine`);
    console.log(` - ${theme.primary('auto status'.padEnd(20))} ${theme.dim('|')} Show auto-trigger status and cooldowns`);
    console.log(` - ${theme.primary('auto clear'.padEnd(20))} ${theme.dim('|')} Clear all cooldowns`);
    console.log(` - ${theme.primary('auto reset'.padEnd(20))} ${theme.dim('|')} Reset auto-trigger engine`);
    console.log('\n');
}
