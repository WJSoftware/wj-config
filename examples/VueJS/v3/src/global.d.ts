import type { EnvTraits } from './env-traits.js';
declare global {
    interface Window {
        env: {
            APP_ENV: string;
            ENV_TRAITS: EnvTraits;
        };
    }
}

