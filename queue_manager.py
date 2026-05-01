import sqlite3
import json
import uuid
from datetime import datetime

DB_FILE = "queue.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute('''
        CREATE TABLE IF NOT EXISTS jobs (
            id TEXT PRIMARY KEY,
            task_type TEXT NOT NULL,
            payload TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            error TEXT
        )
    ''')
    conn.commit()
    conn.close()

def enqueue_job(task_type: str, payload: dict) -> str:
    job_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    conn = sqlite3.connect(DB_FILE)
    conn.execute(
        "INSERT INTO jobs (id, task_type, payload, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
        (job_id, task_type, json.dumps(payload), "PENDING", now, now)
    )
    conn.commit()
    conn.close()
    return job_id

def get_all_jobs():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM jobs ORDER BY created_at DESC LIMIT 100")
    rows = cursor.fetchall()
    jobs = []
    for r in rows:
        job = dict(r)
        job['payload'] = json.loads(job['payload'])
        jobs.append(job)
    conn.close()
    return jobs

def get_pending_job():
    conn = sqlite3.connect(DB_FILE, isolation_level=None) # Auto-commit off
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("BEGIN IMMEDIATE")
    try:
        cursor.execute("SELECT * FROM jobs WHERE status = 'PENDING' ORDER BY created_at ASC LIMIT 1")
        row = cursor.fetchone()
        if row:
            job_id = row['id']
            now = datetime.utcnow().isoformat()
            cursor.execute("UPDATE jobs SET status = 'PROCESSING', updated_at = ? WHERE id = ?", (now, job_id))
            conn.commit()
            job = dict(row)
            job['payload'] = json.loads(job['payload'])
            return job
        conn.commit()
        return None
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()

def update_job_status(job_id: str, status: str, error: str = None):
    conn = sqlite3.connect(DB_FILE)
    now = datetime.utcnow().isoformat()
    conn.execute(
        "UPDATE jobs SET status = ?, updated_at = ?, error = ? WHERE id = ?",
        (status, now, error, job_id)
    )
    conn.commit()
    conn.close()
