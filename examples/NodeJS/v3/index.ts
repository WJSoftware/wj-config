import logger from './logger.ts';
import config from './config.ts';
import drawArt from './draw-art.ts';
import type { ConfigurationValue } from 'wj-config';
import { getAllPeople } from './services/person-service.ts';
import { searchCountries } from './services/country-service.ts';


function printUrls(ws: Record<string, any>, baseName: string) {
    const result = {} as Record<string, ConfigurationValue>;
    for (const key in ws) {
        if (typeof ws[key] === 'function' && key !== 'buildUrl' && key !== '_rootPath') {
            result[`${String(baseName)}:${key}`] = ws[key]();
        }
    }
    console.table(result);
}

await drawArt();
// Surprisingly, we need to await the logger or the line appears after the console output.
// It might be an issue with the serilogger package.
await logger.debug('About to enumerate the different configuration sections...');
for (const [k, v] of Object.entries(config)) {
    console.info('Configuration %s', k);
    console.table(v);
}
type X = typeof config.ws;
await logger.info('About to enumerate the different web services values...');
for (const key in config.ws) {
    const k = key as keyof typeof config.ws;
    printUrls(config.ws[k], k);
}
await logger.warn('About to enumerate all environments...');
for (const env of config.environment.all) {
    console.info('%s environment: %s', env, config.environment[`is${env}`]());
}

// Data fetching
const allPeople = await getAllPeople();
if (config.app.outputPeople) {
    console.info(JSON.stringify(allPeople, null, 2));
}
const countryStats = allPeople.reduce((acc, person) => {
    acc[person.country_code] = acc[person.country_code] ?? { count: 0, name: '' };
    acc[person.country_code]!.count += 1;
    return acc;
}, {} as Record<string, {
    count: number;
    name: string;
}>);
const countries = await searchCountries(Object.keys(countryStats));
for (const code in countryStats) {
    countryStats[code]!.name = countries[code] ?? '';
}
console.table(countryStats);

await logger.info('The End.');
