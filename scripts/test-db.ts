import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function tryConnection(sslOption: any, label: string) {
  console.log(`\n===== Testing: ${label} =====`);
  try {
    const pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      port: parseInt(process.env.MYSQL_PORT || '3306'),
      waitForConnections: true,
      connectionLimit: 1,
      queueLimit: 0,
      ssl: sslOption,
      connectTimeout: 10000
    });

    const conn = await pool.getConnection();
    console.log('Connected OK');
    conn.release();
    await pool.end();
  } catch (err: any) {
    console.error('Connection failed:', err);
  }
}

(async () => {
  await tryConnection(undefined, 'No SSL (' + typeof undefined + ')');
  await tryConnection(false, 'ssl: false');
  await tryConnection({}, 'ssl: {}');
  await tryConnection({ rejectUnauthorized: false }, 'ssl: { rejectUnauthorized: false }');
})();
