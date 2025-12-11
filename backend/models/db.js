import mysql from 'mysql2';
import dotenv from 'dotenv';
dotenv.config();

console.log("🔍 DB Config =>", process.env.DB_USER, process.env.DB_PASSWORD, process.env.DB_NAME);
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ims_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool.promise();
