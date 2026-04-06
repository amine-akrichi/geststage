const express = require('express');
const Joi = require('joi');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const {
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject
} = require('../controllers/projects.controller');

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'rapport-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

const projectsRouter = express.Router();

const projectSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  theme: Joi.string().required(),
  durationStart: Joi.date().required(),
  durationEnd: Joi.date().required(),
  supervisorProName: Joi.string().required(),
  supervisorProPhone: Joi.string().required(),
  supervisorProEmail: Joi.string().email().required(),
  supervisorAcadName: Joi.string().required(),
  supervisorAcadPhone: Joi.string().required(),
  supervisorAcadEmail: Joi.string().email().required(),
  supervisorAcad2Name: Joi.string().allow('', null).optional(),
  supervisorAcad2Phone: Joi.string().allow('', null).optional(),
  supervisorAcad2Email: Joi.string().email().allow('', null).optional(),
  student1Id: Joi.string().required(),
  student2Id: Joi.string().allow(null, ''),
  isBinome: Joi.boolean().required(),
  projectType: Joi.string().valid('licence', 'mastere').required(),
  companyId: Joi.string().allow(null, ''),
  rapportPath: Joi.string().allow(null, '')
});

projectsRouter.use(authRequired);
projectsRouter.get('/', listProjects);
projectsRouter.get('/:id', getProject);

// For project creation/update, we need to handle FormData parsing first
// Then we re-assign the parsed JSON body fields to req.body so Joi can cleanly validate them!
const parseProjectBody = (req, res, next) => {
  if (req.body.projectData) {
    try {
      req.body = JSON.parse(req.body.projectData);
    } catch (e) {
      return res.status(400).json({ message: 'Invalid projectData JSON format' });
    }
  }
  next();
};

projectsRouter.post('/', upload.single('rapport'), parseProjectBody, validate(projectSchema), createProject);
projectsRouter.put('/:id', upload.single('rapport'), parseProjectBody, validate(projectSchema), updateProject);
projectsRouter.delete('/:id', deleteProject);

module.exports = { projectsRouter };
