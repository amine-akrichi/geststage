const express = require('express');
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const {
    listUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser
} = require('../controllers/users.controller');

const usersRouter = express.Router();

const createUserSchema = Joi.object({
    nom: Joi.string().required(),
    prenom: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('admin', 'user', 'enseignant', 'etudiant').required()
}).unknown(true);

const updateUserSchema = Joi.object({
    nom: Joi.string().required(),
    prenom: Joi.string().required(),
    email: Joi.string().email().required(),
    role: Joi.string().valid('admin', 'user', 'enseignant', 'etudiant').required()
}).unknown(true);

usersRouter.use(authRequired);
usersRouter.get('/', listUsers);
usersRouter.get('/:id', getUser);
usersRouter.post('/', validate(createUserSchema), createUser);
usersRouter.put('/:id', validate(updateUserSchema), updateUser);
usersRouter.delete('/:id', deleteUser);

module.exports = { usersRouter };
