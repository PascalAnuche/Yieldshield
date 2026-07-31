/**
 * API router assembly. Mounts each resource group under /api/v1. The webhook router is mounted
 * separately in app.ts because it requires the raw request body (no JSON parsing).
 */

import { Router } from 'express';

import authRouter from './auth/auth.route';
import chatRouter from './chat/chat.route';
import diagnosisRouter from './diagnosis/diagnosis.route';
import filesRouter from './files/files.route';
import notificationsRouter from './notifications/notifications.route';
import paymentsRouter from './payments/payments.route';
import remindersRouter from './reminders/reminders.route';
import usersRouter from './users/users.route';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/diagnoses', diagnosisRouter);
apiRouter.use('/files', filesRouter);
apiRouter.use('/chat', chatRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/reminders', remindersRouter);
apiRouter.use('/payments', paymentsRouter);

export default apiRouter;
