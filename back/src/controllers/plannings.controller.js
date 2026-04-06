const { pool } = require('../db/pool');

const listPlannings = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, pr.title AS project_title,
        s.nom AS student_nom, s.prenom AS student_prenom
       FROM plannings p
       LEFT JOIN projects pr ON pr.id = p.project_id
       LEFT JOIN students s ON s.id = p.student_id
       ORDER BY p.date DESC, p.time DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getPlanning = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM plannings WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Planning not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createPlanning = async (req, res) => {
  try {
    const { title, studentId, projectId, date, time, location, status } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO plannings (title, student_id, project_id, date, time, location, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, studentId ?? null, projectId ?? null, date, time, location, status]
    );

    res.status(201).json({ id: result.insertId, message: 'Planning created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updatePlanning = async (req, res) => {
  try {
    const { title, studentId, projectId, date, time, location, status } = req.body;

    const [result] = await pool.execute(
      'UPDATE plannings SET title = ?, student_id = ?, project_id = ?, date = ?, time = ?, location = ?, status = ? WHERE id = ?',
      [title, studentId ?? null, projectId ?? null, date, time, location, status, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Planning not found' });
    res.json({ id: req.params.id, message: 'Planning updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deletePlanning = async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM plannings WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Planning not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { listPlannings, getPlanning, createPlanning, updatePlanning, deletePlanning };