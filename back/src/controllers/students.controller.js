const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/pool');

const listStudents = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM students ORDER BY nom, prenom');
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
};

const getStudent = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
};

const createStudent = async (req, res, next) => {
  try {
    const id = uuidv4();
    const { matricule, nom, prenom, email, telephone, niveau } = req.body;

    await pool.execute(
      'INSERT INTO students (id, matricule, nom, prenom, email, telephone, niveau) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, matricule, nom, prenom, email, telephone, niveau]
    );

    return res.status(201).json({ id, ...req.body });
  } catch (err) {
    return next(err);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const { matricule, nom, prenom, email, telephone, niveau } = req.body;

    const [result] = await pool.execute(
      'UPDATE students SET matricule = ?, nom = ?, prenom = ?, email = ?, telephone = ?, niveau = ? WHERE id = ?',
      [matricule, nom, prenom, email, telephone, niveau, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.json({ id: req.params.id, ...req.body });
  } catch (err) {
    return next(err);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent
};
