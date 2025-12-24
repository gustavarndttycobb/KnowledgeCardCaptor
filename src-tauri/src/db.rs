use rusqlite::{Connection, Result};
use std::path::PathBuf;
use std::sync::Mutex;

pub struct Database {
    pub conn: Mutex<Connection>,
}

impl Database {
    pub fn new(app_data_dir: PathBuf) -> Result<Self> {
        // Ensure the directory exists
        std::fs::create_dir_all(&app_data_dir).ok();
        
        let db_path = app_data_dir.join("studies.db");
        let conn = Connection::open(&db_path)?;
        
        // Run migrations
        Self::migrate(&conn)?;
        
        Ok(Self {
            conn: Mutex::new(conn),
        })
    }
    
    fn migrate(conn: &Connection) -> Result<()> {
        // Studies table
        conn.execute(
            "CREATE TABLE IF NOT EXISTS studies (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                summary TEXT,
                tags TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )",
            [],
        )?;
        
        // Tags table - stores all unique tags
        conn.execute(
            "CREATE TABLE IF NOT EXISTS tags (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL
            )",
            [],
        )?;
        
        // Create indexes for better search performance
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_studies_title ON studies(title)",
            [],
        )?;
        
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_studies_updated_at ON studies(updated_at DESC)",
            [],
        )?;
        
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(name)",
            [],
        )?;
        
        Ok(())
    }
}
