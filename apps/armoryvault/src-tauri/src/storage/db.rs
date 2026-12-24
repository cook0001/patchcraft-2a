// SPDX-License-Identifier: CPAL-1.0
// Copyright (c) 2026 Daniel Cook (cook0001), d/b/a PatchCraft. All Rights Reserved.
//
// The contents of this file are subject to the Common Public Attribution License
// Version 1.0 (the "License"); you may not use this file except in compliance
// with the License. You may obtain a copy of the License at
// https://opensource.org/license/CPAL-1.0. The License is based on the Mozilla
// Public License Version 1.1 but Sections 14 and 15 have been added to cover use
// of software over a computer network and provide for limited attribution for
// the Original Developer. In addition, Exhibit A has been modified to be
// consistent with Exhibit B.
//
// Software distributed under the License is distributed on an "AS IS" basis,
// WITHOUT WARRANTY OF ANY KIND, either express or implied. See the License for
// the specific language governing rights and limitations under the License.
//
// The Original Code is ArmoryVault.
// The Initial Developer of the Original Code is Daniel Cook (cook0001).
// Commercial dual-licensing is available at https://patchcraft.dev/licensing/.

use rusqlite::{Connection, Result};
use serde_json::Value;
use std::path::Path;

pub struct Database;

impl Database {
    /// Initializes the in-memory working SQLite schema for the unlocked vault session.
    pub fn init(conn: &Connection) -> Result<()> {
        conn.execute_batch(
            "PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS kv_meta (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS firearms (
                id INTEGER PRIMARY KEY,
                make TEXT,
                model TEXT,
                serial_number TEXT,
                caliber TEXT,
                data TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_firearms_serial ON firearms(serial_number);
            CREATE INDEX IF NOT EXISTS idx_firearms_make_model ON firearms(make, model);

            CREATE TABLE IF NOT EXISTS ammo (
                id INTEGER PRIMARY KEY,
                caliber TEXT,
                brand TEXT,
                bullet_type TEXT,
                data TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_ammo_caliber ON ammo(caliber);

            CREATE TABLE IF NOT EXISTS accessories (
                id INTEGER PRIMARY KEY,
                name TEXT,
                category TEXT,
                data TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS components (
                id INTEGER PRIMARY KEY,
                type TEXT,
                caliber TEXT,
                data TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS storage_locations (
                id TEXT PRIMARY KEY,
                name TEXT,
                data TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS skus (
                id TEXT PRIMARY KEY,
                data TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS activity_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT,
                action TEXT,
                data TEXT NOT NULL
            );
            ",
        )?;

        Ok(())
    }

    pub fn import_json(conn: &mut Connection, root_json: &Value) -> Result<(), String> {
        super::importers::import_json(conn, root_json)
    }

    pub fn import_json_merge(conn: &mut Connection, root_json: &Value) -> Result<(), String> {
        super::importers::import_json_with_mode(conn, root_json, false)
    }

    pub fn import_from_sqlite(conn: &mut Connection, sqlite_path: &Path) -> Result<usize, String> {
        super::importers::import_sqlite(conn, sqlite_path)
    }

    pub fn import_csv(conn: &mut Connection, csv_path: &Path) -> Result<usize, String> {
        super::importers::import_csv(conn, csv_path)
    }

    pub fn import_csv_content(conn: &mut Connection, content: &str) -> Result<usize, String> {
        super::importers::import_csv_content(conn, content)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn init_upgrades_legacy_partial_schema_idempotently_without_losing_rows() {
        let conn = Connection::open_in_memory().expect("open memory db");
        // Simulate an older vault DB containing only firearms and kv_meta
        conn.execute_batch(
            "CREATE TABLE kv_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
             INSERT INTO kv_meta (key, value) VALUES ('schema_version', '1');
             CREATE TABLE firearms (
                 id INTEGER PRIMARY KEY,
                 make TEXT,
                 model TEXT,
                 serial_number TEXT,
                 caliber TEXT,
                 data TEXT NOT NULL
             );
             INSERT INTO firearms (id, make, model, serial_number, caliber, data)
             VALUES (1, 'CZ', '75 B', 'SN12345', '9mm', '{\"id\":1,\"make\":\"CZ\"}');",
        )
        .expect("seed legacy tables");

        Database::init(&conn).expect("first init upgrade");
        Database::init(&conn).expect("second idempotent init");

        let fk_enabled: i64 = conn
            .pragma_query_value(None, "foreign_keys", |row| row.get(0))
            .expect("read foreign_keys pragma");
        assert_eq!(fk_enabled, 1);

        let serial: String = conn
            .query_row("SELECT serial_number FROM firearms WHERE id = 1", [], |r| {
                r.get(0)
            })
            .expect("existing firearm row preserved");
        assert_eq!(serial, "SN12345");

        for table in [
            "kv_meta",
            "firearms",
            "ammo",
            "accessories",
            "components",
            "storage_locations",
            "skus",
            "activity_log",
        ] {
            let count: i64 = conn
                .query_row(
                    "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = ?1",
                    [table],
                    |r| r.get(0),
                )
                .expect("query sqlite_master");
            assert_eq!(count, 1, "expected table {} after Database::init", table);
        }
    }
}
