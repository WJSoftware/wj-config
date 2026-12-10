import logger from '../logger.ts';
import config from '../config.ts';
import { DrFetch, setHeaders, type FetchFnUrl, type FetchFnInit } from 'dr-fetch';

function fetchPeople(url: FetchFnUrl, init?: FetchFnInit) {
    init ??= {};
    setHeaders(init, {
        'x-api-key': config.ws.opts.key
    });
    return fetch(url, init);
}

const fetcher = new DrFetch(fetchPeople);

type Person = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    gender: string;
    birth_date: string;
    country_code: string;
}

export async function getAllPeople() {
    const url = config.ws.people.all();
    await logger.debug(`Fetching people from {Url}`, url);
    const response = await fetcher
        .for<200, Person[]>()
        .get(url);
    await logger.debug(`Received response with status {Status}`, response.status);
    if (response.ok) {
        await logger.debug(`People count: {Count}`, response.body.length);
        return response.body;
    }
    await logger.debug('Returning empty list of people.');
    return [];
}
