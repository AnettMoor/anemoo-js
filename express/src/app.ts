//define Express app

import express from 'express';
import cors from 'cors';
//import router instances, each defining a group of related endpoints
import accountRouter from './routes/account.js';
import todoCategoriesRouter from './routes/todoCategories.js';
import todoTasksRouter from './routes/todoTasks.js';
import todoPrioritiesRouter from './routes/todoPriorities.js';
import { authenticate } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';

//create an application instance, object where all routes and middleware is registered
//not listening to any port yet-that happens in index.ts
const app = express();

// Logging middleware — runs for every request
app.use((req, res, next) => {
  const start = Date.now(); //record request timestamp
  res.on('finish', () => { //runs after response is sent to client
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.url} ${res.statusCode} ${ms}ms`);
  });
  next(); //pass control to next middleware in pipeline, without this, 
});

// built in middleware - parse json body into js object, store result in req.body
//without it, req body is always undefined
app.use(express.json({ limit: '1mb' }));

// cors middleware - allow cross-origin requests from frontend app running on different port
//read req.headers.origin - add cors headers to res
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
  credentials: true, //ok to send cookies and auth headers with cross-origin requests
}));

//serve files from public directory as assets, e.g. index.html, css, js, images
app.use(express.static('public'));

// Public routes
// mount accountrouter at path '/api/v1/account'
// routes inside router define relative paths -nt login tuleb POST /api/v1/account/Login
app.use('/api/v1/account', accountRouter);

// Protected routes - autheticate middleware added
//authenticate passed as second argument, authenticate() middleware runs before any route handler in these routers
//if jwt is invalid or missing, 401 is sent and the router is never reached
app.use('/api/v1/TodoCategories', authenticate, todoCategoriesRouter);
app.use('/api/v1/TodoTasks', authenticate, todoTasksRouter);
app.use('/api/v1/TodoPriorities', authenticate, todoPrioritiesRouter);

// JSON 404 for unmatched API routes (before error handler)
// 404 called only if no previous route matched
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

//register errorhandler as last middleware
//express recognises it as error handler because it has 4 parameters (err, req, res, next)
app.use(errorHandler);

//export the app instance for use in index.ts and tests
export default app;
