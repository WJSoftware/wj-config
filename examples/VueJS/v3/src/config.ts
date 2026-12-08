import wjConfig, { buildEnvironment, EnvironmentDefinition } from 'wj-config';
import mainConfig from './config.json';
import envTraits from './env-traits.js';

const envs = [
    'Development',
    'Test',
    'PreProduction',
    'Production'
] as const;
type Envs = (typeof envs)[number];

const { APP_ENV: currEnv, ENV_TRAITS: currTraits } = window.env;
const envDef = new EnvironmentDefinition(currEnv as Envs, currTraits);
const env = buildEnvironment(envs, envDef);
const config = await wjConfig()
    .addObject(mainConfig)
    .name('Main')
    .includeEnvironment(env)
    .addPerEnvironment<{}>((b, envName) => !!b.addFetched(`/config.${envName}.json`, false))
    .addFetched<{}>('/config.verbose.json', false)
    .name('Verbose')
    .whenAnyTrait(envTraits.VerboseLogging)
    .addFetched<{}>('/config.BasicCustomer.json')
    .name('Basic Customer')
    .addFetched<{}>('/config.PremiumCustomer.json')
    .name('Premium Customer')
    // Ensure premium customer configuration only applies in production environments.
    .whenAllTraits(envTraits.PremiumCustomer | envTraits.Production)
    .addFetched<{}>('/config.FlagPedia.json')
    .name('FlagPedia.net')
    .whenAllTraits(envTraits.FlagPedia)
    .createUrlFunctions("api")
    .build(true);

console.log('Config: %o', config);
export default config;
