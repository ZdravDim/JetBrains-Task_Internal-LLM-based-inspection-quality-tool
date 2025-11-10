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

## Screenshots

<img width="3420" height="1792" alt="Screenshot 2025-11-10 at 21-03-47 Editor" src="https://github.com/user-attachments/assets/e9f3d8b0-2389-42d8-889d-67d5b5435374" />

<img width="3420" height="1792" alt="Screenshot 2025-11-10 at 21-03-54 Editor" src="https://github.com/user-attachments/assets/e310d282-212f-4adf-aa04-010501bd6bf9" />

<img width="3420" height="1792" alt="Screenshot 2025-11-10 at 21-03-59 Editor" src="https://github.com/user-attachments/assets/86f8689d-b19b-4239-a1d0-7dd04d35eb01" />

<img width="3420" height="1792" alt="Screenshot 2025-11-10 at 21-04-38 Editor" src="https://github.com/user-attachments/assets/894e43de-0d5d-4dbe-98c0-44d284bdaaf0" />
