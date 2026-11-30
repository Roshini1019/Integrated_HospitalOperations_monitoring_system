USE govhealth_db;

-- 1. Drop existing beds table to recreate with VARCHAR id matching frontend
DROP TABLE IF EXISTS beds;

CREATE TABLE beds (
    id VARCHAR(50) PRIMARY KEY,
    ward VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    patient VARCHAR(100) DEFAULT NULL
);

-- 2. Populate beds with exact frontend representation
INSERT INTO beds (id, ward, status, patient) VALUES
('ICU-1', 'icu', 'occupied', 'Patient 101'),
('ICU-2', 'icu', 'occupied', 'Patient 102'),
('ICU-3', 'icu', 'occupied', 'Patient 103'),
('ICU-4', 'icu', 'occupied', 'Patient 104'),
('ICU-5', 'icu', 'occupied', 'Patient 105'),
('ICU-6', 'icu', 'occupied', 'Patient 106'),
('ICU-7', 'icu', 'occupied', 'Patient 107'),
('ICU-8', 'icu', 'occupied', 'Patient 108'),
('ICU-9', 'icu', 'cleaning', ''),
('ICU-10', 'icu', 'available', ''),
('ICU-11', 'icu', 'available', ''),
('ICU-12', 'icu', 'available', ''),
('GEN-1', 'general', 'occupied', 'Patient 201'),
('GEN-2', 'general', 'occupied', 'Patient 202'),
('GEN-3', 'general', 'occupied', 'Patient 203'),
('GEN-4', 'general', 'occupied', 'Patient 204'),
('GEN-5', 'general', 'occupied', 'Patient 205'),
('GEN-6', 'general', 'occupied', 'Patient 206'),
('GEN-7', 'general', 'occupied', 'Patient 207'),
('GEN-8', 'general', 'occupied', 'Patient 208'),
('GEN-9', 'general', 'occupied', 'Patient 209'),
('GEN-10', 'general', 'occupied', 'Patient 210'),
('GEN-11', 'general', 'occupied', 'Patient 211'),
('GEN-12', 'general', 'occupied', 'Patient 212'),
('GEN-13', 'general', 'occupied', 'Patient 213'),
('GEN-14', 'general', 'occupied', 'Patient 214'),
('GEN-15', 'general', 'occupied', 'Patient 215'),
('GEN-16', 'general', 'cleaning', ''),
('GEN-17', 'general', 'cleaning', ''),
('GEN-18', 'general', 'cleaning', ''),
('GEN-19', 'general', 'available', ''),
('GEN-20', 'general', 'available', ''),
('GEN-21', 'general', 'available', ''),
('GEN-22', 'general', 'available', ''),
('GEN-23', 'general', 'available', ''),
('GEN-24', 'general', 'available', '');

-- 3. Add vitals columns to appointments table and make doctor_id nullable
ALTER TABLE appointments MODIFY doctor_id VARCHAR(50) NULL;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS weight VARCHAR(20) DEFAULT NULL;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS bp VARCHAR(20) DEFAULT NULL;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS spo2 VARCHAR(20) DEFAULT NULL;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS temperature VARCHAR(20) DEFAULT NULL;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS height VARCHAR(20) DEFAULT NULL;

-- 4. Re-seed new staff members with correct roles
INSERT INTO staff (id, name, password, role)
VALUES
('RECP-01', 'Receptionist Rita', 'password123', 'Receptionist'),
('NURSE-01', 'Nurse Priya', 'password123', 'Nurse'),
('STAFF-01', 'Ward Staff Amit', 'password123', 'Staff')
ON DUPLICATE KEY UPDATE 
name = VALUES(name), password = VALUES(password), role = VALUES(role);
