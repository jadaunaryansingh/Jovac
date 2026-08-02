# NeuralFlow AI — Groq LPU Hyper-Speed Studio ⚡

NeuralFlow AI is a premium, high-performance artificial intelligence workbench engineered to leverage **Groq's LPU (Language Processing Unit)** technology for ultra-fast completions. This project features a 60FPS interactive background, real-time metrics visualizers, a sandboxed live code generation workspace, and an automated prompt engineering editor.

---

## 🌟 Key Capabilities

### 💬 Hyper Chat Interface
*   **Sub-Millisecond SSE Streaming**: Experience near-instant text streaming powered by Groq's high-speed engines.
*   **Inference Diagnostics**: Real-time monitoring of performance metrics including **Tokens Per Second (t/s)**, **Time To First Token (TTFT)**, **Token Count**, and **Total Duration**.
*   **Text-to-Speech (TTS)**: Built-in voice reader utilizing the browser's native `SpeechSynthesis` API with CSS-animated audio waves that react while active.
*   **Step-by-Step Reasoning Chains**: Collapsible deep-thought sections engineered specifically for reasoning models like **DeepSeek-R1**, revealing the model's inner thoughts before outputting solutions.

### 💻 Lightning Code Studio
*   **Direct-to-UI Sandboxing**: Input a prompt describing a component, widget, or page, and receive a fully functional, isolated web page.
*   **Interactive Split Workspace**: Work with code side-by-side using the Code view (powered by `Highlight.js`) and the direct live iframe Preview workspace.
*   **Automatic Scaffold**: Returns fully functional HTML with embedded CSS styling and JavaScript logic ready to run in the sandbox.

### 🪄 Prompt Architect
*   **Agentic Optimization**: An dedicated assistant that refines basic statements into structured, professional, and context-driven system prompt templates containing clear Goals, Directives, Context, Constraints, and Output Formats.

### ⚙️ Inference Control Deck
*   **Dynamic Model Switching**: Swap between 5 bleeding-edge open weights architectures on the fly.
*   **Hyperparameters**: Tailor inference metrics using adjustable temperature sliders, token ceilings, and custom system instructions.
*   **Flexible Access**: Run with the pre-configured engine or insert your personal Groq API key securely stored in your browser's local storage.

---

## 🏗️ Technical Architecture & Pipeline

NeuralFlow features a **Dual-Mode Streaming Pipeline**. When launching, the frontend attempts to route streams through the FastAPI backend to calculate execution telemetry. If the backend is offline, the client seamlessly falls back to direct client-side Server-Sent Events (SSE) streaming.

```mermaid
graph TD
    User([User Prompt / Action]) --> Frontend[React 19 Dashboard]
    Frontend --> Choice{Is FastAPI Backend Running?}
    
    %% FastAPI Route
    Choice -- Yes --> FastAPI[FastAPI Server :8000]
    FastAPI --> GroqAPI1[Groq API completions]
    GroqAPI1 -- SSE Stream (tokens + backend telemetry) --> FastAPI
    FastAPI -- Stream response with live stats --> Frontend
    
    %% Direct Fallback Route
    Choice -- No / Fallback --> GroqAPI2[Direct Groq Cloud API]
    GroqAPI2 -- Standard SSE Stream --> Frontend
    Frontend -- Client-side telemetry calculation --> UI[Render UI / Output / Audio Visuals]
```

---

## 🛠️ Technology Stack

| Layer | Technology / Library | Description |
| :--- | :--- | :--- |
| **Frontend Core** | [React 19](https://react.dev/) & [Vite](https://vite.dev/) | Ultra-fast Hot Module Replacement (HMR) development environment |
| **Frontend Styling** | Vanilla CSS + Glassmorphism | Bespoke design system utilizing custom HSL color tokens & animations |
| **Parsing & Highlight** | [Marked](https://marked.js.org/) & [Highlight.js](https://highlightjs.org/) | Markdown compilation with rich block syntax highlighting |
| **Icons & Effects** | [Lucide React](https://lucide.dev/) & [Canvas Confetti](https://github.com/catdad/canvas-confetti) | Clean design iconography and triggerable particle animations |
| **Backend Core** | [FastAPI](https://fastapi.tiangolo.com/) (Python 3.8+) | Asynchronous Python web API server |
| **Backend Driver** | [Groq SDK](https://github.com/groq/groq-python) & [HTTPX](https://www.python-httpx.org/) | Direct asynchronous SSE client stream consumption |

---

## ⚡ Model Zoo & Reference

NeuralFlow supports the following high-speed and reasoning architectures hosted on Groq LPUs:

| Model Name | Groq ID Reference | Badge | Speed (Est.) | Context Window | Best Suited For |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Llama 3.3 70B Versatile** | `llama-3.3-70b-versatile` | `⚡ Ultra-Fast 70B` | ~400 t/s | 128,000 | General reasoning, complex code, tool use |
| **DeepSeek R1 Distill 70B** | `deepseek-r1-distill-llama-70b` | `🧠 Deep Thought` | ~320 t/s | 128,000 | Step-by-step math, logic, complex algorithm debugging |
| **Mixtral 8x7B MoE** | `mixtral-8x7b-32768` | `🚀 MoE Speed` | ~550 t/s | 32,768 | High efficiency multi-lingual tasks |
| **Llama 3.1 8B Instant** | `llama-3.1-8b-instant` | `🔥 Hyper-Speed` | ~800 t/s | 131,072 | Instant summaries, high-speed casual conversations |
| **Gemma 2 9B IT** | `gemma2-9b-it` | `💎 Google LPU` | ~600 t/s | 8,192 | Lightweight instructional prompts, fast answers |

---

## 🚀 Getting Started

To run the NeuralFlow Groq Studio locally, follow these setup procedures for the backend service and the frontend web app.

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18 or higher)
*   [Python](https://www.python.org/) (v3.8 or higher)

---

### 2. Backend Installation & Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   *   **Windows (PowerShell)**:
       ```powershell
       python -m venv venv
       .\venv\Scripts\Activate.ps1
       ```
   *   **macOS / Linux**:
       ```bash
       python3 -m venv venv
       source venv/bin/activate
       ```

3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the `backend` folder (or edit the existing one):
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   PORT=8000
   HOST=0.0.0.0
   ```

5. Spin up the FastAPI server:
   ```bash
   python main.py
   ```
   The backend will start running at `http://localhost:8000`. You can inspect the interactive OpenAPI documentation at `http://localhost:8000/docs`.

---

### 3. Frontend Installation & Setup

1. Open a new terminal window in the root directory.
2. Install npm dependencies:
   ```bash
   npm install
   ```

3. Run the Vite development application server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to the address shown in the terminal (typically `http://localhost:5173`).

---

## 📂 Project Structure

```
├── backend/
│   ├── services/
│   │   └── groq_service.py     # Groq API streaming logic & model settings
│   ├── .env                    # Backend configurations (API keys)
│   ├── main.py                 # FastAPI application and endpoint routes
│   └── requirements.txt        # Python backend dependencies
├── src/
│   ├── assets/                 # Static graphical assets
│   ├── components/
│   │   ├── AudioVisualizer.jsx # TTS speaker with animated frequency waves
│   │   ├── ChatInterface.jsx   # Hyper-speed streaming chat dashboard
│   │   ├── CodeLab.jsx         # Live coding preview environment
│   │   ├── ParticleCanvas.jsx  # Interactive background canvas
│   │   ├── PromptArchitect.jsx # Automated prompt tuner
│   │   ├── SettingsModal.jsx   # System config and key registry
│   │   └── ThinkingBlock.jsx   # Deep reasoning chain block details
│   ├── services/
│   │   └── groqApi.js          # Client-side streaming fallback service
│   ├── App.css                 # Dashboard layouts and typography
│   ├── App.jsx                 # Base layout tab controller
│   ├── index.css               # Core styling tokens, utility definitions
│   └── main.jsx                # Application root mounting element
├── index.html                  # Shell page container
├── package.json                # Project node requirements & scripts
└── vite.config.js              # Vite bundling configs
```

---

## 📄 License
This project is licensed under the MIT License - see your local project policies for details.

