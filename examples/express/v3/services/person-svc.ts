import { DrFetch, setHeaders } from 'dr-fetch';
import type { Person, SvcResult } from '../types.ts';
import createLogger from '../log-factory.ts';
import config from '../config.ts';

export default class PersonSvc {
    #log = createLogger('PersonSvc');
    #fetcher = new DrFetch((url, init) => {
        init ??= {};
        setHeaders(init, {
            'x-api-key': config.api.options.mockaroo.key
        });
        return fetch(url, init);
    })
        .for<200, Person[]>()
        ;
    
    constructor() {
        this.#log.info('PersonSvc initialized.');
    }

    async getAll(): Promise<SvcResult<Person[]>> {
        const response = await this.#fetcher.get(config.api.mockaroo.person.all());
        if (!response.ok) {
            this.#log.error('Failed to get persons. Status: {Status}', response.status);
            return {
                success: false,
                error: new Error(`Failed to get persons. Status: ${response.status}`)
            };
        }
        return {
            success: true,
            data: response.body
        }
    }
}