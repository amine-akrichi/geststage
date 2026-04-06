const express = require('express');
const Joi = require('joi');
const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const {
  listMeetings,
  getMeeting,
  createMeeting,
  updateMeeting,
  deleteMeeting
} = require('../controllers/meetings.controller');

const meetingsRouter = express.Router();

const meetingSchema = Joi.object({
  title: Joi.string().required(),
  studentId: Joi.string().allow(null, ''),
  projectId: Joi.string().allow(null, ''),
  date: Joi.date().required(),
  time: Joi.string().required(),
  location: Joi.string().required(),
  status: Joi.string().valid('Planifie', 'Confirme', 'Termine').required()
});

meetingsRouter.use(authRequired);
meetingsRouter.get('/', listMeetings);
meetingsRouter.get('/:id', getMeeting);
meetingsRouter.post('/', validate(meetingSchema), createMeeting);
meetingsRouter.put('/:id', validate(meetingSchema), updateMeeting);
meetingsRouter.delete('/:id', deleteMeeting);

module.exports = { meetingsRouter };
