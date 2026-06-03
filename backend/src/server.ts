import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth';
import { patientRouter } from './routes/patients';
import { planRouter } from './routes/plans';
import { taskRouter } from './routes/tasks';
import { surveyRouter } from './routes/surveys';
import { callRouter } from './routes/calls';
import { groupRouter } from './routes/groups';
import { educationRouter } from './routes/education';
import { statsRouter } from './routes/statistics';
import { integrationRouter } from './routes/integration';
import { formRouter } from './routes/forms';
import { diseaseRouter } from './routes/diseases';
import { authMiddleware } from './middleware/auth';

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/patients', authMiddleware, patientRouter);
app.use('/api/followup-plans', authMiddleware, planRouter);
app.use('/api/followup-tasks', authMiddleware, taskRouter);
app.use('/api/surveys', authMiddleware, surveyRouter);
app.use('/api/calls', authMiddleware, callRouter);
app.use('/api/groups', authMiddleware, groupRouter);
app.use('/api/education', authMiddleware, educationRouter);
app.use('/api/statistics', authMiddleware, statsRouter);
app.use('/api/integration', authMiddleware, integrationRouter);
app.use('/api/forms', authMiddleware, formRouter);
app.use('/api/diseases', authMiddleware, diseaseRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
