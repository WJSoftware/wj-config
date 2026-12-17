import config from '../config.ts';
import createLogger from '../log-factory.ts';
import { DrFetch } from 'dr-fetch';
import { serviceResult } from './utils.ts';

export default class FlagService {
    #log = createLogger('FlagService');
    #stats: Record<string, number> = {};
    #fetcher = new DrFetch()
        .for<200, ArrayBuffer>()
        .withProcessor(config.api.options.flags.mimeType, (r) => r.arrayBuffer())
        ;

    constructor() {
        this.#log.debug('FlagService initialized.');
        this.#stats = {};
    }

    async get(code: string) {
        this.#log.debug('Getting flag for code: {Code}', code);
        const response = await this.#fetcher.get(config.api.flags.flag(() => code));
        if (response.ok) {
            this.#stats[code] = (this.#stats[code] || 0) + 1;
            return serviceResult({
                type: config.api.options.flags.mimeType,
                data: response.body
            });
        }
        else {
            this.#log.error('Failed to get flag for code: {Code}.  Status: {Status}', code, response.status);
            return serviceResult(new Error(`Failed to get flag for code: ${code}. Status: ${response.status}`));
        }
    }
    get stats() {
        return this.#stats;
    }
}
