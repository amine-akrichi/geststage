const express = require('express');
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent
} = require('../controllers/students.controller');

const studentsRouter = express.Router();

const studentSchema = Joi.object({
  matricule: Joi.string().required(),
  nom: Joi.string().required(),
  prenom: Joi.string().required(),
  email: Joi.string().email().required(),
  telephone: Joi.string().required(),
  niveau: Joi.string().valid('Licence', 'Mastere').required()
});

studentsRouter.use(authRequired);
studentsRouter.get('/', listStudents);
studentsRouter.get('/:id', getStudent);
studentsRouter.post('/', validate(studentSchema), createStudent);
studentsRouter.put('/:id', validate(studentSchema), updateStudent);
studentsRouter.delete('/:id', deleteStudent);

module.exports = { studentsRouter };
