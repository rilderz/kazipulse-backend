const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

const insertJob = async (jobData) => {
  const { title, company, location, contact, raw_text, source_id, whatsapp_from } = jobData;
  try {
    const result = await pool.query(
      `INSERT INTO jobs (title, company, location, contact, raw_text, source_id, whatsapp_from)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, created_at`,
      [title, company, location, contact, raw_text, source_id, whatsapp_from]
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === '23505') {
      console.log('⚠️  Duplicate job (already exists)');
      return null;
    }
    console.error('Error inserting job:', err);
    throw err;
  }
};

const getAllJobs = async (limit = 50, offset = 0) => {
  try {
    const result = await pool.query(
      `SELECT * FROM jobs ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  } catch (err) {
    console.error('Error fetching jobs:', err);
    throw err;
  }
};

const checkDuplicate = async (source_id) => {
  try {
    const result = await pool.query(
      'SELECT id FROM jobs WHERE source_id = $1',
      [source_id]
    );
    return result.rows.length > 0;
  } catch (err) {
    console.error('Error checking duplicate:', err);
    throw err;
  }
};

module.exports = {
  pool,
  insertJob,
  getAllJobs,
  checkDuplicate,
};
