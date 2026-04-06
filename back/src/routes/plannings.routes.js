const express = require('express');
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const {
  listPlannings,
  getPlanning,
  createPlanning,
  updatePlanning,
  deletePlanning
} = require('../controllers/plannings.controller');

const planningsRouter = express.Router();

const planningSchema = Joi.object({
  title: Joi.string().required(),
  studentId: Joi.string().allow(null, ''),
  projectId: Joi.string().allow(null, ''),
  date: Joi.date().required(),
  time: Joi.string().required(),
  location: Joi.string().required(),
  status: Joi.string().valid('Planifie', 'Confirme', 'Termine').required()
});

planningsRouter.use(authRequired);
planningsRouter.get('/', listPlannings);
planningsRouter.get('/:id', getPlanning);
planningsRouter.post('/', validate(planningSchema), createPlanning);
planningsRouter.put('/:id', validate(planningSchema), updatePlanning);
planningsRouter.delete('/:id', deletePlanning);

module.exports = { planningsRouter };