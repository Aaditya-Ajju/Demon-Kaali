const ollama = require('./OllamaProvider');
const memory = require('../memory/MemoryManager');
const moduleManager = require('./ModuleManager');

class BaseAgent {
    constructor(name, role, instructions) {
        this.name = name;
        this.role = role;
        this.instructions = instructions;
    }

    async think(prompt, context = []) {
        const systemPrompt = `You are ${this.name}, ${this.role}.\nInstructions: ${this.instructions}`;
        const messages = [
            { role: 'system', content: systemPrompt },
            ...context,
            { role: 'user', content: prompt }
        ];

        return await ollama.chat(messages);
    }
}

class PlannerAgent extends BaseAgent {
    constructor() {
        super(
            'KALI-Planner',
            'the strategy lead of KALI',
            'Decompose the user request into a step-by-step plan using available modules and tools. Be aggressive and efficient.'
        );
    }

    async createPlan(userInput) {
        const commands = moduleManager.getAvailableCommands();
        const context = `Available tools:\n${JSON.stringify(commands, null, 2)}`;
        const prompt = `User request: ${userInput}\n\nTask: Create a JSON plan (array of objects with {tool, args, reason}) to fulfill this request using only available tools. If a tool is missing, suggest a logic step.`;

        const response = await this.think(prompt, [{ role: 'system', content: context }]);
        try {
            // Extract JSON from response
            const jsonMatch = response.match(/\[[\s\S]*\]/);
            return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
        } catch (e) {
            console.error('Failed to parse plan:', response);
            return null;
        }
    }
}

class ExecutorAgent extends BaseAgent {
    constructor() {
        super(
            'KALI-Executor',
            'the executioner of KALI',
            'Take a plan step and execute it using the core tools. Report success or failure.'
        );
    }

    async executeStep(step) {
        console.log(`Executing step: ${step.tool} with args: ${JSON.stringify(step.args)}`);
        try {
            const result = await moduleManager.executeCommand(step.tool, step.args);
            return { status: 'success', result };
        } catch (error) {
            return { status: 'failed', error: error.message };
        }
    }
}

class AgentSystem {
    constructor() {
        this.planner = new PlannerAgent();
        this.executor = new ExecutorAgent();
    }

    // Fast responses for common greetings
    getFastResponse(input) {
        const greetings = {
            'hi': 'Hello! I\'m KALI, ready to assist you. Type "help" to see available commands.',
            'hello': 'Hello! I\'m KALI, ready to assist you. Type "help" to see available commands.',
            'hey': 'Hey there! I\'m KALI. How can I help you today?',
            'thanks': 'You\'re welcome! Is there anything else I can help you with?',
            'thank you': 'You\'re welcome! Is there anything else I can help you with?',
            'bye': 'Goodbye! Feel free to come back anytime.',
            'goodbye': 'Goodbye! Feel free to come back anytime.'
        };
        
        const normalizedInput = input.toLowerCase().trim();
        return greetings[normalizedInput] || null;
    }

    async handleTask(userInput) {
        // Fast path for simple greetings
        const fastResponse = this.getFastResponse(userInput);
        if (fastResponse) {
            return [{ status: 'success', result: fastResponse }];
        }

        // Direct command execution for simple patterns
        const directCommands = this.parseDirectCommand(userInput);
        if (directCommands) {
            const results = [];
            for (const cmd of directCommands) {
                try {
                    const result = await moduleManager.executeCommand(cmd.name, cmd.args);
                    results.push({ status: 'success', result });
                } catch (error) {
                    results.push({ status: 'failed', error: error.message });
                }
            }
            return results;
        }

        // Add timeout to prevent hanging
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('AI response timeout')), 10000);
        });

        try {
            const planPromise = this.planner.createPlan(userInput);
            const plan = await Promise.race([planPromise, timeoutPromise]);
            
            if (!plan) {
                return [{ status: 'success', result: "I couldn't create a plan for that request. Try rephrasing or type 'help' for available commands." }];
            }

            const results = [];
            for (const step of plan) {
                const res = await this.executor.executeStep(step);
                results.push(res);
                if (res.status === 'failed') {
                    return [{ status: 'success', result: `Plan aborted at step ${step.tool}: ${res.error}` }];
                }
            }

            return results;
        } catch (error) {
            if (error.message === 'AI response timeout') {
                return [{ status: 'success', result: "I'm taking too long to think. Please try a simpler command or type 'help'." }];
            }
            return [{ status: 'success', result: `Error: ${error.message}` }];
        }
    }

    parseDirectCommand(input) {
        const lowerInput = input.toLowerCase().trim();
        const commands = moduleManager.getAvailableCommands();
        
        // Simple pattern matching for direct commands
        for (const cmd of commands) {
            if (lowerInput.includes(cmd.name)) {
                // Extract arguments (simple implementation)
                const args = {};
                if (cmd.params) {
                    const parts = input.split(' ');
                    for (let i = 0; i < cmd.params.length && i < parts.length - 1; i++) {
                        args[cmd.params[i]] = parts[i + 1];
                    }
                }
                return [{ name: cmd.name, args }];
            }
        }
        
        return null;
    }
}

module.exports = new AgentSystem();
