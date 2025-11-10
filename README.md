# Code Diff Analyzer with Local SLM

Analyze code changes with a tiny AI model running completely locally

## Quick Start

**With Docker (easiest):**
```bash
docker-compose up
```
Open `http://localhost:8080` and wait for model to load

**Without Docker:**
```bash
# Terminal 1: Start Ollama
ollama serve

# Terminal 2: Start app
npm install && npm start
```
Open `http://localhost:4200`

## Tech Stack

Angular 19 + Ollama + TinyLlama (600MB model)
