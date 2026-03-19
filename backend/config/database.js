const mysql = require('mysql2');

const pool = mysql.createPool({
  host: '127.0.0.1',  // ← CHANGED FROM localhost
  user: 'root',
  password: '',  // Blank password
  database: 'clorele_db',
  port: 3308,  // XAMPP MySQL port
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

const promisePool = pool.promise();

pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.error('Please check:');
    console.error('1. Is MySQL running in XAMPP?');
    console.error('2. Does database "clorele_db" exist?');
    console.error('3. Port is 3308 in XAMPP');
    process.exit(1);
  }
  console.log('✅ Database connected successfully');
  connection.release();
});

module.exports = promisePool;