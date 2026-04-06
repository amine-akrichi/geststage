const express = require('express');
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const { register, login, refresh, logout, me } = require('../controllers/auth.controller');

const authRouter = express.Router();

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  nom: Joi.string().required(),
  prenom: Joi.string().required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required()
});

const logoutSchema = Joi.object({
  refreshToken: Joi.string().required()
});

authRouter.post('/register', validate(registerSchema), register);
authRouter.post('/login', validate(loginSchema), login);
authRouter.post('/refresh', validate(refreshSchema), refresh);
authRouter.post('/logout', validate(logoutSchema), logout);
authRouter.get('/me', authRequired, me);

module.exports = { authRouter };
