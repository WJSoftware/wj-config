import express from 'express';
import config from '../config.ts';
import createLogger from '../log-factory.ts';

const log = createLogger('ConfigRouter');

function isObject(value: unknown): value is Record<string, any> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getSerializableConfig(obj: Record<string, any>) {
    const c = {} as Record<string, any>;
    for (const key in obj) {
        if (isObject(obj[key]) && key !== 'environment') {
            log.debug('Serializing nested configuration for key: {Key}', key);
            c[key] = getSerializableConfig(obj[key]);
            continue;
        }
        if (typeof obj[key] === 'function') {
            c[key] = obj[key]();
            continue;
        }
        c[key] = obj[key];
    }
    return c;
}

const router = express.Router();

router.get('/', (req, res) => {
    res.json(getSerializableConfig(config));
});

export default router;
