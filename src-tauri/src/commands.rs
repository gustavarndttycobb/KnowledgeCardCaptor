use crate::db::Database;
use crate::models::{CreateStudyInput, PaginatedStudies, Study, UpdateStudyInput};
use chrono::Utc;
use rusqlite::{params, Connection};
use tauri::State;
use uuid::Uuid;

/// Helper function to save tags to the tags table
fn save_tags_to_table(conn: &Connection, tags: &[String]) -> Result<(), String> {
    let now = Utc::now().to_rfc3339();
    for tag in tags {
        // Insert or ignore if tag already exists
        conn.execute(
            "INSERT OR IGNORE INTO tags (name, created_at) VALUES (?1, ?2)",
            params![tag, now],
        )
        .map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Create a new study
#[tauri::command]
pub fn create_study(
    input: CreateStudyInput,
    db: State<'_, Database>,
) -> Result<Study, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    
    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();
    let tags_json = serde_json::to_string(&input.tags).map_err(|e| e.to_string())?;
    
    conn.execute(
        "INSERT INTO studies (id, title, content, summary, tags, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![id, input.title, input.content, input.summary, tags_json, now, now],
    )
    .map_err(|e| e.to_string())?;
    
    // Save tags to the tags table
    save_tags_to_table(&conn, &input.tags)?;
    
    Ok(Study {
        id,
        title: input.title,
        content: input.content,
        summary: input.summary,
        tags: input.tags,
        created_at: now.clone(),
        updated_at: now,
    })
}

/// Update an existing study
#[tauri::command]
pub fn update_study(
    id: String,
    input: UpdateStudyInput,
    db: State<'_, Database>,
) -> Result<Study, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    
    // Get the original created_at
    let created_at: String = conn
        .query_row(
            "SELECT created_at FROM studies WHERE id = ?1",
            params![id],
            |row| row.get(0),
        )
        .map_err(|_| "Study not found".to_string())?;
    
    let now = Utc::now().to_rfc3339();
    let tags_json = serde_json::to_string(&input.tags).map_err(|e| e.to_string())?;
    
    conn.execute(
        "UPDATE studies SET title = ?1, content = ?2, summary = ?3, tags = ?4, updated_at = ?5
         WHERE id = ?6",
        params![input.title, input.content, input.summary, tags_json, now, id],
    )
    .map_err(|e| e.to_string())?;
    
    // Save any new tags to the tags table
    save_tags_to_table(&conn, &input.tags)?;
    
    Ok(Study {
        id,
        title: input.title,
        content: input.content,
        summary: input.summary,
        tags: input.tags,
        created_at,
        updated_at: now,
    })
}

/// Delete a study
#[tauri::command]
pub fn delete_study(id: String, db: State<'_, Database>) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    
    let affected = conn
        .execute("DELETE FROM studies WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    
    if affected == 0 {
        return Err("Study not found".to_string());
    }
    
    Ok(())
}

/// Get a study by ID
#[tauri::command]
pub fn get_study(id: String, db: State<'_, Database>) -> Result<Study, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    
    let study = conn
        .query_row(
            "SELECT id, title, content, summary, tags, created_at, updated_at
             FROM studies WHERE id = ?1",
            params![id],
            |row| {
                let tags_json: String = row.get(4)?;
                let tags: Vec<String> = serde_json::from_str(&tags_json).unwrap_or_default();
                
                Ok(Study {
                    id: row.get(0)?,
                    title: row.get(1)?,
                    content: row.get(2)?,
                    summary: row.get(3)?,
                    tags,
                    created_at: row.get(5)?,
                    updated_at: row.get(6)?,
                })
            },
        )
        .map_err(|_| "Study not found".to_string())?;
    
    Ok(study)
}

/// List studies with pagination
#[tauri::command]
pub fn list_studies(
    page: i32,
    per_page: i32,
    db: State<'_, Database>,
) -> Result<PaginatedStudies, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    
    let offset = (page - 1) * per_page;
    
    // Get total count
    let total: i64 = conn
        .query_row("SELECT COUNT(*) FROM studies", [], |row| row.get(0))
        .map_err(|e| e.to_string())?;
    
    // Get studies
    let mut stmt = conn
        .prepare(
            "SELECT id, title, content, summary, tags, created_at, updated_at
             FROM studies ORDER BY updated_at DESC LIMIT ?1 OFFSET ?2",
        )
        .map_err(|e| e.to_string())?;
    
    let studies_iter = stmt
        .query_map(params![per_page, offset], |row| {
            let tags_json: String = row.get(4)?;
            let tags: Vec<String> = serde_json::from_str(&tags_json).unwrap_or_default();
            
            Ok(Study {
                id: row.get(0)?,
                title: row.get(1)?,
                content: row.get(2)?,
                summary: row.get(3)?,
                tags,
                created_at: row.get(5)?,
                updated_at: row.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?;
    
    let studies: Vec<Study> = studies_iter.filter_map(|s| s.ok()).collect();
    
    Ok(PaginatedStudies {
        studies,
        total,
        page,
        per_page,
    })
}

/// Search studies by query and tags
#[tauri::command]
pub fn search_studies(
    query: String,
    tags: Vec<String>,
    page: i32,
    per_page: i32,
    db: State<'_, Database>,
) -> Result<PaginatedStudies, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    
    let offset = (page - 1) * per_page;
    let search_pattern = format!("%{}%", query);
    
    // Build dynamic query based on filters
    let (count_sql, query_sql, count_params, query_params) = if tags.is_empty() {
        if query.is_empty() {
            (
                "SELECT COUNT(*) FROM studies".to_string(),
                "SELECT id, title, content, summary, tags, created_at, updated_at
                 FROM studies ORDER BY updated_at DESC LIMIT ?1 OFFSET ?2".to_string(),
                vec![],
                vec![per_page.to_string(), offset.to_string()],
            )
        } else {
            (
                "SELECT COUNT(*) FROM studies WHERE (title LIKE ?1 OR content LIKE ?1 OR tags LIKE ?1)".to_string(),
                "SELECT id, title, content, summary, tags, created_at, updated_at
                 FROM studies WHERE (title LIKE ?1 OR content LIKE ?1 OR tags LIKE ?1)
                 ORDER BY updated_at DESC LIMIT ?2 OFFSET ?3".to_string(),
                vec![search_pattern.clone()],
                vec![search_pattern.clone(), per_page.to_string(), offset.to_string()],
            )
        }
    } else {
        // Build tag filter - studies must have at least one of the selected tags
        let tag_conditions: Vec<String> = tags
            .iter()
            .map(|_| "tags LIKE ?".to_string())
            .collect();
        let tag_filter = format!("({})", tag_conditions.join(" OR "));
        
        // Pattern matches tag in JSON array - search for the tag name
        let tag_patterns: Vec<String> = tags
            .iter()
            .map(|t| format!("%{}%", t))
            .collect();
        
        if query.is_empty() {
            let count_sql = format!("SELECT COUNT(*) FROM studies WHERE {}", tag_filter);
            let query_sql = format!(
                "SELECT id, title, content, summary, tags, created_at, updated_at
                 FROM studies WHERE {} ORDER BY updated_at DESC LIMIT ? OFFSET ?",
                tag_filter
            );
            
            let count_params = tag_patterns.clone();
            let mut query_params = tag_patterns;
            query_params.push(per_page.to_string());
            query_params.push(offset.to_string());
            
            (count_sql, query_sql, count_params, query_params)
        } else {
            let count_sql = format!(
                "SELECT COUNT(*) FROM studies WHERE (title LIKE ? OR content LIKE ? OR tags LIKE ?) AND {}",
                tag_filter
            );
            let query_sql = format!(
                "SELECT id, title, content, summary, tags, created_at, updated_at
                 FROM studies WHERE (title LIKE ? OR content LIKE ? OR tags LIKE ?) AND {}
                 ORDER BY updated_at DESC LIMIT ? OFFSET ?",
                tag_filter
            );
            
            let mut count_params = vec![search_pattern.clone(), search_pattern.clone(), search_pattern.clone()];
            count_params.extend(tag_patterns.clone());
            
            let mut query_params = vec![search_pattern.clone(), search_pattern.clone(), search_pattern.clone()];
            query_params.extend(tag_patterns);
            query_params.push(per_page.to_string());
            query_params.push(offset.to_string());
            
            (count_sql, query_sql, count_params, query_params)
        }
    };
    
    // Execute count query
    let total: i64 = {
        let mut stmt = conn.prepare(&count_sql).map_err(|e| e.to_string())?;
        let params: Vec<&dyn rusqlite::ToSql> = count_params.iter().map(|p| p as &dyn rusqlite::ToSql).collect();
        stmt.query_row(params.as_slice(), |row| row.get(0))
            .map_err(|e| e.to_string())?
    };
    
    // Execute main query
    let studies: Vec<Study> = {
        let mut stmt = conn.prepare(&query_sql).map_err(|e| e.to_string())?;
        let params: Vec<&dyn rusqlite::ToSql> = query_params.iter().map(|p| p as &dyn rusqlite::ToSql).collect();
        
        let studies_iter = stmt
            .query_map(params.as_slice(), |row| {
                let tags_json: String = row.get(4)?;
                let tags: Vec<String> = serde_json::from_str(&tags_json).unwrap_or_default();
                
                Ok(Study {
                    id: row.get(0)?,
                    title: row.get(1)?,
                    content: row.get(2)?,
                    summary: row.get(3)?,
                    tags,
                    created_at: row.get(5)?,
                    updated_at: row.get(6)?,
                })
            })
            .map_err(|e| e.to_string())?;
        
        studies_iter.filter_map(|s| s.ok()).collect()
    };
    
    Ok(PaginatedStudies {
        studies,
        total,
        page,
        per_page,
    })
}

/// Get all unique tags from the tags table
#[tauri::command]
pub fn get_all_tags(db: State<'_, Database>) -> Result<Vec<String>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    
    let mut stmt = conn
        .prepare("SELECT name FROM tags ORDER BY name ASC")
        .map_err(|e| e.to_string())?;
    
    let tags_iter = stmt
        .query_map([], |row| row.get(0))
        .map_err(|e| e.to_string())?;
    
    let all_tags: Vec<String> = tags_iter.filter_map(|t| t.ok()).collect();
    
    Ok(all_tags)
}
