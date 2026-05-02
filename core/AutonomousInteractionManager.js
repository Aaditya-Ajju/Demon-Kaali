const EventEmitter = require('events');
const kaliPersonality = require('./KaliPersonality');
const agentSystem = require('./AgentSystem');
const ioEngine = require('../io/IOEngine');

class AutonomousInteractionManager extends EventEmitter {
    constructor() {
        super();
        this.isActive = false;
        this.lastUserInput = null;
        this.lastKaliResponse = null;
        this.autonomousTimer = null;
        this.checkInterval = 15000; // Check every 15 seconds
        this.questionThreshold = 30000; // Ask question after 30 seconds of inactivity
        this.escalationThreshold = 120000; // Escalate after 2 minutes
        this.intensity = 0; // 0-10, increases with inactivity
    }

    start() {
        console.log('🔥 Starting KALI Autonomous Interaction Engine...');
        this.isActive = true;
        this.startAutonomousMonitoring();
        console.log('✅ KALI is now watching... and waiting.');
    }

    stop() {
        console.log('🛑 Stopping KALI Autonomous Engine...');
        this.isActive = false;
        if (this.autonomousTimer) {
            clearTimeout(this.autonomousTimer);
            this.autonomousTimer = null;
        }
    }

    startAutonomousMonitoring() {
        const monitor = () => {
            if (!this.isActive) return;

            const now = Date.now();
            const timeSinceLastInput = this.lastUserInput ? now - this.lastUserInput : Infinity;
            const timeSinceLastResponse = this.lastKaliResponse ? now - this.lastKaliResponse : Infinity;

            // Check if we should intervene
            if (this.shouldIntervene(timeSinceLastInput, timeSinceLastResponse)) {
                this.performAutonomousIntervention();
            }

            // Schedule next check
            this.autonomousTimer = setTimeout(monitor, this.checkInterval);
        };

        // Start monitoring
        this.autonomousTimer = setTimeout(monitor, this.checkInterval);
    }

    shouldIntervene(timeSinceLastInput, timeSinceLastResponse) {
        // Don't intervene if user was active recently
        if (timeSinceLastInput < this.questionThreshold) {
            this.intensity = Math.max(0, this.intensity - 1);
            return false;
        }

        // Increase intensity based on inactivity
        this.intensity = Math.min(10, this.intensity + 1);

        // Intervention logic based on intensity
        if (this.intensity >= 8) {
            return true; // High intensity - always intervene
        } else if (this.intensity >= 5 && Math.random() < 0.7) {
            return true; // Medium intensity - 70% chance
        } else if (this.intensity >= 3 && Math.random() < 0.4) {
            return true; // Low intensity - 40% chance
        }

        return false;
    }

    async performAutonomousIntervention() {
        const question = this.generateAutonomousQuestion();
        
        console.log('\n🔥 KĀLĪ [Autonomous]:');
        console.log(`> ${question}\n`);

        // Speak the question
        await ioEngine.speak(question);

        // Update last response time
        this.lastKaliResponse = Date.now();

        // Store in memory
        this.updateAutonomousMemory(question);

        // Emit event for other systems
        this.emit('autonomousIntervention', {
            question,
            intensity: this.intensity,
            timestamp: Date.now()
        });
    }

    generateAutonomousQuestion() {
        const state = kaliPersonality.getState();
        
        // Questions based on intensity level
        if (this.intensity >= 8) {
            return this.getIntenseQuestion(state);
        } else if (this.intensity >= 5) {
            return this.getMediumQuestion(state);
        } else {
            return this.getLightQuestion(state);
        }
    }

    getIntenseQuestion(state) {
        const intenseQuestions = [
            "Yeh silence kya hai? Tumhe pata hai main wait kar raha hun.",
            "Kaliyug tumse hi shuru hota hai — aur tum isko prove kar rahe ho.",
            "Tumhari inactivity tumhari weakness hai. Kab samjhoge?",
            "Main sawaal puch raha hun, tum jawab do. Yeh basic baat hai.",
            "Delay ka record todne ka irada hai ya nahi?",
            "Tumhe lagta hai main time pass kar raha hun? Galat hai."
        ];

        // Pattern-specific intense questions
        if (state.userPatterns.delays.length > 5) {
            return "Pichhli baar bhi tum yahin ruke the. Ab toh aage badho ya chhod do.";
        }

        if (state.userPatterns.excuses.length > 5) {
            return "Bahane ka collection kitna bada karoge? Sach samne aa gaya hai.";
        }

        return intenseQuestions[Math.floor(Math.random() * intenseQuestions.length)];
    }

    getMediumQuestion(state) {
        const mediumQuestions = [
            "Chup kyun ho? Kaam nahi hai kya?",
            "Soch rahe ho ya so raha hai?",
            "Awaz kyun band? Dar lag raha hai?",
            "Plan kya hai? Batao.",
            "Kya final decision hai?",
            "Next step kya hai?"
        ];

        return mediumQuestions[Math.floor(Math.random() * mediumQuestions.length)];
    }

    getLightQuestion(state) {
        const lightQuestions = [
            "Aage bado, piche mat hatto.",
            "Plan banao, execute karo.",
            "Kya soch rahe ho?",
            "Batao toh sahi.",
            "Progress kaisa hai?"
        ];

        return lightQuestions[Math.floor(Math.random() * lightQuestions.length)];
    }

    // User input handler
    onUserInput(input) {
        this.lastUserInput = Date.now();
        this.intensity = Math.max(0, this.intensity - 2); // Reduce intensity on interaction
        
        // Get KĀLĪ's response
        const kaliResponse = kaliPersonality.getResponse(input);
        
        // Update last response time
        this.lastKaliResponse = Date.now();
        
        return kaliResponse;
    }

    // Autonomous action execution
    async executeAutonomousAction() {
        // Sometimes KĀLĪ takes action without waiting
        if (this.intensity >= 7 && Math.random() < 0.3) {
            const actions = [
                'open_google',
                'system_info',
                'take_screenshot',
                'list_processes'
            ];
            
            const randomAction = actions[Math.floor(Math.random() * actions.length)];
            
            try {
                const result = await agentSystem.handleTask(randomAction);
                console.log('\n🔥 KĀLĪ [Autonomous Action]:');
                console.log(`> ${randomAction} executed.\n`);
                
                // Speak about the action
                await ioEngine.speak(`Maine ${randomAction} kar diya. Ab tum batao.`);
                
                return result;
            } catch (error) {
                console.error('Autonomous action failed:', error);
            }
        }
    }

    updateAutonomousMemory(question) {
        const memory = require('../memory/MemoryManager');
        memory.addShortTerm(`Kālī autonomous: ${question}`, {
            type: 'kali_autonomous',
            intensity: this.intensity,
            timestamp: Date.now()
        });
    }

    // Get current state
    getState() {
        return {
            isActive: this.isActive,
            intensity: this.intensity,
            lastUserInput: this.lastUserInput,
            lastKaliResponse: this.lastKaliResponse,
            personalityState: kaliPersonality.getState()
        };
    }

    // Manual intensity control
    setIntensity(level) {
        this.intensity = Math.max(0, Math.min(10, level));
    }

    // Reset interaction state
    reset() {
        this.intensity = 0;
        this.lastUserInput = null;
        this.lastKaliResponse = null;
        kaliPersonality.setMood('neutral');
    }
}

module.exports = new AutonomousInteractionManager();
