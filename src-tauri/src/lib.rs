mod commands;
mod db;
mod models;

use commands::*;
use db::Database;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // Initialize the database
            let app_data_dir = app.path().app_data_dir()?;
            let database = Database::new(app_data_dir)
                .map_err(|e| format!("Failed to initialize database: {}", e))?;
            
            app.manage(database);
            
            // Setup logging in debug mode
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            create_study,
            update_study,
            delete_study,
            get_study,
            list_studies,
            search_studies,
            get_all_tags,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
