import type { ErrorRequestHandler } from "express";
import config from './config.ts';
import createLogger from './log-factory.ts';
import express from "express";
import flagsRouter from './routers/flag-router.ts';
import configRouter from './routers/config-router.ts';
import personRouter from "./routers/person-router.ts";

const log = createLogger('App');
const app = express();
app.use((req, res, next) => {
    log.debug('Incoming request: {Method} {Url}', req.method, req.url);
    next();
});

app
    .use(express.json())
    .use(express.urlencoded({ extended: false }))
    .use(express.static('public'))
    ;

app.use('/config', configRouter);
app.use('/flags', flagsRouter);
app.use('/people', personRouter);

// Error handler middleware
const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
    log.error('Error occurred: {Error}', err);
    res
        .status(err.status || 500)
        .send(config.environment.isProduction() ? { success: false, message: err.message } : err);
};
app.use(errorHandler);
export default app;
