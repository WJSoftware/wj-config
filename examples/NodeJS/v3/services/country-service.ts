import config from '../config.ts';
import { DrFetch } from 'dr-fetch';
import logger from '../logger.ts';

const fetcher = new DrFetch();

type CountryRecord = {
    alpha2Code: string;
    name: string;
}

export async function searchCountries(codes: string[]) {
    const url = config.ws.countries.all();
    await logger.debug(`Fetching countries from {Url}`, url);
    const response = await fetcher
        .for<200, CountryRecord[]>()
        .get(url);
    await logger.debug(`Received response with status {Status}`, response.status);
    if (response.ok) {
        await logger.debug(`Country count: {Count}`, response.body.length);
        return response.body.reduce((acc, record) => {
            if (!codes.includes(record.alpha2Code)) {
                return acc;
            }
            acc[record.alpha2Code] = record.name;
            return acc;
        }, {} as Record<string, string>);
    }
    await logger.debug('Returning empty list of countries.');
    return {} as Record<string, string>;
}
