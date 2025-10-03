import os, sqlite3, json, subprocess
from fastapi import FastAPI, UploadFile, Form, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from datetime import datetime
from passlib.context import CryptContext

# --- Chroma / Embeddings ---
import chromadb
from chromadb.utils import embedding_functions
from PyPDF2 import PdfReader

# To serve uploaded files
from fastapi.staticfiles import StaticFiles # NEW

# ----------------------------
# CONFIG
# ----------------------------
DB_FILE = "main.db"
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

CHROMA_PATH = "./chroma_store"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Setup embedding + Chroma
sentence_transformer_ef = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name=EMBEDDING_MODEL
)
chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)
collection = chroma_client.get_or_create_collection(
    name="documents", embedding_function=sentence_transformer_ef
)

# --- FastAPI setup ---
#def migrate_database():
#    conn = sqlite3.connect(DB_FILE)
#    cur = conn.cursor()
#    
#    try:
#        # Check if columns exist, if not add them
#        cur.execute("ALTER TABLE documents ADD COLUMN start_date DATE")
#        cur.execute("ALTER TABLE documents ADD COLUMN end_date DATE")
#        print("Added start_date and end_date columns")
#    except sqlite3.OperationalError:
#        print("Columns already exist or migration not needed")
#    
#    conn.commit()
#    conn.close()
#
## Call this once before starting the app
#migrate_database()

app = FastAPI(title="RAG + Ollama API (Team Integrated)")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads") # What does this mean?


# --- DB connection helper ---
def get_db():
    conn = sqlite3.connect(DB_FILE, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

# ----------------------------
# AUTO DB SETUP
# ----------------------------
def init_db():
    conn = sqlite3.connect(DB_FILE)
    cur = conn.cursor()

    # --- Create tables if not exist ---
    cur.execute("""
    CREATE TABLE IF NOT EXISTS departments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        department_name TEXT NOT NULL UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        hashed_password TEXT NOT NULL,
        status TEXT DEFAULT 'active',
        is_admin BOOLEAN DEFAULT 0,
        department_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments (id)
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_heading TEXT NOT NULL,
        filename TEXT NOT NULL,
        department_id INTEGER,
        status TEXT DEFAULT 'active',
        start_date DATE,
        end_date DATE,
        uploaded_by_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments (id),
        FOREIGN KEY (uploaded_by_user_id) REFERENCES users (id)
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS login_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT NOT NULL,
        ip_address TEXT,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS activity_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        query_text TEXT NOT NULL,
        response_context_text TEXT,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dept_id INTEGER,
        title TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER,
        role TEXT,
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # --- Triggers for updated_at ---
    tables_with_timestamps = ["users", "departments", "documents"]
    for table in tables_with_timestamps:
        cur.execute(f"""
        CREATE TRIGGER IF NOT EXISTS update_{table}_updated_at
        AFTER UPDATE ON {table}
        FOR EACH ROW
        BEGIN
            UPDATE {table} SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
        END;
        """)

    # --- Insert sample data if DB empty ---
    dept_count = cur.execute("SELECT COUNT(*) FROM departments").fetchone()[0]
    if dept_count == 0:
        cur.execute("INSERT INTO departments (department_name) VALUES ('HR'), ('Engineering'), ('Compliance'), ('Risk')")
        cur.execute(
            "INSERT INTO users (username, email, hashed_password, department_id, is_admin) VALUES (?, ?, ?, ?, ?)",
            ('admin', 'admin@corp.com', pwd_context.hash('adminpass'), 1, 1)
        )
        cur.execute(
            "INSERT INTO users (username, email, hashed_password, department_id) VALUES (?, ?, ?, ?)",
            ('compliance_user', 'comp@corp.com', pwd_context.hash('comppass'), 3)
        )
        print("Sample data inserted.")

    conn.commit()
    conn.close()

# Call at startup
init_db()

# ----------------------------
# MODELS
# ----------------------------


class DocumentResponse(BaseModel):
    id: int
    file_heading: str
    department_id: int
    status: str
    uploaded_by_user_id: int
    created_at: datetime
    updated_at: datetime

class QueryResponse(BaseModel):
    context: List[str]
    source_documents: List[dict]

class ChatResponse(BaseModel):
    session_id: int
    user_message: str
    assistant_message: str
    context: list
    source_documents: list


# ----------------------------
# HELPERS
# ----------------------------
MAX_BATCH = 5000

def add_in_batches(collection, ids, documents, metadatas, batch_size=MAX_BATCH):
    for i in range(0, len(ids), batch_size):
        collection.add(
            ids=ids[i:i+batch_size],
            documents=documents[i:i+batch_size],
            metadatas=metadatas[i:i+batch_size],
        )

def extract_pdf_text(file_path: str) -> str:
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text

def simple_split_text(text: str, chunk_size: int = 500, overlap: int = 50) -> list[str]:
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunks.append(" ".join(words[start:end]))
        if end == len(words):
            break
        start += chunk_size - overlap
    return chunks

def query_ollama(prompt: str, model: str = "llama3") -> str:
    try:
        result = subprocess.run(
            ["ollama", "run", model],
            input=prompt.encode("utf-8"),
            capture_output=True,
            check=True,
        )
        return result.stdout.decode("utf-8").strip()
    except Exception as e:
        return f"(Ollama error: {str(e)})"

# ----------------------------
# FILE HANDLING
# ----------------------------
@app.post("/upload")
async def upload_pdf(
    file: UploadFile, 
    dept_id: int = Form(...),
    file_heading: str = Form(...),
    start_date: str = Form(...),
    end_date: str = Form(...),
    db: sqlite3.Connection = Depends(get_db)
):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as f:
        f.write(await file.read())

    text = extract_pdf_text(file_path)
    chunks = simple_split_text(text, chunk_size=500, overlap=50)

    # INSERT TO DB FIRST
    cursor = db.cursor()
    cursor.execute(
        """INSERT INTO documents(department_id, file_heading, filename, start_date, end_date, uploaded_by_user_id) 
           VALUES (?,?,?,?,?,?)""",
        (dept_id, file_heading, file.filename, start_date, end_date, 1),
    )
    db.commit()
    doc_id = cursor.lastrowid  # GET THE ID

    # NOW add to Chroma WITH document_id
    ids = [f"dept{dept_id}_doc{doc_id}_{i}" for i in range(len(chunks))]
    metadatas = [{"department_id": int(dept_id), "document_id": int(doc_id), "filename": file.filename}] * len(chunks)  # ADD document_id

    add_in_batches(collection, ids, chunks, metadatas)

    return {
        "status": "success", 
        "message": f"{file_heading} stored under dept {dept_id}",
        "id": doc_id
    }

@app.get("/files")
def list_files(dept_id: int, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    rows = cursor.execute(
        """SELECT id, file_heading, filename, status, start_date, end_date 
           FROM documents WHERE department_id=? ORDER BY created_at DESC""", 
        (dept_id,)
    ).fetchall()
    return [dict(r) for r in rows]

@app.delete("/files/{file_id}")
def delete_file(file_id: int, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    row = cursor.execute("SELECT id, file_heading, filename FROM documents WHERE id=?", (file_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="File not found")

    # Delete from database
    cursor.execute("DELETE FROM documents WHERE id=?", (file_id,))
    db.commit()

    # Delete from Chroma using document_id
    try:
        collection.delete(where={"document_id": int(file_id)})  # Make sure it's int
    except Exception as e:
        print(f"Warning: Could not delete from Chroma: {e}")
    
    # Optionally delete physical file
    file_path = os.path.join(UPLOAD_DIR, row['filename'])
    if os.path.exists(file_path):
        os.remove(file_path)
    
    return {"status": "success", "message": f"{row['file_heading']} deleted"}

@app.get("/files/{file_id}")
def get_file_details(file_id: int, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    row = cursor.execute(
        """SELECT id, file_heading, filename, department_id, status, start_date, end_date, 
           created_at, updated_at 
           FROM documents WHERE id=?""", 
        (file_id,)
    ).fetchone()
    
    if not row:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return dict(row)

@app.put("/files/{file_id}")
async def update_file(
    file_id: int,
    file_heading: str = Form(None),
    start_date: str = Form(None),
    end_date: str = Form(None),
    status: str = Form(None),
    db: sqlite3.Connection = Depends(get_db)
):
    cursor = db.cursor()
    
    # Check if document exists
    doc = cursor.execute("SELECT id FROM documents WHERE id=?", (file_id,)).fetchone()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Build dynamic update query
    updates = []
    params = []
    
    if file_heading is not None:
        updates.append("file_heading=?")
        params.append(file_heading)
    if start_date is not None:
        updates.append("start_date=?")
        params.append(start_date)
    if end_date is not None:
        updates.append("end_date=?")
        params.append(end_date)
    if status is not None:
        updates.append("status=?")
        params.append(status)
    
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    params.append(file_id)
    query = f"UPDATE documents SET {', '.join(updates)} WHERE id=?"
    
    cursor.execute(query, params)
    db.commit()
    
    return {"status": "success", "message": "Document updated"}
# ----------------------------
# CHAT / QUERY ENDPOINT
# ----------------------------
from datetime import date

@app.post("/chat", response_model=ChatResponse)
async def chat(
    query: str = Form(...),
    dept_id: int = Form(...),
    session_id: int = Form(...),
    user_id: int = Form(1),
    db: sqlite3.Connection = Depends(get_db),
):
    # Verify user belongs to department
    user = db.execute("SELECT department_id FROM users WHERE id=?", (user_id,)).fetchone()
    if not user:
        raise HTTPException(status_code=404, detail=f"User {user_id} not found")

    # Ensure session exists
    session = db.execute("SELECT id FROM sessions WHERE id=? AND dept_id=?", (session_id, dept_id)).fetchone()
    if not session:
        raise HTTPException(status_code=404, detail=f"Session {session_id} not found in dept {dept_id}")

    # Get active document IDs within date range
    today = date.today().isoformat()
    active_docs = db.execute(
        """SELECT id FROM documents 
           WHERE department_id=? 
           AND status='active' 
           AND (start_date IS NULL OR start_date <= ?) 
           AND (end_date IS NULL OR end_date >= ?)""",
        (dept_id, today, today)
    ).fetchall()
    active_doc_ids = [row['id'] for row in active_docs]

    if not active_doc_ids:
        assistant_message = "No active documents are available for this department at this time."
        context = []
        source_docs = []
    else:
        # Query Chroma with document_id filter
        results = collection.query(
            query_texts=[query], 
            n_results=5,
            where={
                "$and": [
                    {"department_id": int(dept_id)},
                    {"document_id": {"$in": active_doc_ids}}  # Filter by active docs
                ]
            }
        )
        context = results["documents"][0] if results["documents"] else []
        source_docs = results["metadatas"][0] if results["metadatas"] else []

        if not context:
            assistant_message = "I couldn't find any relevant information in the active documents for this department."
        else:
            context_text = " ".join(context)
            prompt = f"Answer the following based only on the context:\n\nContext:\n{context_text}\n\nQuestion: {query}\nAnswer:"
            assistant_message = query_ollama(prompt)

    # Log activity
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO activity_log (user_id, query_text, response_context_text) VALUES (?, ?, ?)",
        (user_id, query, json.dumps(context)),
    )
    cursor.execute(
        "INSERT INTO chat_messages (session_id, role, message) VALUES (?, ?, ?)",
        (session_id, "user", query),
    )
    cursor.execute(
        "INSERT INTO chat_messages (session_id, role, message) VALUES (?, ?, ?)",
        (session_id, "assistant", assistant_message),
    )
    db.commit()

    return {
        "session_id": session_id,
        "user_message": query,
        "assistant_message": assistant_message,
        "context": context,
        "source_documents": source_docs,
    }

# ----------------------------
# SESSION HANDLING
# ----------------------------
@app.get("/sessions")
def list_sessions(dept_id: int, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    rows = cur.execute(
        """SELECT DISTINCT s.id, s.title, s.created_at 
           FROM sessions s
           INNER JOIN chat_messages cm ON s.id = cm.session_id
           WHERE s.dept_id = ? 
           ORDER BY s.created_at DESC""",
        (dept_id,),
    ).fetchall()
    return [{"id": r["id"], "title": r["title"], "created_at": r["created_at"]} for r in rows]

#Old Sessions
#@app.post("/sessions")
#def create_session(dept_id: int = Form(...), title: str = Form(...), db: sqlite3.Connection = Depends(get_db)):
#    cur = db.cursor()
#    cur.execute("INSERT INTO sessions (dept_id, title) VALUES (?, ?)", (dept_id, title))
#    db.commit()
#    return {"id": cur.lastrowid, "title": title}

#New Sessions
@app.post("/sessions")
def create_session(dept_id: int = Form(...), title: str = Form(...), db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    cur.execute("INSERT INTO sessions (dept_id, title) VALUES (?, ?)", (dept_id, title))
    db.commit()
    session_id = cur.lastrowid
    return {"id": session_id, "title": title}

@app.get("/sessions/{session_id}/messages")
def get_session_messages(session_id: int, db: sqlite3.Connection = Depends(get_db)):
    cur = db.cursor()
    rows = cur.execute(
        "SELECT role, message, created_at FROM chat_messages WHERE session_id=? ORDER BY id ASC",
        (session_id,),
    ).fetchall()
    return [{"role": r["role"], "message": r["message"], "created_at": r["created_at"]} for r in rows]

@app.put("/sessions/{session_id}")
async def update_session(
    session_id: int,
    title: str = Form(...),
    db: sqlite3.Connection = Depends(get_db)
):
    cursor = db.cursor()
    cursor.execute("UPDATE sessions SET title=? WHERE id=?", (title, session_id))
    db.commit()
    return {"status": "success", "message": "Session title updated"}

@app.get("/sessions/check-empty")
def check_empty_session(dept_id: int, db: sqlite3.Connection = Depends(get_db)):
    """Check if there's an empty session (session without messages) for this department"""
    cursor = db.cursor()
    
    # Get the most recent session for this department
    recent_session = cursor.execute(
        """SELECT s.id, s.title, s.created_at 
           FROM sessions s 
           WHERE s.dept_id = ? 
           ORDER BY s.created_at DESC 
           LIMIT 1""",
        (dept_id,)
    ).fetchone()
    
    if not recent_session:
        return {"has_empty_session": False, "session_id": None}
    
    # Check if this session has any messages
    message_count = cursor.execute(
        "SELECT COUNT(*) as count FROM chat_messages WHERE session_id = ?",
        (recent_session['id'],)
    ).fetchone()['count']
    
    if message_count == 0:
        return {
            "has_empty_session": True, 
            "session_id": recent_session['id'],
            "title": recent_session['title']
        }
    
    return {"has_empty_session": False, "session_id": None}
#----------------------------
# GET all users
#----------------------------


@app.get("/users")
def list_users(db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    rows = cursor.execute(
        """SELECT id, username, email, department_id, status, is_admin, created_at 
           FROM users WHERE status='active' ORDER BY created_at DESC"""
    ).fetchall()
    return [dict(row) for row in rows]  # This is correct

# POST create new user
@app.post("/users")
async def create_user(
    username: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    department_id: int = Form(...),
    is_admin: bool = Form(False),  # ADD THIS
    db: sqlite3.Connection = Depends(get_db)
):
    cursor = db.cursor()
    
    existing = cursor.execute(
        "SELECT id FROM users WHERE username=? OR email=?", 
        (username, email)
    ).fetchone()
    
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already exists")
    
    hashed_password = pwd_context.hash(password)
    
    cursor.execute(
        "INSERT INTO users (username, email, hashed_password, department_id, is_admin) VALUES (?, ?, ?, ?, ?)",
        (username, email, hashed_password, department_id, is_admin)  # UPDATE THIS
    )
    db.commit()
    
    return {"id": cursor.lastrowid, "username": username, "email": email, "is_admin": is_admin}

# PUT update user
@app.put("/users/{user_id}")
async def update_user(
    user_id: int,
    username: str = Form(None),
    email: str = Form(None),
    department_id: int = Form(None),
    is_admin: bool = Form(None),  # ADD THIS
    db: sqlite3.Connection = Depends(get_db)
):
    cursor = db.cursor()
    
    updates = []
    params = []
    
    if username is not None:
        updates.append("username=?")
        params.append(username)
    if email is not None:
        updates.append("email=?")
        params.append(email)
    if department_id is not None:
        updates.append("department_id=?")
        params.append(department_id)
    if is_admin is not None:  # ADD THIS
        updates.append("is_admin=?")
        params.append(is_admin)
    
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    params.append(user_id)
    query = f"UPDATE users SET {', '.join(updates)} WHERE id=?"
    
    cursor.execute(query, params)
    db.commit()
    
    return {"status": "success", "message": "User updated"}

# DELETE user (soft delete by setting status)
@app.delete("/users/{user_id}")
def delete_user(user_id: int, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    cursor.execute("UPDATE users SET status='inactive' WHERE id=?", (user_id,))
    db.commit()
    return {"status": "success", "message": "User deactivated"}

# ----------------------------
# Department List Endpoint
# ----------------------------
@app.get("/departments")
def list_departments(db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()
    rows = cursor.execute("SELECT id, department_name FROM departments ORDER BY department_name").fetchall()
    return [{"id": row["id"], "name": row["department_name"]} for row in rows]

# Add this simple login endpoint
@app.post("/auth/login")
async def login(
    email: str = Form(...),
    password: str = Form(...),
    db: sqlite3.Connection = Depends(get_db)
):
    cursor = db.cursor()
    user = cursor.execute(
        "SELECT * FROM users WHERE email=? AND status='active'",
        (email,)
    ).fetchone()
    
    if not user or not pwd_context.verify(password, user['hashed_password']):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password"
        )
    
    # Get department name
    dept = cursor.execute(
        "SELECT department_name FROM departments WHERE id=?",
        (user['department_id'],)
    ).fetchone()
    
    return {
        "id": user['id'],
        "username": user['username'],
        "email": user['email'],
        "department_id": user['department_id'],
        "department": dept['department_name'] if dept else None,
        "is_admin": bool(user['is_admin'])
    }

@app.post("/auth/signup")
async def signup(
    username: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    db: sqlite3.Connection = Depends(get_db)
):
    cursor = db.cursor()
    
    # Check if user already exists
    existing = cursor.execute(
        "SELECT id FROM users WHERE username=? OR email=?",
        (username, email)
    ).fetchone()
    
    if existing:
        raise HTTPException(
            status_code=400,
            detail="Username or email already exists"
        )
    
    # Hash password and create user
    hashed_password = pwd_context.hash(password)
    cursor.execute(
        "INSERT INTO users (username, email, hashed_password, department_id, is_admin) VALUES (?, ?, ?, ?, ?)",
        (username, email, hashed_password, 1, False)  # Default to HR department
    )
    db.commit()
    user_id = cursor.lastrowid
    
    return {
        "id": user_id,
        "username": username,
        "email": email,
        "department_id": 1,
        "department": "HR",
        "is_admin": False
    }