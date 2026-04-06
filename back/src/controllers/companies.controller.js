const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/pool');

const listCompanies = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM companies ORDER BY name');
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
};

const getCompany = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM companies WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Company not found' });
    }
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
};

const createCompany = async (req, res, next) => {
  try {
    const id = uuidv4();
    const { name, sector, address, phone, email, supervisor } = req.body;

    await pool.execute(
      'INSERT INTO companies (id, name, sector, address, phone, email, supervisor) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, name, sector, address, phone, email, supervisor]
    );

    return res.status(201).json({ id, ...req.body });
  } catch (err) {
    return next(err);
  }
};

const updateCompany = async (req, res, next) => {
  try {
    const { name, sector, address, phone, email, supervisor } = req.body;

    const [result] = await pool.execute(
      'UPDATE companies SET name = ?, sector = ?, address = ?, phone = ?, email = ?, supervisor = ? WHERE id = ?',
      [name, sector, address, phone, email, supervisor, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Company not found' });
    }

    return res.json({ id: req.params.id, ...req.body });
  } catch (err) {
    return next(err);
  }
};

const deleteCompany = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM companies WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Company not found' });
    }

    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listCompanies,
  getCompany,
  createCompany,
  updateCompany,
  deleteCompany
};
