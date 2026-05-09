const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '../phq.db'));
console.log('Rows in complaints:', db.prepare('SELECT COUNT(*) as count FROM complaints').get().count);
console.log('Sample row:', db.prepare('SELECT * FROM complaints LIMIT 1').get());
db.close();
