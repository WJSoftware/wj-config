# NodeJS Example for wj-config V3

This small NodeJS TypeScript application showcases the use of `wj-config` v3.  It demonstrates how data sources are added, can be conditioned and how environment variables can enter configuration data among a few other things.

One of those other things that is worth mentioning is the helpful URL-building functions created automatically from configuration data.  See the country and person service files under the `./services` folder.

## How to Run

The requirement is to set up the current environment name (PreProduction or Production) and the environment traits in the NodeJS environment object, `process.env`.  Do it any way you wish, but if you're using Visual Studio Code, the example is prepared to be run:  Run the debug configuration named **Launch NodeJS Example v3**.

The entire application has been written in TypeScript (who does JavaScript nowadays anyway) and therefore requires a modern NodeJS version capable of running TypeScript directly, such as Node v24 or better.

### Environment Variables

This JSON fragment was extracted from VS Code's `launch.json` file:

```json
"env": {
    "NODE_ENV": "PreProduction",
    "ENV_TRAITS": "1",
    "OPT_app__title": "Title set by Environment"
},
```

The first 2 are the required ones; the third one is optional and merely showcases how one can override any configuration value at any point in the configuration hierarchy using an environment variable.  This third variable is not required for successful execution of the example.
