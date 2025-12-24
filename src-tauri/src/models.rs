use serde::{Deserialize, Serialize};

/// Study model
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Study {
    pub id: String,
    pub title: String,
    pub content: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub summary: Option<String>,
    pub tags: Vec<String>,
    pub created_at: String,
    pub updated_at: String,
}

/// Input for creating a new study
#[derive(Debug, Deserialize)]
pub struct CreateStudyInput {
    pub title: String,
    pub content: String,
    pub summary: Option<String>,
    pub tags: Vec<String>,
}

/// Input for updating a study
#[derive(Debug, Deserialize)]
pub struct UpdateStudyInput {
    pub title: String,
    pub content: String,
    pub summary: Option<String>,
    pub tags: Vec<String>,
}

/// Paginated response for studies list
#[derive(Debug, Serialize)]
pub struct PaginatedStudies {
    pub studies: Vec<Study>,
    pub total: i64,
    pub page: i32,
    pub per_page: i32,
}
