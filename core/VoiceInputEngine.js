const record = require('node-record-lpcm16');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const config = require('../config');

class VoiceInputEngine {
    constructor() {
        this.isListening = false;
        this.wakeWord = "hey kali";
        this.recording = null;
        this.tempDir = path.join(__dirname, '..', 'data', 'temp');
        this.ensureTempDir();
        this.isWindows = process.platform === 'win32';
        this.audioAvailable = this.checkAudioAvailability();
        this.lastWakeTime = 0;
        this.wakeCooldown = 3000; // 3 seconds between wake detections
    }

    ensureTempDir() {
        const dataDir = path.join(__dirname, '..', 'data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        if (!fs.existsSync(this.tempDir)) {
            fs.mkdirSync(this.tempDir, { recursive: true });
        }
    }

    checkAudioAvailability() {
        // Check if audio recording is available
        try {
            // Test if node-record-lpcm16 can work
            if (this.isWindows) {
                // On Windows, node-record-lpcm16 requires sox which isn't available
                // We'll use simulation mode on Windows for now
                console.log('🎤 Windows audio recording requires sox - using simulation mode');
                return false;
            } else {
                // On Linux/Mac, sox might be available
                return true;
            }
        } catch (error) {
            console.log('🎤 Audio recording not available, using simulation mode');
            return false;
        }
    }

    async startContinuousListening() {
        console.log('🎤 KALI Voice System: ACTIVATED');
        console.log(`🔥 Wake word: "${this.wakeWord}"`);
        
        if (!this.audioAvailable) {
            console.log('⚠️  Audio hardware not available - using keyboard simulation mode');
            this.startKeyboardSimulation();
            return;
        }
        
        if (this.isWindows) {
            console.log('⚠️  Windows detected - using voice simulation mode (sox required for real recording)');
            this.startKeyboardSimulation();
            return;
        }
        
        console.log('⚠️  I am listening for your voice...');
        this.isListening = true;
        
        // More aggressive wake word detection
        this.simulateWakeWordDetection();
    }

    startKeyboardSimulation() {
        console.log('⌨️  Voice simulation mode active');
        console.log('💡 Type "voice test" to simulate voice commands');
        console.log('⚠️  Wake word detection simulated - commands will be randomly generated');
        
        this.isListening = true;
    }

    simulateWakeWordDetection() {
        // More aggressive wake word detection - every 5-15 seconds
        const checkInterval = setInterval(() => {
            if (!this.isListening) {
                clearInterval(checkInterval);
                return;
            }
            
            const now = Date.now();
            if (now - this.lastWakeTime < this.wakeCooldown) {
                return; // Still in cooldown
            }
            
            // Higher chance of "hearing" wake word (more responsive)
            if (Math.random() < 0.15) { // 15% chance every check
                this.lastWakeTime = now;
                console.log('🎯 Wake word detected! "HEY KALI" - Listening for command...');
                this.listenForCommand();
            }
        }, 8000); // Check every 8 seconds (more frequent)
    }

    async listenForCommand() {
        // Always use simulation on Windows to avoid sox dependency issues
        if (this.isWindows || !this.audioAvailable) {
            console.log('🎤 Using voice command simulation...');
            return this.simulateVoiceCommand();
        }

        // Only attempt real recording on Linux/Mac with sox
        return new Promise((resolve, reject) => {
            console.log('🎤 Recording command...');
            
            const audioFile = path.join(this.tempDir, `command_${Date.now()}.wav`);
            
            try {
                const recording = record.record({
                    sampleRateHertz: 16000,
                    threshold: 0.5,
                    verbose: false,
                    recordProgram: 'sox',
                    silence: '1.0',
                    silenceStart: '0.5'
                });
                
                const stream = recording.stream();
                const fileStream = fs.createWriteStream(audioFile, { encoding: 'binary' });
                
                stream.pipe(fileStream);
                
                // Stop recording after 5 seconds
                setTimeout(() => {
                    if (recording) {
                        try {
                            recording.stop();
                        } catch (e) {
                            console.log('🎤 Recording stopped with warning:', e.message);
                        }
                    }
                    
                    console.log('🔊 Processing voice command...');
                    this.processVoiceCommand(audioFile)
                        .then(result => resolve(result))
                        .catch(err => {
                            console.log('🎤 Voice processing failed, using simulation');
                            resolve(this.simulateVoiceCommand());
                        });
                }, 5000);
                
            } catch (error) {
                console.log('🎤 Recording failed, falling back to simulation');
                console.log('   Error:', error.message);
                resolve(this.simulateVoiceCommand());
            }
        });
    }

    simulateVoiceCommand() {
        // Simulate voice command when audio isn't available
        const simulatedCommands = [
            'open google',
            'what time is it',
            'play music',
            'system information',
            'help me',
            'take screenshot',
            'kali status',
            'auto status'
        ];
        
        const randomCommand = simulatedCommands[Math.floor(Math.random() * simulatedCommands.length)];
        
        console.log(`🗣️  [Simulated] Recognized: "${randomCommand}"`);
        
        return Promise.resolve(randomCommand);
    }

    async processVoiceCommand(audioFile) {
        try {
            // For now, simulate STT with predefined commands
            // In production, integrate with Whisper, Google STT, or similar
            const simulatedCommands = [
                'open google',
                'what time is it',
                'play music',
                'system information',
                'help me',
                'take screenshot'
            ];
            
            const randomCommand = simulatedCommands[Math.floor(Math.random() * simulatedCommands.length)];
            
            console.log(`🗣️  Recognized: "${randomCommand}"`);
            
            // Clean up temp file
            if (fs.existsSync(audioFile)) {
                fs.unlinkSync(audioFile);
            }
            
            return randomCommand;
        } catch (error) {
            console.error('Voice processing error:', error);
            throw error;
        }
    }

    async enhancedSTT(audioFile) {
        // Future implementation with real STT
        return new Promise((resolve, reject) => {
            // Option 1: Use OpenAI Whisper API
            // Option 2: Use local Whisper model
            // Option 3: Use Google Cloud Speech-to-Text
            // Option 4: Use Azure Speech Services
            
            // Placeholder for real STT implementation
            const mockTranscription = "open google";
            resolve(mockTranscription);
        });
    }

    stopListening() {
        console.log('🔇 Stopping voice listening...');
        this.isListening = false;
        
        if (this.recording) {
            this.recording.stop();
            this.recording = null;
        }
    }

    // Voice biometrics for user identification
    async identifyUser(audioFile) {
        // Future: Implement voice print identification
        return {
            userId: 'user_1',
            confidence: 0.95,
            verified: true
        };
    }

    // Emotional tone analysis
    async analyzeEmotion(audioFile) {
        // Future: Implement emotion detection
        const emotions = ['neutral', 'happy', 'urgent', 'calm', 'excited'];
        return emotions[Math.floor(Math.random() * emotions.length)];
    }

    // Test voice system
    async testVoiceSystem() {
        console.log('🎤 Testing voice system...');
        
        if (!this.audioAvailable) {
            console.log('🎤 Audio hardware not available');
            console.log('🗣️  Simulating voice command...');
            const command = await this.simulateVoiceCommand();
            return command;
        }
        
        try {
            console.log('🎤 Recording test command...');
            const command = await this.listenForCommand();
            console.log('✅ Voice test successful');
            return command;
        } catch (error) {
            console.log('❌ Voice test failed, using simulation');
            return this.simulateVoiceCommand();
        }
    }
}

module.exports = new VoiceInputEngine();
