import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'game.db');
console.log('Database path:', dbPath);

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS lock_params (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(255) NOT NULL,
      chamber_length FLOAT NOT NULL,
      chamber_width FLOAT NOT NULL,
      upstream_water_level FLOAT NOT NULL,
      downstream_water_level FLOAT NOT NULL,
      gate_height FLOAT NOT NULL,
      max_gate_speed FLOAT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS crossing_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ship_name VARCHAR(255) NOT NULL,
      ship_draft FLOAT NOT NULL,
      gate_speed FLOAT NOT NULL,
      crossing_time FLOAT NOT NULL,
      collision_risk FLOAT NOT NULL,
      has_collision BOOLEAN NOT NULL DEFAULT 0,
      score FLOAT NOT NULL,
      water_level_diff FLOAT NOT NULL,
      collision_events TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS canal_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name VARCHAR(255) NOT NULL,
      dynasty VARCHAR(100) NOT NULL,
      location VARCHAR(255) NOT NULL,
      length FLOAT NOT NULL,
      lock_count INTEGER NOT NULL,
      max_draft FLOAT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const pragma = db.prepare("PRAGMA table_info(crossing_logs)");
  const columns = pragma.all() as { name: string }[];
  const hasCollisionEvents = columns.some(c => c.name === 'collision_events');
  if (!hasCollisionEvents) {
    db.exec(`ALTER TABLE crossing_logs ADD COLUMN collision_events TEXT`);
  }

  const stmt = db.prepare('SELECT COUNT(*) as count FROM lock_params');
  const result = stmt.get() as { count: number };
  if (result.count === 0) {
    const insertStmt = db.prepare(`
      INSERT INTO lock_params 
      (name, chamber_length, chamber_width, upstream_water_level, downstream_water_level, gate_height, max_gate_speed)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertStmt.run('京杭运河淮安闸', 280, 34, 15.5, 8.2, 10, 1.0);
  }

  const canalStmt = db.prepare('SELECT COUNT(*) as count FROM canal_records');
  const canalResult = canalStmt.get() as { count: number };
  if (canalResult.count === 0) {
    const insertCanal = db.prepare(`
      INSERT INTO canal_records (name, dynasty, location, length, lock_count, max_draft, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const canalData = [
      ['京杭运河', '隋唐', '北京-杭州', 1794, 62, 3.5, '世界最长人工运河，贯通海河、黄河、淮河、长江、钱塘江五大水系'],
      ['灵渠', '秦', '广西兴安', 34, 2, 2.0, '秦始皇为统一岭南开凿，连接湘江与漓江，沟通长江与珠江水系'],
      ['邗沟', '春秋吴', '扬州-淮安', 170, 3, 2.5, '吴王夫差开凿，为中国最早的运河之一，连接长江与淮河'],
      ['永济渠', '隋', '洛阳-涿郡', 1000, 15, 3.0, '隋炀帝开凿，为京杭运河的北段前身'],
      ['通济渠', '隋', '洛阳-泗州', 650, 10, 3.0, '隋炀帝开凿，沟通黄河与淮河水系'],
      ['会通河', '元', '临清-济宁', 250, 17, 2.8, '元代开凿，穿越山东地峡，设闸最多的一段运河'],
      ['江南河', '隋', '镇江-杭州', 330, 8, 2.2, '京杭运河最南段，水网密布，航运繁盛'],
    ];
    const insertMany = db.transaction((data: typeof canalData) => {
      for (const row of data) {
        insertCanal.run(...row);
      }
    });
    insertMany(canalData);
  }
}

export default db;
