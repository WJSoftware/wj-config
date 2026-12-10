import loadFile from './load-file.ts';
import envTraits from './env-traits.ts';
import mainConfig from './config.json' with { type: 'json' };
import wjConfig, { buildEnvironment, EnvironmentDefinition } from 'wj-config';

const envs = [
    'PreProduction',
    'Production'
] as const;

type Environments = (typeof envs)[number];

const envDef = new EnvironmentDefinition(
    process.env.NODE_ENV as Environments,
    parseInt(process.env.ENV_TRAITS ?? '0')
);

const env = buildEnvironment(envs, envDef);

const config = await wjConfig()
    .addObject(mainConfig)
    .name('Main')
    .includeEnvironment(env)
    .addPerEnvironment((b, e) => (b.addJson(() => loadFile(`config.${e}.json`)), true))
    .addJson<{}>(() => loadFile('config.nonTTY.json'))
    .when(() => !process.stdout.isTTY)
    .addJson<{}>(() => loadFile('config.Amiga.json'))
    .whenAllTraits(envTraits.Amiga, 'Amiga Preference')
    .addJson<{}>(() => loadFile('config.Apple.json'))
    .whenAllTraits(envTraits.Apple, 'Apple Preference')
    .addEnvironment(process.env)
    .createUrlFunctions('ws')
    .build(true);

export default config;
