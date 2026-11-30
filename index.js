import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool Configuration
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Roshini@123',
  database: process.env.DB_NAME || 'govhealth_db',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test Connection
pool.getConnection()
  .then(conn => {
    console.log('✅ Connected to MySQL Database successfully!');
    conn.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed. Please ensure MySQL Server is running and credentials in server/.env are correct.');
    console.error('Error Details:', err.message);
  });

// ============================================
// API ENDPOINTS
// ============================================

// 1. Get All Doctors List
app.get('/api/doctors', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM doctors');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching doctors:', error.message);
    res.status(500).json({ error: 'Failed to fetch doctors list.' });
  }
});

// 2. Book a New Appointment (Public or Receptionist Portal)
app.post('/api/appointments', async (req, res) => {
  const {
    booking_id,
    patient_id,
    patient_name,
    patient_age,
    patient_phone,
    patient_gender,
    patient_issue,
    doctor_id,
    appointment_date,
    appointment_slot,
    token_number
  } = req.body || {};

  // Input validation (doctor_id is optional; patients book unassigned and receptionist maps to doctor)
  if (!patient_name || !patient_age || !patient_phone || !appointment_date || !appointment_slot || !token_number) {
    return res.status(400).json({ error: 'Missing required appointment booking fields.' });
  }

  const generateBookingId = () => `GH-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  let newBookingId = booking_id || generateBookingId();
  let insertError = null;

  try {
    const query = `
      INSERT INTO appointments 
      (booking_id, patient_id, patient_name, patient_age, patient_phone, patient_gender, patient_issue, doctor_id, appointment_date, appointment_slot, token_number)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        await pool.query(query, [
          newBookingId,
          patient_id || null,
          patient_name,
          patient_age,
          patient_phone,
          patient_gender || 'Male',
          patient_issue || '',
          doctor_id || null,
          appointment_date,
          appointment_slot,
          token_number
        ]);
        insertError = null;
        break;
      } catch (error) {
        insertError = error;
        if (error && error.code === 'ER_DUP_ENTRY') {
          newBookingId = generateBookingId();
          continue;
        }
        break;
      }
    }

    if (insertError) {
      throw insertError;
    }

    console.log(`✅ Appointment successfully booked. Ref: ${newBookingId}, Token: #${token_number}`);
    res.status(201).json({ 
      success: true, 
      message: 'Appointment successfully registered in MySQL!',
      appointment: { booking_id: newBookingId, token_number }
    });
  } catch (error) {
    console.error('Error saving appointment:', error.message);
    res.status(500).json({ error: 'Failed to register appointment in database. Reference ID might already exist.' });
  }
});

// 3. Get All Appointments (Integrated with Doctor details for Staff Dashboard, supporting optional search)
app.get('/api/appointments', async (req, res) => {
  const { search, doctor_id } = req.query;
  try {
    let query = `
      SELECT 
        a.*, 
        d.name as doctor_name, 
        d.specialization as doctor_specialization,
        d.color as doctor_color
      FROM appointments a
      LEFT JOIN doctors d ON a.doctor_id = d.id
    `;
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push(`(a.patient_name LIKE ? OR a.booking_id = ? OR a.patient_phone LIKE ? OR a.token_number = ?)`);
      params.push(`%${search}%`, search, `%${search}%`, isNaN(search) ? -1 : parseInt(search, 10));
    }

    if (doctor_id) {
      conditions.push(`a.doctor_id = ?`);
      params.push(doctor_id);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY a.id DESC`;
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching appointments:', error.message);
    res.status(500).json({ error: 'Failed to fetch appointments.' });
  }
});

// 3.a Map Patient Appointment to a Doctor (Receptionist)
app.put('/api/appointments/:booking_id/map-doctor', async (req, res) => {
  const { booking_id } = req.params;
  const { doctor_id } = req.body || {};

  try {
    const [result] = await pool.query(
      'UPDATE appointments SET doctor_id = ? WHERE booking_id = ?',
      [doctor_id || null, booking_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    res.json({ success: true, message: 'Doctor mapped successfully!', booking_id, doctor_id: doctor_id || null });
  } catch (error) {
    console.error('Error mapping doctor to appointment:', error.message);
    res.status(500).json({ error: 'Failed to map doctor.' });
  }
});

// 3.b Record Patient Vitals (Nurse)
app.put('/api/appointments/:booking_id/vitals', async (req, res) => {
  const { booking_id } = req.params;
  const { weight, height, bp, spo2, temperature } = req.body || {};

  try {
    const [result] = await pool.query(
      'UPDATE appointments SET weight = ?, height = ?, bp = ?, spo2 = ?, temperature = ? WHERE booking_id = ?',
      [weight || null, height || null, bp || null, spo2 || null, temperature || null, booking_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    res.json({ success: true, message: 'Vitals recorded successfully!' });
  } catch (error) {
    console.error('Error saving patient vitals:', error.message);
    res.status(500).json({ error: 'Failed to save patient vitals.' });
  }
});

// 4. Doctor / Staff Secure Portal Login
app.post('/api/login', async (req, res) => {
  const { staffId, doctorId, password } = req.body;
  const targetId = staffId || doctorId;

  if (!targetId || !password) {
    return res.status(400).json({ error: 'Staff ID/Doctor ID and password are required.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, name, role, password FROM staff WHERE id = ?',
      [targetId]
    );

    if (rows.length === 0) return res.status(401).json({ success: false, error: 'Invalid ID or Password.' });

    const staff = rows[0];
    // NOTE: Passwords are stored plaintext in seed; in production, replace with hashed passwords and bcrypt.compare
    if (password !== staff.password) {
      return res.status(401).json({ success: false, error: 'Invalid Staff ID or Password.' });
    }

    const token = jwt.sign({ id: staff.id, role: staff.role, name: staff.name }, JWT_SECRET, { expiresIn: '8h' });
    console.log(`🔒 Successful login for Staff: ${staff.name} (${staff.role})`);
    res.json({ success: true, message: 'Authentication successful!', user: { id: staff.id, name: staff.name, role: staff.role }, token });
  } catch (error) {
    console.error('Error logging in:', error.message);
    res.status(500).json({ error: 'Internal login server error.' });
  }
});

// Auth middleware
function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing Authorization header.' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Invalid Authorization header.' });
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (allowedRoles.length === 0 || allowedRoles.includes(req.user.role)) return next();
    return res.status(403).json({ error: 'Forbidden: insufficient role' });
  };
}

// Start listening with error handling for EADDRINUSE
const server = app.listen(PORT, () => {
  console.log(`🚀 GovHealth Express Server running at http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Stop the process using it or set a different PORT.`);
    process.exit(1);
  }
  console.error('Server error:', err);
  process.exit(1);
});

// -----------------------------
// Additional EMR / Queue / Beds
// -----------------------------

// Create a Patient (receptionist) - generates patient ID if not provided
app.post('/api/patients', verifyToken, requireRole(['Receptionist','Admin']), async (req, res) => {
  const { id, name, age, phone, gender, address } = req.body;
  const patientId = id || `PAT-${Date.now()}`;
  if (!name) return res.status(400).json({ error: 'Patient name is required.' });

  try {
    await pool.query(
      `INSERT INTO patients (id, name, age, phone, gender, address) VALUES (?, ?, ?, ?, ?, ?)`,
      [patientId, name, age || null, phone || null, gender || null, address || null]
    );
    res.status(201).json({ success: true, patient: { id: patientId, name } });
  } catch (err) {
    console.error('Error creating patient:', err.message);
    res.status(500).json({ error: 'Failed to create patient.' });
  }
});

// Search patients by name or get by id
app.get('/api/patients', async (req, res) => {
  const { search } = req.query;
  try {
    if (search) {
      const [rows] = await pool.query('SELECT * FROM patients WHERE name LIKE ? OR id LIKE ? LIMIT 50', [`%${search}%`, `%${search}%`]);
      return res.json(rows);
    }
    const [rows] = await pool.query('SELECT * FROM patients ORDER BY created_at DESC LIMIT 100');
    res.json(rows);
  } catch (err) {
    console.error('Error searching patients:', err.message);
    res.status(500).json({ error: 'Failed to fetch patients.' });
  }
});

app.get('/api/patients/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM patients WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Patient not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching patient:', err.message);
    res.status(500).json({ error: 'Failed to fetch patient.' });
  }
});

// Doctor's Smart Queue: appointments for a doctor on a given date
app.get('/api/doctor/:id/queue', async (req, res) => {
  const doctorId = req.params.id;
  const date = req.query.date; // expected format matching appointment_date field
  try {
    const [rows] = await pool.query(
      `SELECT a.id, a.booking_id, a.patient_id, a.patient_name, a.appointment_date, a.appointment_slot, a.token_number
       FROM appointments a
       WHERE a.doctor_id = ? AND (? IS NULL OR a.appointment_date = ?)
       ORDER BY a.token_number ASC`,
      [doctorId, date || null, date || null]
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching doctor queue:', err.message);
    res.status(500).json({ error: 'Failed to fetch doctor queue.' });
  }
});

// Nurse records vitals
app.post('/api/vitals', verifyToken, requireRole(['Nurse','Admin']), async (req, res) => {
  const { patient_id, nurse_id, weight, bp_systolic, bp_diastolic, spo2, notes } = req.body;
  if (!patient_id) return res.status(400).json({ error: 'patient_id is required.' });
  try {
    await pool.query(
      `INSERT INTO vitals (patient_id, nurse_id, weight, bp_systolic, bp_diastolic, spo2, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [patient_id, nurse_id || null, weight || null, bp_systolic || null, bp_diastolic || null, spo2 || null, notes || null]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    console.error('Error saving vitals:', err.message);
    res.status(500).json({ error: 'Failed to save vitals.' });
  }
});

// EMR: get patient full record (visits, meds, vitals, appointments)
app.get('/api/patient/:id/emr', async (req, res) => {
  const pid = req.params.id;
  try {
    const [[patientRows]] = await pool.query('SELECT * FROM patients WHERE id = ?', [pid]);
    if (!patientRows) return res.status(404).json({ error: 'Patient not found.' });

    const [visits] = await pool.query('SELECT * FROM visits WHERE patient_id = ? ORDER BY visit_date DESC', [pid]);
    const [meds] = await pool.query('SELECT * FROM medications WHERE patient_id = ? ORDER BY prescribed_at DESC', [pid]);
    const [vitals] = await pool.query('SELECT * FROM vitals WHERE patient_id = ? ORDER BY recorded_at DESC', [pid]);
    const [appts] = await pool.query('SELECT * FROM appointments WHERE patient_id = ? ORDER BY appointment_date DESC, token_number ASC', [pid]);

    res.json({ patient: patientRows, visits, medications: meds, vitals, appointments: appts });
  } catch (err) {
    console.error('Error fetching EMR:', err.message);
    res.status(500).json({ error: 'Failed to fetch EMR.' });
  }
});

// Bed management: list beds and statistics
app.get('/api/beds', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM beds ORDER BY id');
    const fallbackBeds = [
      ...Array.from({ length: 12 }, (_, i) => ({ id: `ICU-${i + 1}`, ward: 'icu', status: i < 8 ? 'occupied' : i === 8 ? 'cleaning' : 'available', patient: i < 8 ? `Patient ${i + 101}` : '' })),
      ...Array.from({ length: 24 }, (_, i) => ({ id: `GEN-${i + 1}`, ward: 'general', status: i < 15 ? 'occupied' : i < 18 ? 'cleaning' : 'available', patient: i < 15 ? `Patient ${i + 201}` : '' }))
    ];
    const rowsToUse = rows.length ? rows : fallbackBeds;
    const beds = rowsToUse.map(row => {
      const id = row.bed_number || row.id;
      const ward = row.ward || 'general';
      const status = row.status
        ? row.status
        : row.is_occupied !== undefined
          ? (row.is_occupied ? 'occupied' : 'available')
          : 'available';
      const patient = row.patient || row.patient_id || '';
      return {
        id,
        ward,
        status,
        patient: status === 'occupied' ? patient : ''
      };
    });
    const stats = beds.reduce((acc, bed) => {
      acc.total += 1;
      acc[bed.status] = (acc[bed.status] || 0) + 1;
      return acc;
    }, { total: 0, available: 0, occupied: 0, cleaning: 0 });
    res.json({ beds, stats });
  } catch (err) {
    console.error('Error fetching beds:', err.message);
    res.status(500).json({ error: 'Failed to fetch beds.' });
  }
});

// Update bed occupancy (staff)
app.put('/api/beds/:id', async (req, res) => {
  const bedId = req.params.id;
  const { status, patient } = req.body;
  try {
    const [cols] = await pool.query('SHOW COLUMNS FROM beds');
    const fields = cols.map(col => col.Field);
    if (fields.includes('status') && fields.includes('patient')) {
      await pool.query(
        'UPDATE beds SET status = ?, patient = ? WHERE id = ?',
        [status, status === 'occupied' ? patient : '', bedId]
      );
    } else if (fields.includes('is_occupied') && fields.includes('patient_id')) {
      await pool.query(
        'UPDATE beds SET is_occupied = ?, patient_id = ? WHERE bed_number = ? OR id = ?',
        [status === 'occupied' ? 1 : 0, status === 'occupied' ? patient : null, bedId, bedId]
      );
    } else {
      await pool.query(
        'UPDATE beds SET patient = ? WHERE id = ? OR bed_number = ?',
        [status === 'occupied' ? patient : '', bedId, bedId]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Error updating bed:', err.message);
    res.status(500).json({ error: 'Failed to update bed.' });
  }
});
