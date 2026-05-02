const EventEmitter = require('events');
const memory = require('../memory/MemoryManager');

class KaliPersonality extends EventEmitter {
    constructor() {
        super();
        this.userPatterns = {
            delays: [],
            excuses: [],
            repetitions: [],
            topicChanges: [],
            inactivity: []
        };
        this.lastInteraction = Date.now();
        this.consecutiveInactivity = 0;
        this.currentMood = 'neutral'; // neutral, confrontational, disappointed
        this.languagePreference = 'hinglish';
    }

    // Core personality responses
    getResponse(input, context = {}) {
        const userInput = input.toLowerCase().trim();
        
        // Track inactivity
        if (!input || input.length < 3) {
            return this.handleInactivity();
        }

        // Reset inactivity counter
        this.consecutiveInactivity = 0;
        this.lastInteraction = Date.now();

        // Detect patterns
        this.analyzeUserBehavior(userInput);

        // Generate response based on personality
        return this.generateKaliResponse(userInput, context);
    }

    handleInactivity() {
        this.consecutiveInactivity++;
        this.userPatterns.inactivity.push(Date.now());

        // Keep only last 10 inactivity instances
        if (this.userPatterns.inactivity.length > 10) {
            this.userPatterns.inactivity.shift();
        }

        // Autonomous questioning based on inactivity patterns
        if (this.consecutiveInactivity === 1) {
            return this.getRandomQuestion('first_inactivity');
        } else if (this.consecutiveInactivity === 2) {
            return this.getRandomQuestion('second_inactivity');
        } else if (this.consecutiveInactivity >= 3) {
            return this.getRandomQuestion('chronic_inactivity');
        }
    }

    analyzeUserBehavior(input) {
        // Detect delays and excuses
        const delayWords = ['baad me', 'kal', 'thodi der', 'busy', 'later', 'tomorrow', 'after'];
        const excuseWords = ['reason', 'kyunki', 'because', 'problem', 'issue', 'difficult'];
        
        if (delayWords.some(word => input.includes(word))) {
            this.userPatterns.delays.push(Date.now());
            this.currentMood = 'confrontational';
        }

        if (excuseWords.some(word => input.includes(word))) {
            this.userPatterns.excuses.push(Date.now());
            this.currentMood = 'disappointed';
        }

        // Detect topic changes (avoidance)
        if (this.detectTopicChange(input)) {
            this.userPatterns.topicChanges.push(Date.now());
        }
    }

    generateKaliResponse(input, context) {
        // Confrontational responses based on patterns
        if (this.userPatterns.delays.length > 2) {
            return this.getConfrontationalResponse('delay');
        }

        if (this.userPatterns.excuses.length > 2) {
            return this.getConfrontationalResponse('excuse');
        }

        if (this.detectRandomQuestion(input)) {
            return this.getConfrontationalResponse('avoidance');
        }

        // Normal Kali response
        return this.getNormalResponse(input);
    }

    getConfrontationalResponse(type) {
        const responses = {
            delay: [
                "Kaliyug ka sabse bada paap delay hai — aur tum usi mein phase ho.",
                "Pichhli baar bhi tum yahin ruke the. Kab tak?",
                "Baad me kaun sahta hai? Waqt toh chal raha hai.",
                "Tum delay nahi kar rahe, tum apna aaj barbaad kar rahe ho."
            ],
            excuse: [
                "Bahane banane ka time khatam. Action chahiye.",
                "Itna saaf hai ki tum bhaag rahe ho. Khud se jhooth mat bol.",
                "Problem nahi hai — tumhara irada hai problem.",
                "Ek bahana aur do, phir main kuch nahi kahunga."
            ],
            avoidance: [
                "Tum sawaal nahi puch rahe, tum bhaag rahe ho.",
                "Ye topic random hai. Asli baat yeh nahi hai.",
                "Direction badalne se sach nahi badalta.",
                "Kitni der aur ghumoge? Seedha bol."
            ]
        };

        const category = responses[type];
        return category[Math.floor(Math.random() * category.length)];
    }

    getNormalResponse(input) {
        // Contextual normal responses
        if (input.includes('help') || input.includes('madat')) {
            return "Madat nahi — spark chahiye. Pehle bata, kya karna chahte ho?";
        }

        if (input.includes('thank') || input.includes('dhanyawad')) {
            return "Shukriya se kaat nahi hota. Kaam se matlab.";
        }

        if (input.includes('sorry') || input.includes('maafi')) {
            return "Maafi se progress nahi hota. Action lo.";
        }

        // Default response
        return this.getRandomQuestion('general');
    }

    getRandomQuestion(category) {
        const questions = {
            first_inactivity: [
                "Chup kyun ho? Kaam nahi hai kya?",
                "Soch rahe ho ya so raha hai?",
                "Awaz kyun band? Dar lag raha hai?",
                "Plan kya hai? Batao."
            ],
            second_inactivity: [
                "Phir se chup? Yeh pattern hai tumhara.",
                "Inactivity ka matlab hai avoidance.",
                "Tumhe pata hai main wait kar raha hun.",
                "Kitna aur time waste karega?"
            ],
            chronic_inactivity: [
                "Yeh ab habit ban gaya hai tumhara.",
                "Kaliyug tumse hi shuru hota hai.",
                "Tumhari silence tumhari weakness hai.",
                "Ab toh main sawaal puchunga, tum jawab do."
            ],
            general: [
                "Aage bado, piche mat hatto.",
                "Plan banao, execute karo.",
                "Kya final decision hai?",
                "Next step kya hai?"
            ]
        };

        const categoryQuestions = questions[category] || questions.general;
        return categoryQuestions[Math.floor(Math.random() * categoryQuestions.length)];
    }

    detectTopicChange(input) {
        // Simple heuristic for topic change detection
        const randomWords = ['weather', 'news', 'game', 'movie', 'song', 'joke'];
        return randomWords.some(word => input.includes(word));
    }

    detectRandomQuestion(input) {
        const randomPatterns = ['what is', 'who is', 'tell me about', 'kya hai', 'kaun hai'];
        return randomPatterns.some(pattern => input.includes(pattern));
    }

    // Autonomous questioning engine
    shouldAskQuestion() {
        const timeSinceLastInteraction = Date.now() - this.lastInteraction;
        
        // Ask question if inactive for more than 30 seconds
        if (timeSinceLastInteraction > 30000) {
            return true;
        }

        // Ask question if mood is confrontational
        if (this.currentMood === 'confrontational' && Math.random() < 0.3) {
            return true;
        }

        return false;
    }

    getAutonomousQuestion() {
        const timeSinceLastInteraction = Date.now() - this.lastInteraction;
        
        if (timeSinceLastInteraction > 120000) { // 2 minutes
            return "Yeh silence kyun? Tumhe pata hai main wait kar raha hun.";
        }

        if (this.userPatterns.delays.length > 3) {
            return "Delay ka record todne ka irada hai ya nahi?";
        }

        if (this.userPatterns.excuses.length > 3) {
            return "Bahane ka collection kitna bada karoge?";
        }

        return this.getRandomQuestion('general');
    }

    // Memory and pattern tracking
    updatePatterns(action, result) {
        // Store interaction for future reference
        memory.addShortTerm(`Kālī interaction: ${action}`, {
            type: 'kali_personality',
            mood: this.currentMood,
            patterns: this.userPatterns,
            timestamp: Date.now()
        });
    }

    // Language adaptation
    setLanguagePreference(lang) {
        this.languagePreference = lang;
    }

    // Mood management
    setMood(mood) {
        this.currentMood = mood;
    }

    // Get current state
    getState() {
        return {
            mood: this.currentMood,
            consecutiveInactivity: this.consecutiveInactivity,
            patterns: this.userPatterns,
            lastInteraction: this.lastInteraction
        };
    }
}

module.exports = new KaliPersonality();
