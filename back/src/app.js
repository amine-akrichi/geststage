require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const { config } = require('./config/env');
const { authRouter } = require('./routes/auth.routes');
const { companiesRouter } = require('./routes/companies.routes');
const { studentsRouter } = require('./routes/students.routes');
const { projectsRouter } = require('./routes/projects.routes');
const { planningsRouter } = require('./routes/plannings.routes');
const { usersRouter } = require('./routes/users.routes');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false })); // Allow loading PDFs cross-origin
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const corsOptions = config.corsOrigin === '*'
  ? { origin: '*' }
  : { origin: config.corsOrigin, credentials: true };

app.use(cors(corsOptions));
app.use(morgan('dev'));

// Serve securely uploaded attachments
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/students', studentsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/plannings', planningsRouter);
app.use('/api/users', usersRouter);

app.use((err, req, res, next) => {
  const status = err.statusCode ?? 500;
  res.status(status).json({
    message: err.message ?? 'Server error'
  });
});

module.exports = { app };
