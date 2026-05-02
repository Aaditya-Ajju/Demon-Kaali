# DEMON KALI - AI SUPER-ASSISTANT

## ARCHITECTURE
Demon Kali is built as a modular OS-level assistant.

- **Core**: Orchestrates agents, modules, and memory.
- **Agent System**: Planner (strategic) and Executor (tactical).
- **Module System**: Kali-Linux style modularity. Every capability is a standalone module.
- **Memory**: SQLite + Semantic Vector search for long-term recall (RAG ready).
- **I/O Engine**: Multi-modal (FS Watcher, Clipboard, Voice, Terminal).

## FOLDER STRUCTURE
- `/core`: Engine logic, providers (Ollama), and orchestration.
- `/agents`: Diverse AI agents (Planner, Executor, etc).
- `/modules`: Dynamic features. Add a folder here to add capabilities.
  - `/system`: OS control.
  - `/media`: YouTube, Music, Playback.
  - `/communication`: WhatsApp, Email, Messaging.
  - `/knowledge`: RAG, Google Search, Document Ingestion.
  - `/osint`: Recon, Web Search, IP Tools.
  - `/dev`: Project scaffolding, Git.
  - `/security`: Encryption, Password Gen.
  - `/automation`: Cron, Workflows.
- `/memory`: Database and vector storage logic.
- `/io`: Input/Output handlers.
- `/data`: Persistent storage.

## EXTENDING TO 500+ FEATURES
The system is designed for exponential growth:
1. **Auto-Expansion**: Say `add feature for network scanning` and the AI will write the module code, save it, and register it.
2. **Module Chaining**: Agents can chain commands across different modules (e.g., scan IP -> get info -> write report).
3. **External Tools**: You can wrap any CLI tool (like Nmap, Gobuster, etc.) into a module by adding it to the `system` or a new module.

## SETUP
1. Ensure **Ollama** is running.
2. Pull the model: `ollama pull deepseek-coder:6.7b`.
3. Run `npm install`.
4. Run `start.bat` or `node index.js`.

## COMMANDS
- `help`: List all registered features.
- `add feature [description]`: Dynamically create new system capabilities.
- `[natural language]`: Process task via AI agents.
