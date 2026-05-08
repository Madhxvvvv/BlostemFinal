import express from 'express';
import cors from 'cors';
import { timer } from './middleware/timer.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
 //import generateRoute from './routes/generate.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(timer);

app.use('/api', routes);
 // app.use('/api/generate', generateRoute);

// Catch-all 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use(errorHandler);

export default app;