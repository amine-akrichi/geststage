const express = require('express');
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const {
  listCompanies,
  getCompany,
  createCompany,
  updateCompany,
  deleteCompany
} = require('../controllers/companies.controller');

const companiesRouter = express.Router();

const companySchema = Joi.object({
  name: Joi.string().required(),
  sector: Joi.string().required(),
  address: Joi.string().required(),
  phone: Joi.string().required(),
  email: Joi.string().email().required(),
  supervisor: Joi.string().required()
});

companiesRouter.use(authRequired);
companiesRouter.get('/', listCompanies);
companiesRouter.get('/:id', getCompany);
companiesRouter.post('/', validate(companySchema), createCompany);
companiesRouter.put('/:id', validate(companySchema), updateCompany);
companiesRouter.delete('/:id', deleteCompany);

module.exports = { companiesRouter };
