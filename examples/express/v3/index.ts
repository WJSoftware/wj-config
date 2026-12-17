import config from './config.ts';
import createLogger from './log-factory.ts';
import app from './app.ts';

const log = createLogger();
app.listen(config.appSettings.port, (error) => {
    if (error) {
        log.error('Failed to start server: {Error}', error.message);
        if (!config.environment.isProduction()) {
            log.verbose('If port {Port} is already in use, try changing it in the configuration.', config.appSettings.port);
        }
        return;
    }
    log.info(`${config.appSettings.title} is running on port ${config.appSettings.port}`);
});
