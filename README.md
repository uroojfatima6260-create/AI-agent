# AI Agent

A complete, professional, full-stack AI Agent web application built with **Python**, **FastAPI**, **HTML**, **CSS**, **JavaScript**, and **LM Studio**.

---

## 👤 Project Information

- **Project Title:** AI Agent
- **Author:** Urooj Fatima
- **Internship:** Learn Depth
- **Workshop Task Assigned By:** Skill Nebula Pvt Ltd

---

## 📖 Project Overview

**AI Agent** is a general-purpose local AI assistant capable of answering questions across software engineering, programming, science, data structures, algorithms, cloud computing, and general topics.

The application uses an **OpenAI-compatible local server** powered by **LM Studio** and runs completely offline on your personal computer without requiring cloud API subscriptions or external cloud processing.

```
                    ┌────────────────────────────────┐
                    │            User                │
                    └───────────────┬────────────────┘
                                    │
                                    ▼
                    ┌────────────────────────────────┐
                    │    Professional Web Interface  │
                    │      (HTML, CSS, JavaScript)   │
                    └───────────────┬────────────────┘
                                    │ fetch()
                                    ▼
                    ┌────────────────────────────────┐
                    │     Python FastAPI Backend     │
                    │   (/api/chat, /api/health)     │
                    └───────────────┬────────────────┘
                                    │
                                    ▼
                    ┌────────────────────────────────┐
                    │        Python AI Agent         │
                    │  (Session Memory, Validation)  │
                    └───────────────┬────────────────┘
                                    │ OpenAI Python Client
                                    ▼
                    ┌────────────────────────────────┐
                    │     LM Studio Local Server     │
                    │    (http://127.0.0.1:1234/v1)  │
                    └───────────────┬────────────────┘
                                    │
                                    ▼
                    ┌────────────────────────────────┐
                    │       Local Large Language     │
                    │         Model (LLM)            │
                    └────────────────────────────────┘
```

---

## 🛠️ Technologies Used

- **Backend:** Python, FastAPI, Uvicorn, OpenAI Python SDK, Python-dotenv
- **Frontend:** Modern Semantic HTML5, CSS3 (Modern Dark Theme), Vanilla JavaScript (ES6+)
- **Local Model Engine:** LM Studio (OpenAI-compatible local inference server)
- **Development Environment:** Visual Studio Code (VS Code)

---

## 📁 Project Structure

```
AI-Agent/
│
├── backend/
│   ├── main.py              # FastAPI server, static file router & endpoints
│   ├── agent.py             # AIAgent class with memory & LM Studio integration
│   ├── config.py            # Environment configuration & system prompts
│   └── requirements.txt     # Python backend dependencies
│
├── frontend/
│   ├── index.html           # Professional modern chat layout & homepage
│   ├── style.css            # Dark mode AI assistant theme styles
│   └── script.js            # API caller, markdown parser, UI controller
│
├── .env.example             # Template for local environment variables
├── README.md                # Project documentation
└── run_windows.bat          # Automated Windows 1-click launcher
```

---

## ⚙️ Prerequisites

1. **Python 3.10+**: Download from [python.org](https://www.python.org/downloads/) *(make sure to check "Add Python to PATH")*.
2. **LM Studio**: Download and install from [lmstudio.ai](https://lmstudio.ai/).
3. **Visual Studio Code** *(optional, recommended)*: Download from [code.visualstudio.com](https://code.visualstudio.com/).

---

## 🚀 Step-by-Step Installation & Setup Guide (Windows)

### Step 1: Install Python
Ensure Python 3.10 or higher is installed on your system. Verify by opening Command Prompt and typing:
```cmd
python --version
```

### Step 2: Install LM Studio
Download and run the LM Studio installer for Windows.

### Step 3: Open LM Studio
Launch LM Studio from your Start menu or desktop shortcut.

### Step 4: Download a Suitable Local Model
In LM Studio's search bar (magnifying glass icon on the left):
- **For 8GB RAM / Integrated GPU:** Download a lightweight model such as `Gemma-2-2B-Instruct-GGUF` or `Llama-3.2-3B-Instruct-GGUF` (Q4_K_M quantization).
- **For 16GB+ RAM / Dedicated GPU (RTX 3060+):** Download `Gemma-2-9B-Instruct-GGUF` or `Qwen2.5-7B-Instruct-GGUF`.

### Step 5: Load the Model
Click the **Chat** tab in LM Studio, select the downloaded model from the top dropdown, and wait for it to load into RAM/VRAM.

### Step 6: Start the LM Studio Local Server
1. Click the **Developer / Local Server** tab (icon with `<->` on the left sidebar).
2. Ensure the port is set to `1234` (default endpoint: `http://127.0.0.1:1234/v1`).
3. Click **Start Server**.
4. Confirm the server status is **RUNNING**.

### Step 7: Open the Project in VS Code
Open VS Code, select **File > Open Folder**, and choose the `AI-Agent` project root directory.

### Step 8: Create and Activate Virtual Environment
Open the integrated terminal in VS Code (`Ctrl + ~`) and run:
```cmd
python -m venv venv
```

Activate the environment:
- **Command Prompt (CMD):**
  ```cmd
  venv\Scripts\activate
  ```
- **PowerShell:**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```

### Step 9: Install Dependencies
Run:
```cmd
pip install -r backend/requirements.txt
```

### Step 10: Configure Environment Variables
Copy `.env.example` to `.env`:
```cmd
copy .env.example .env
```
Inside `.env`, verify:
```env
LM_STUDIO_BASE_URL=http://127.0.0.1:1234/v1
LM_STUDIO_MODEL=local-model
```
*(LM Studio accepts `"local-model"` or any loaded model identifier).*

### Step 11: Start the Server
Start the FastAPI application using Uvicorn:
```cmd
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```
*(Or simply double-click `run_windows.bat` on Windows!)*

### Step 12: Open the Website
Open your browser and navigate to:
```
http://127.0.0.1:8000
```
The full AI Agent website will load with complete chat and session features.

---

## 🧪 Verification & Testing Questions

Test your local AI Agent with the following sample queries:

| Test # | Prompt | Expected Outcome |
|---|---|---|
| **Test 1** | `Hello` | Friendly, polite greeting from the AI assistant. |
| **Test 2** | `What is Python?` | Clear, well-structured explanation of Python's features and use cases. |
| **Test 3** | `Explain machine learning in simple words.` | Intuitive breakdown using real-world analogies. |
| **Test 4** | `Write a Python program to calculate factorial.` | Formatted markdown code block with syntax and explanation. |
| **Test 5** | `Explain cloud computing.` | Detailed explanation covering IaaS, PaaS, SaaS, and cloud benefits. |
| **Test 6 (Memory)** | Step 1: `My name is Urooj.`<br>Step 2: `What is my name?` | The AI recalls `Urooj` from the session conversation history. |

---

## ⚡ Troubleshooting

| Issue | Cause | Solution |
|---|---|---|
| `⚠️ Unable to connect to the local AI model` | LM Studio local server is stopped. | Open LM Studio > Developer tab > Click **Start Server** (`http://127.0.0.1:1234/v1`). |
| `⚠️ Request timed out` | Model is too heavy for computer hardware. | In LM Studio, download and load a smaller model (e.g., 2B or 3B parameters with Q4_K_M quantization). |
| `Address already in use` | Port 8000 or 1234 is occupied. | Close other running instances or change port in `.env` and LM Studio. |
| `pip: command not found` | Python is not added to Windows PATH. | Re-run Python installer and check the box **Add Python to PATH**. |

---

## 📜 License & Acknowledgements

Developed by **Urooj Fatima** for the **Learn Depth** Internship program, assigned as a Workshop Task by **Skill Nebula Pvt Ltd**.
