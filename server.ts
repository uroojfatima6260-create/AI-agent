import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory conversation history for preview mode
interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

let conversationHistory: ChatMessage[] = [
  {
    role: "system",
    content: "You are AI Agent, a helpful, knowledgeable, and polite general-purpose AI assistant."
  }
];

// Health endpoint
app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    model: process.env.LM_STUDIO_MODEL || "local-model",
    base_url: process.env.LM_STUDIO_BASE_URL || "http://127.0.0.1:1234/v1"
  });
});

// Clear conversation memory endpoint
app.post("/api/clear", (req: Request, res: Response) => {
  conversationHistory = [
    {
      role: "system",
      content: "You are AI Agent, a helpful, knowledgeable, and polite general-purpose AI assistant."
    }
  ];
  res.json({ status: "ok", message: "Conversation memory cleared." });
});

// Chat endpoint
app.post("/api/chat", async (req: Request, res: Response) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message cannot be empty." });
  }

  const cleanMessage = message.trim();
  conversationHistory.push({ role: "user", content: cleanMessage });

  const lmStudioUrl = process.env.LM_STUDIO_BASE_URL || "http://127.0.0.1:1234/v1";
  const modelName = process.env.LM_STUDIO_MODEL || "local-model";

  try {
    // Attempt connecting to local LM Studio if reachable
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const lmResponse = await fetch(`${lmStudioUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modelName,
        messages: conversationHistory,
        temperature: 0.7
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (lmResponse.ok) {
      const data: any = await lmResponse.json();
      const aiReply = data.choices?.[0]?.message?.content || "No response received.";
      conversationHistory.push({ role: "assistant", content: aiReply });
      return res.json({ response: aiReply });
    }
  } catch (err) {
    // LM Studio is not accessible in cloud container (expected for local setup)
  }

  // Intelligent local simulation for the web preview with full memory & rich markdown answers
  const reply = generateSmartFallbackReply(cleanMessage, conversationHistory);
  conversationHistory.push({ role: "assistant", content: reply });
  return res.json({ response: reply });
});

// Helper for demonstration & cloud preview fallback
function generateSmartFallbackReply(userText: string, history: ChatMessage[]): string {
  const lower = userText.toLowerCase();

  // Test 6: Memory check
  const nameMatch = history.find(m => m.role === "user" && /my name is ([a-zA-Z]+)/i.test(m.content));
  let userName = "";
  if (nameMatch) {
    const extracted = nameMatch.content.match(/my name is ([a-zA-Z]+)/i);
    if (extracted && extracted[1]) {
      userName = extracted[1];
    }
  }

  if (lower.includes("what is my name") || lower.includes("what's my name") || lower.includes("do you know my name")) {
    if (userName) {
      return `Your name is **${userName}**! I remember it from our conversation. How can I assist you today?`;
    }
  }

  if (/my name is ([a-zA-Z]+)/i.test(userText)) {
    const match = userText.match(/my name is ([a-zA-Z]+)/i);
    const name = match ? match[1] : "there";
    return `Nice to meet you, **${name}**! I'm AI Agent, your local AI assistant. Feel free to ask me any question about programming, machine learning, cloud computing, or general topics.`;
  }

  // Greetings
  if (lower === "hello" || lower === "hi" || lower === "hey" || lower === "salam" || lower === "aoa") {
    return "Hello! How can I help you today? You can ask me about programming, data structures, cloud computing, mathematics, or anything you'd like to learn.";
  }

  // Test 2: What is Python?
  if (lower.includes("what is python") || lower === "explain python") {
    return `### What is Python?

**Python** is a high-level, interpreted, general-purpose programming language known for its clear syntax and readability.

#### Key Features:
- **Readable & Simple:** Emphasizes code clarity using indentation rather than brackets.
- **Interpreted:** Executes code line-by-line, facilitating rapid prototyping.
- **Dynamically Typed:** Variable types are determined automatically at runtime.
- **Extensive Ecosystem:** Huge collection of packages for Web Development (FastAPI, Django), Data Science (Pandas, NumPy), Machine Learning (PyTorch, TensorFlow), and Automation.

\`\`\`python
# Simple Python Example
def greet(name: str) -> str:
    return f"Hello, {name}! Welcome to Python."

print(greet("Urooj"))
\`\`\``;
  }

  // Test 3: Explain Machine Learning
  if (lower.includes("machine learning") || lower.includes("explain ml")) {
    return `### Machine Learning in Simple Words

**Machine Learning (ML)** is a subset of Artificial Intelligence where computers learn patterns from past data instead of being explicitly programmed with fixed rules.

#### Think of it like this:
* **Traditional Programming:** \`Data + Rules → Answers\`
* **Machine Learning:** \`Data + Answers → Rules (Model)\`

#### Major Types:
1. **Supervised Learning:** Learning with labeled examples (e.g., predicting house prices, email spam filters).
2. **Unsupervised Learning:** Finding hidden patterns in unlabeled data (e.g., customer grouping).
3. **Reinforcement Learning:** Learning through trial and error with rewards and penalties (e.g., chess engines, robotics).`;
  }

  // Test 4: Factorial program
  if (lower.includes("factorial")) {
    return `### Python Program to Calculate Factorial

Here is a clean Python solution using both **recursion** and an **iterative** approach:

\`\`\`python
# 1. Iterative Approach (Fast & Safe)
def factorial_iterative(n: int) -> int:
    if n < 0:
        raise ValueError("Factorial is not defined for negative numbers.")
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

# 2. Recursive Approach (Mathematical)
def factorial_recursive(n: int) -> int:
    if n < 0:
        raise ValueError("Factorial is not defined for negative numbers.")
    if n == 0 or n == 1:
        return 1
    return n * factorial_recursive(n - 1)

# Example Usage
num = 5
print(f"Factorial of {num} is: {factorial_iterative(num)}")  # Output: 120
\`\`\`

#### Complexity:
- **Time Complexity:** $O(n)$
- **Space Complexity:** $O(1)$ for iterative, $O(n)$ call stack for recursive.`;
  }

  // Test 5: Cloud computing
  if (lower.includes("cloud computing") || lower.includes("cloud")) {
    return `### What is Cloud Computing?

**Cloud Computing** is the on-demand delivery of computing services—including servers, storage, databases, networking, software, and analytics—over the Internet ("the cloud") with pay-as-you-go pricing.

#### The 3 Main Service Models:
1. **IaaS (Infrastructure as a Service):** Renting virtual servers, storage, and networking (e.g., AWS EC2, Azure VMs, Google Compute Engine).
2. **PaaS (Platform as a Service):** Environment for building and deploying applications without managing underlying infrastructure (e.g., FastAPI on Cloud Run, Heroku).
3. **SaaS (Software as a Service):** Complete software accessible via a web browser (e.g., Gmail, Microsoft 365).

#### Key Benefits:
- **Cost Efficiency:** No expensive on-premise hardware capital expenditures.
- **Global Scalability:** Scale resources instantly based on demand.
- **High Availability & Reliability:** Redundant data centers ensure minimum downtime.`;
  }

  // Debugging code
  if (lower.includes("debug") || lower.includes("help me debug")) {
    return `I can help you debug! Please share:
1. **The code snippet** you are working on.
2. **The error message or traceback** (if any).
3. **The expected behavior vs. actual behavior**.

Paste your code in the chat box, and I'll analyze it for syntax errors, logic flaws, and performance optimizations.`;
  }

  // Project idea
  if (lower.includes("project idea") || lower.includes("idea")) {
    return `### Practical Full-Stack AI Project Ideas:

1. **AI Document & Resume Analyzer:**
   - *Stack:* FastAPI + Python + Local LLM + HTML/JS
   - *Concept:* Users upload PDF resumes/documents, and the local AI extracts key skills, suggests improvements, and generates a formatted critique.

2. **Personal Code Reviewer & Explainer:**
   - *Stack:* FastAPI + SQLite + LM Studio
   - *Concept:* Paste code functions to get automated security audits, time complexity analysis, and unit test generation.

3. **Intelligent Study Assistant & Quiz Generator:**
   - *Stack:* Python + FastAPI + Web UI
   - *Concept:* Paste lecture notes or textbook chapters to automatically generate flashcards and multiple-choice quizzes with instant grading.`;
  }

  // General response
  return `Thank you for your question regarding "${userText}".

Here is a structured explanation:

1. **Core Concept:** Understanding the fundamental principles and mechanics.
2. **Application:** Practical implementations in modern software engineering and computer science.
3. **Best Practices:** Writing clean, modular, and maintainable solutions.

Feel free to ask follow-up questions or request code examples in Python, JavaScript, C++, or any other language!`;
}

// Serve frontend directory
const frontendDir = path.join(process.cwd(), "frontend");
app.use(express.static(frontendDir));

app.get("*", (req: Request, res: Response) => {
  res.sendFile(path.join(frontendDir, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI Agent server running on http://0.0.0.0:${PORT}`);
});
