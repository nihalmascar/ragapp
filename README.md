# 🛡️ **CISO – RAG + LLM Chatbot**

A **CISO** project powered by **RAG (Retrieval-Augmented Generation)**, **Vector DB**, and **LLM** for intelligent query handling.
Follow these steps to set up and run the project.

---

## ⚡️ **Prerequisites**

* 🐍 **Python 3.10+**
* 🟢 **Node.js + npm**
* 🟣 **Ollama** (for running **LLaMA 3**)
* 💾 **SQLite3** (pre-installed on most systems)

---

## 🚀 **1. Install & Run Ollama**

Open a terminal and pull the **LLaMA 3** model:

```bash
ollama pull llama3
```

---

## 💻 **2. Frontend Setup**

1️⃣ Navigate to the **frontend** folder
2️⃣ Install dependencies:

```bash
npm install
```

3️⃣ Start the frontend:

```bash
npm start
```

> 🌐 The app will be available at **[http://localhost:3000](http://localhost:3000)**

---

## 🖥️ **3. Backend Setup**

1️⃣ Navigate to the **backend** folder
2️⃣ Create a virtual environment:

```bash
python -m venv venv
```

3️⃣ Activate the environment:

* **Linux/MacOS**:

```bash
source venv/bin/activate
```

* **Windows (PowerShell)**:

```bash
venv\Scripts\activate
```

4️⃣ Install required packages:

```bash
pip install -r requirements.txt
```

---

## 🗂️ **4. Database Setup**

Inside the `venv` environment, open SQLite:

```bash
sqlite3 main.db
```

Check if all tables are created:

```sql
.tables
```

---

## 🔥 **5. Run Backend Server**

Start the FastAPI backend:

```bash
uvicorn app:app --reload --port 8000
```

> ✅ Backend will run at **[http://localhost:8000](http://localhost:8000)**

---

## 🎯 **Project Structure**

```
CISO/
├─ frontend/     # React-based frontend
├─ backend/      # FastAPI backend
├─ main.db       # SQLite database
└─ README.md
```

---

## 🛠️ **Tech Stack**

| Component    | Technology         |
| ------------ | ------------------ |
| 💡 Language  | Python, JavaScript |
| ⚡ Backend    | FastAPI + Uvicorn  |
| 🎨 Frontend  | React + Node.js    |
| 🧠 Model     | LLaMA 3 via Ollama |
| 🔎 Vector DB | Chroma DB          |
| 🗄️ Database | SQLite             |

---

## 🏁 Quick Start Summary

```bash
# Frontend
cd frontend && npm install && npm start

# Backend
cd backend && python -m venv venv
source venv/bin/activate      # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

---

✨ **Now you’re ready to chat with your data using RAG + LLaMA 3!**

---