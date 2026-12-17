import config from "../config.js";
import { DrFetch } from "dr-fetch";

const fetcher = new DrFetch();

// A single country record for the countries.dev API.
// See https://countries.dev/docs/api/countries.  This property list is incomplete.
type CountryRecord = {
    name: string;
    alpha2Code: string;
    alpha3Code: string;
    capital: string;
    region: string;
    subregion: string;
    population: number;
}

export default async function (countryCodes: string[]) {
    const codes = countryCodes.join(',');
    console.log('%s', codes);
    const response = await fetcher
        .for<200, CountryRecord[]>()
        .fetch(config.api.countries.all());
    if (response.ok) {
        return response.body.reduce((acc, country) => {
            if (countryCodes.includes(country.alpha2Code)) {
                acc.set(country.alpha2Code, country.name);
            }
            return acc;
        }, new Map<string, string>());
    }
    return new Map<string, string>();
};
