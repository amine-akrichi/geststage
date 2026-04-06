const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/pool');

// Generate project code: IDyyPFEnnn (e.g., ID26PFE002)
const generateProjectCode = async () => {
  const year = new Date().getFullYear().toString().slice(-2);
  // Find the highest existing project number for this year
  const [rows] = await pool.execute(
    "SELECT code FROM projects WHERE code LIKE 'ID" + year + "PFE%'"
  );
  let maxNum = 0;
  for (const row of rows) {
    const match = row.code.match(/ID\d{2}PFE(\d{3})/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return `ID${year}PFE${String(maxNum + 1).padStart(3, '0')}`;
};

const listProjects = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS company_name,
        s1.nom AS student1_nom, s1.prenom AS student1_prenom,
        s2.nom AS student2_nom, s2.prenom AS student2_prenom
       FROM projects p
       LEFT JOIN companies c ON c.id = p.company_id
       LEFT JOIN students s1 ON s1.id = p.student1_id
       LEFT JOIN students s2 ON s2.id = p.student2_id
       ORDER BY p.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProject = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createProject = async (req, res) => {
  try {
    const id = uuidv4();
    const code = await generateProjectCode();
    
    const {
      title, description, theme, durationStart, durationEnd,
      supervisorProName, supervisorProPhone, supervisorProEmail,
      supervisorAcadName, supervisorAcadPhone, supervisorAcadEmail,
      supervisorAcad2Name, supervisorAcad2Phone, supervisorAcad2Email,
      student1Id, student2Id, isBinome, projectType, companyId
    } = req.body;

    const rapportPath = req.file ? req.file.filename : (req.body.rapportPath ?? null);

    await pool.execute(
      `INSERT INTO projects (
        id, code, title, description, theme, duration_start, duration_end,
        supervisor_pro_name, supervisor_pro_phone, supervisor_pro_email,
        supervisor_acad_name, supervisor_acad_phone, supervisor_acad_email,
        supervisor_acad2_name, supervisor_acad2_phone, supervisor_acad2_email,
        student1_id, student2_id, is_binome, project_type, company_id, rapport_path
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, code, title, description, theme, durationStart, durationEnd,
        supervisorProName, supervisorProPhone, supervisorProEmail,
        supervisorAcadName, supervisorAcadPhone, supervisorAcadEmail,
        supervisorAcad2Name, supervisorAcad2Phone, supervisorAcad2Email,
        student1Id, student2Id ?? null, Boolean(isBinome), projectType,
        companyId ?? null, rapportPath
      ]
    );

    res.status(201).json({ id, code, message: 'Project created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const {
      title, description, theme, durationStart, durationEnd,
      supervisorProName, supervisorProPhone, supervisorProEmail,
      supervisorAcadName, supervisorAcadPhone, supervisorAcadEmail,
      supervisorAcad2Name, supervisorAcad2Phone, supervisorAcad2Email,
      student1Id, student2Id, isBinome, projectType, companyId
    } = req.body;

    const rapportPath = req.file ? req.file.filename : (req.body.rapportPath ?? null);

    const [result] = await pool.execute(
      `UPDATE projects SET
        title = ?, description = ?, theme = ?, duration_start = ?, duration_end = ?,
        supervisor_pro_name = ?, supervisor_pro_phone = ?, supervisor_pro_email = ?,
        supervisor_acad_name = ?, supervisor_acad_phone = ?, supervisor_acad_email = ?,
        supervisor_acad2_name = ?, supervisor_acad2_phone = ?, supervisor_acad2_email = ?,
        student1_id = ?, student2_id = ?, is_binome = ?, project_type = ?, company_id = ?, rapport_path = ?
       WHERE id = ?`,
      [
        title, description, theme, durationStart, durationEnd,
        supervisorProName, supervisorProPhone, supervisorProEmail,
        supervisorAcadName, supervisorAcadPhone, supervisorAcadEmail,
        supervisorAcad2Name, supervisorAcad2Phone, supervisorAcad2Email,
        student1Id, student2Id ?? null, Boolean(isBinome), projectType,
        companyId ?? null, rapportPath, req.params.id
      ]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Project not found' });
    res.json({ id: req.params.id, message: 'Project updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM projects WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Project not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { listProjects, getProject, createProject, updateProject, deleteProject };