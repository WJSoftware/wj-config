# NodeJS + Express + wj-config

This is an example Express server in NodeJS in all TypeScript.  It requires a Node version capable of running TypeScript, such as v24 or later.

## Running the Example

The repository's root `.vscode/launch.json` file contains the configuration needed to run this project in debug mode, meaning breakpoints can be set and variables can be watched as per usual.  The configuration name is **Launch Express Example v3**.  Select it in VS Code's debugger before starting the debugger.

## Testing the Server

Use Bruno, Postman or an equivalent tester to hit these endpoints:

- `/config`:  Returns the configuration produced by `wj-config` in the `config.ts` module.
- `/flags/{country code}`:  Returns either a PNG or SVG flag for the country specified by the 2-letter code in the URL.
- `/people`:  Returns an array of data from the Mockaroo website (mocked data).

Furthermore, modify the environment variables `NODE_ENV` and `ENV_TRAITS` in `launch.json` for the **Launch Express Example v3** configuration to see how the configuration package responds altering both runtime behavior and initial configuration.  For example, setting `ENV_TRAITS` to 1 returns SVG flags, while setting it to 2 returns PNG flags of a fixed size.
