import wjConfig, { buildEnvironment, EnvironmentDefinition, type RouteReplacementArg } from "wj-config";
import mainConfig from './config.json' with { type: 'json' };
import envTraits from './env-traits.ts';
import loadFile from './load-file.ts';

const environments = [
    'Development',
    'PreProduction',
    'Production'
] as const;
type Environment = (typeof environments)[number];

const envDef = new EnvironmentDefinition(process.env.NODE_ENV as Environment, parseInt(process.env.ENV_TRAITS || '0'));
const env = buildEnvironment(environments, envDef);

const config = await wjConfig()
    .addObject(mainConfig).name('Main')
    .includeEnvironment(env)
    .addPerEnvironment((b, e) => (b.addJson(async () => (await loadFile(`./config.${e}.json`, false)) ?? '{}'), true))
    .addObject(async () => (await import('./config.png.json', {
        with: {
            type: 'json'
        }
    })).default).name('Png')
    .whenAllTraits(envTraits.PngFlags)
    .addObject(async () => (await import('./config.svg.json', {
        with: {
            type: 'json'
        }
    })).default).name('Svg')
    .whenAllTraits(envTraits.SvgFlags)
    .addEnvironment(process.env)
    .createUrlFunctions('api')
    /*
    We use postMerge() to modify the configuration after all other sources have been merged.

    In this case, requesting flags in PNG format require a size, but we don't want the router code
    to be aware of this nuance.  We want to isolate configuration changes.  Therefore, we code a
    modified URL-building function that takes care of the size route value and delegates other
    route values to the original function and original parameter.
    */
    .postMerge((config) => {
        if (env.hasTraits(envTraits.PngFlags)) {
            const orig = config.api.flags.flag;
            config.api.flags.flag = (routeValues?: RouteReplacementArg) => {
                let arrIndex = 0;
                return orig((val) => {
                    if (val === 'size') {
                        return config.api.options.flags.size;
                    }
                    else {
                        if (typeof routeValues === 'function') {
                            return routeValues(val);
                        }
                        if (Array.isArray(routeValues)) {
                            return routeValues[arrIndex++];
                        }
                        return routeValues?.[val];
                    }
                });
            };
        }
        return config;
    })
    .build(env.isDevelopment());

export default config;
