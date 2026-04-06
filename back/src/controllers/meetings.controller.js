const { pool } = require('../db/pool');

const listMeetings = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT m.*, p.title AS project_title,
        s.nom AS student_nom, s.prenom AS student_prenom
       FROM meetings m
       LEFT JOIN projects p ON p.id = m.project_id
       LEFT JOIN students s ON s.id = m.student_id
       ORDER BY m.date DESC, m.time DESC`
    );

    return res.json(rows);
  } catch (err) {
    return next(err);
  }
};

const getMeeting = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM meetings WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
};

const createMeeting = async (req, res, next) => {
  try {
    const { title, studentId, projectId, date, time, location, status } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO meetings (title, student_id, project_id, date, time, location, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, studentId ?? null, projectId ?? null, date, time, location, status]
    );

    return res.status(201).json({ id: result.insertId, ...req.body });
  } catch (err) {
    return next(err);
  }
};

const updateMeeting = async (req, res, next) => {
  try {
    const { title, studentId, projectId, date, time, location, status } = req.body;

    const [result] = await pool.execute(
      'UPDATE meetings SET title = ?, student_id = ?, project_id = ?, date = ?, time = ?, location = ?, status = ? WHERE id = ?',
      [title, studentId ?? null, projectId ?? null, date, time, location, status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    return res.json({ id: Number(req.params.id), ...req.body });
  } catch (err) {
    return next(err);
  }
};

const deleteMeeting = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM meetings WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listMeetings,
  getMeeting,
  createMeeting,
  updateMeeting,
  deleteMeeting
};
