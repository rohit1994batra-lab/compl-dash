// scripts/seed.js
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const csv = require('papaparse');

const dbPath = path.join(__dirname, '../phq.db');
const db = new Database(dbPath);

async function seed() {
  console.log('🚀 Starting SQLite database seeding...');
  
  const baseDir = 'c:\\Users\\Dell\\Desktop\\shree scrb task\\csv latest';
  const csvFiles = [
    { name: 'districts', path: path.join(baseDir, 'districts.csv'), table: 'districts' },
    { name: 'police_stations', path: path.join(baseDir, 'police-stations.csv'), table: 'police_stations' },
    { name: 'offices', path: path.join(baseDir, 'offices.csv'), table: 'offices' },
    { name: 'complaints', path: path.join(baseDir, 'complaints-april-2026 (4).csv'), table: 'complaints' }
  ];

  // 1. Districts
  console.log('🏘️ Seeding districts...');
  db.prepare('CREATE TABLE IF NOT EXISTS districts (id INTEGER PRIMARY KEY, name TEXT)').run();
  const districtsData = csv.parse(fs.readFileSync(csvFiles[0].path, 'utf8'), { header: true }).data;
  const insertDistrict = db.prepare('INSERT OR REPLACE INTO districts (id, name) VALUES (?, ?)');
  db.transaction(() => {
    for (const row of districtsData) {
      if (row.id) insertDistrict.run(row.id, row.name);
    }
  })();

  // 2. Police Stations
  console.log('👮 Seeding police stations...');
  db.prepare('CREATE TABLE IF NOT EXISTS police_stations (id INTEGER PRIMARY KEY, districtId INTEGER, districtName TEXT, name TEXT)').run();
  const psData = csv.parse(fs.readFileSync(csvFiles[1].path, 'utf8'), { header: true }).data;
  const insertPS = db.prepare('INSERT OR REPLACE INTO police_stations (id, districtId, districtName, name) VALUES (?, ?, ?, ?)');
  db.transaction(() => {
    for (const row of psData) {
      if (row.id) insertPS.run(row.id, row.districtId, row.districtName, row.name);
    }
  })();

  // 3. Offices
  console.log('🏢 Seeding offices...');
  db.prepare('CREATE TABLE IF NOT EXISTS offices (id INTEGER PRIMARY KEY, name TEXT)').run();
  const officesData = csv.parse(fs.readFileSync(csvFiles[2].path, 'utf8'), { header: true }).data;
  const insertOffice = db.prepare('INSERT OR REPLACE INTO offices (id, name) VALUES (?, ?)');
  db.transaction(() => {
    for (const row of officesData) {
      if (row.id) insertOffice.run(row.id, row.name);
    }
  })();

  // 4. Complaints
  console.log('📄 Seeding complaints...');
  db.prepare('DROP TABLE IF EXISTS complaints').run();
  db.prepare(`
    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complRegNum TEXT,
      complRegDt TEXT,
      districtName TEXT,
      complDesc TEXT,
      firstName TEXT,
      lastName TEXT,
      mobile TEXT,
      statusGroup TEXT,
      statusOfComplaint TEXT,
      incidentType TEXT,
      crimeCategory TEXT
    )
  `).run();

  const complaintsContent = fs.readFileSync(csvFiles[3].path, 'utf8');
  let data = csv.parse(complaintsContent, { header: true, skipEmptyLines: true }).data;
  console.log(`📊 Parsed ${data.length} complaints.`);
  if (data.length > 20654) data = data.slice(0, 20654);

  const insertComplaint = db.prepare(`
    INSERT INTO complaints (
      complRegNum, complRegDt, districtName, complDesc, firstName, lastName, mobile, statusGroup, statusOfComplaint, incidentType, crimeCategory
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  console.log(`📥 Inserting ${data.length} complaints into SQLite...`);
  db.transaction(() => {
    for (const row of data) {
      const district = row.districtName || row.addressDistrict || '';
      insertComplaint.run(
        row.complRegNum, row.complRegDt, district, row.complDesc, 
        row.firstName, row.lastName, row.mobile, row.statusGroup, 
        row.statusOfComplaint, row.incidentType, row.crimeCategory
      );
    }
  })();

  console.log('✨ SQLite seeding completed successfully!');
  db.close();
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
