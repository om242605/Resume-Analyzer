import sqlite3
import json

DB_NAME = "history.db"

def init_db():
    """Initializes the database and creates the reports table if it doesn't exist."""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            ats_score INTEGER NOT NULL,
            feedback TEXT,
            missing_skills TEXT,  -- Saved as a JSON string
            improvements TEXT,    -- Saved as a JSON string
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

def save_report(filename: str, analysis_data: dict):
    """Saves an incoming AI analysis report into the SQLite local store."""
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        
        # Serialize python lists into strings so SQLite can store them easily
        missing_skills_str = json.dumps(analysis_data.get("missing_skills", []))
        improvements_str = json.dumps(analysis_data.get("improvements", []))
        
        cursor.execute("""
            INSERT INTO reports (filename, ats_score, feedback, missing_skills, improvements)
            VALUES (?, ?, ?, ?, ?)
        """, (
            filename,
            analysis_data.get("ats_score", 0),
            analysis_data.get("feedback", ""),
            missing_skills_str,
            improvements_str
        ))
        
        conn.commit()
        conn.close()
        print(f"Successfully logged analysis data for {filename} to local SQLite storage.")
    except Exception as e:
        print(f"Failed to log report to database: {e}")
