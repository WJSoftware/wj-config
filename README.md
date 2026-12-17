<img src="./src/logo/logo-128.svg" alt="wj-config" />

# wj-config

[![NPM](https://img.shields.io/npm/v/wj-config?style=plastic)](https://www.npmjs.com/package/wj-config)
![Latest Release](https://img.shields.io/github/v/release/WJSoftware/wj-config?include_prereleases&sort=semver&style=plastic)
![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/WJSoftware/wj-config?style=plastic&color=violet)
![npm bundle size](https://img.shields.io/bundlephobia/min/wj-config?color=red&label=minified&style=plastic)

> JavaScript configuration module for **NodeJS** and **browser frameworks** that works like .Net configuration where 
> any number of data sources are merged, and environment variables can contribute/overwrite values by following a 
> naming convention.

[Full Documentation](https://github.com/WJSoftware/wj-config/wiki)

This is a configuration package that replaces all `.env` files in favor of `.json` files.  Environment files use a plain and very old data format.  JSON allows expressive configuration trees that are easier to maintain and reason about.

## Supported Versions

+ **Version 3** is the last one that disallows overriding a branch value (an object with values) with a leaf value (or scalar value, such as arrays, numbers, strings, etc.).
+ **Version 4** refines v3's TypeScript and allows overriding branches with leafs and vice versa.

## Data Sources

Anything can be a configuration data source.  The package provides 6 and developers can create their own:

1. Object
2. JSON string
3. Dictionary
4. Single value
5. Environment
6. Fetched data

## TypeScript Support

Adding configuration data sources automatically recalculates the final configuration type. See [this Wiki page](https://github.com/WJSoftware/wj-config/wiki/English__Theory__TypeScript-and-wj-config) for detailed information.

> A few data source `addXXX()` methods cannot infer types, so explicit typing might be required.

Read the list of tips at the end for a trick or two.

## How To Use

This configuration package can be used with any JavaScript/TypeScript runtime in existence so far, such as browsers like Chrome or Firefox, `Node`, `Bun` or `Deno`.

>  Minimum NodeJS version: ![NodeJS Minimum Version](https://img.shields.io/node/v/wj-config?style=social)

Start by writing a "base" JSON configuration file.  Add as many of the values that will be required, without regard of environment (pre-production, QA, production).  Don't worry about being correct for every environment, as that will be corrected easily with more data sources.

```json
{
  "appId": "my-app",
  "title": "My Application",
  "version": "1.0",
  "logging": {
    "level": "verbose"
  },
  "api": {
    "scheme": "https",
    "basePath": "/api",
    "users": {
      "basePath": "/users"
      "all": "",
      "single": "/{id}",
      "addresses": "/{id}/addresses"
    },
    "purchaseOrders": {
      "basePath": "/pos",
      "all": "",
      "single": "/{id}",
      "items": "/{id}/items"
    }
  },
  ... // etc.
}
```

> ℹ️ See [URL-Building Functions](#url-building-functions) for an explanation on how the `api` section of the config is used.

In short:  Add any and every value you want configured in a tree of your own liking.  Much better than plain `.env` files for sure.

Now create a `config.ts` module and import this base JSON file.  This action will also allow TypeScript to start inferring the final configuration object's shape:

```ts
// Base configuration:
import baseConfig from './config.base.json' with { type: 'json' };
// wj-config:
import wjConfig from 'wj-config';

const config = await wjConfig()
  .addObject(baseConfig)
  .build();

export default config;
```

Examine `config`.  Your IDE's Intellisense should be accurately predicting the configuration's type (the JSON tree).

Now we refine per-environment.

### Per-Environment Configuration

API servers change, keys change and several other things also change when moving an application between environments.  The base configuration is fixed with values that may need to be overridden depending on the environment.

We can write "partial" configuration files with just the overriding values.  We can skip what doesn't change.  This is `config.production.json`:

```json
{
  "logging": {
    "level": "info"
  }
}
```

This example only needs to override one value in the `logging` section of the configuration.  Now let's add it.

There are a few ways to add it.  The first one is simple but can be tedious, and is about adding the configs one by one while branching (using `if` or `switch`):

```ts
...
import productionConfig from './config.production.json' with { type: 'json' };

const builder = wjConfig()
  .addObject(baseConfig)
  ;

if (/* Check environment here */) {
  builder.addObject(prodConfig);
}

const config = await builder.build();

export default config;
```

Doing this is painful.  There are better ways if we tell `wj-config` (or, the builder) about our defined environments:

```ts
import baseConfig from './config.base.json' with { type: 'json' };
// Prod config
import productionConfig from './config.production.json' with { type: 'json' };
// Add more if needed for other environments
import xxxConfig from './config.xxx.json' with { type: 'json' };
import wjConfig, { buildEnvironment } from 'wj-config';

const envs = [
  "qa",
  "preProduction",
  "production"
] as const;
// Current environment in server projects usually come from process.env.NODE_ENV.
// For browser environments, this can come from an imported module or an
// `env` object defined globally.
const env = buildEnvironment(envs, process.env.NODE_ENV);

const config = await wjConfig()
  .addObject(baseConfig)
  // Tell the builder about the possible environments and the current one:
  .includeEnvironment(env)
  // Repeat these 2 lines for every additional environment
  .addObject(productionConfig)
  .forEnvironment('production')
  .build();

export default config;
```

Much better, but still painful.  There's a `addPerEnvironment()` builder method that can serve as shortcut if we can generalize the data source acquisition.  How?  Well, we could read files (in servers) or fetch (in browsers or servers) configuration JSON instead of statically importing JSON's.  This is also helpful in terms of performance because we can stop (statically) loading every environment configuration when we only need one:

```ts
import baseConfig from './config.base.json' with { type: 'json' };
import wjConfig, { buildEnvironment } from 'wj-config';
// For server environments; browsers should fetch instead.
import loadConfigFile from './my-utils.ts';

const envs = [
  "qa",
  "preProduction",
  "production"
] as const;
const env = buildEnvironment(envs, process.env.NODE_ENV);

const config = await wjConfig()
  .addObject(baseConfig)
  // Tell the builder about the possible environments and the current one:
  .includeEnvironment(env)
  // For servers we can read files:
  .addPerEnvironment((b, e) => (b.addJson(loadConfigFile(`config.${e}.json`)), true))
  // Or using fetched sources:
  .addPerEnvironment((b, e) => (b.addFetched(`/config/config.${e}.json`, false), true))
  .build();

export default config;
```

#### What's Happening Here

Because the builder knows the possible environments, its `addPerEnvironment()` method will invoke the provided function for every environment.  The first parameter is the builder object (`b`); the second one is the environment's name (`e`).  The invoked function should return `true` so the builder adds the configuration for that environment, or `false` to skip an environment.  The most compact syntax for this is the comma operator, as seen in the example.

The builder's `addFetched()` method allows a Boolean value that basically tells the builder not to worry if the fetch operation fails, perhaps because we didn't write a JSON file for a particular environment (we don't _have_ to write configs for every environment, only for the ones that need data overridden).

We recommend that `loadConfigFile` be programmed the same way:  Just return an empty object (`{}`) if a config file is missing.

> ℹ️ There are more tips at the end of the README.

### URL-Building Functions

In browser applications (a web/Electron application), we have to configure URL's that fetch data, something basic in _enterprise_ applications.  Usually, the URL to fetch depends on the environment.  Maybe the domain (host) changes, maybe we want to fetch from localhost, or maybe the port number changes, etc.

Because of all those changes is that we define URL's in config, and `config.base.json` does this in its `api` property.  It defines the RESTful API URL's for `users` and `purchaseOrders`.  We use what we've learned about per-environment overriding to account for this fact.  But there's more!

The `wj-config` builder can be told to transform URL data to URL-building functions that can replace route values (usually entire URL segments) and URL-encode automatically.  They can also append query string value pairs as easily.

```ts
...
const config = await wjConfig()
  ...
  // Also accepts and array of property names for more than one "API" section
  .createUrlFunctions('api')
  .build();
```

Before this change, `config.api.users.single` was returning `"/{id}"`.  Not good.  Now it returns a function, so we should instead do `config.api.users.single()`.  This returns `"/api/users/{id}"`.  If we do `config.api.users.single(() => 123)`, then we get `/api/users/123`.

> ❓ Don´t like .Net-style route value syntax?  No problem.  It's configurable:  `.createUrlFunctions('api', /:([a-zA-Z_]\w*)/)`.  With this one, you can write `"/:id"` in the config JSON for `config.api.users.single` (and all others).

We can add query pairs (a. k. a. search parameters):  Calling `config.api.users.all(undefined, { limit: 10 })` we get `"/api/users?limit=10`.

We also get a `buildUrl()` method at each level:

+ `config.api.buildUrl()`
+ `config.api.users.buildUrl()`
+ `config.api.purchaseOrders.buildUrl()`

These can be used for dynamic URL creation and have the same capabilities as the functions we've already covered.

#### The Reserved Config Values

There are 4 properties that are "reserved":

+ `basePath`:  Defines the segment or segments that will be present for every URL in the configuration (sub-)section; it inherits the parent's `basePath`.
+ `scheme`:  Tells the builder which URL scheme to use; remember to use it for web socket URL's.
+ `host`:  The host to use.  Server projects must be given a host; browser projects inherit the application's host.
+ `port`:  The port to use.  Only needed if not using the default scheme port.

> ⚠️ For a configuration section to generate URL-building functions, there must be at least one of `basePath` or `host` property in its section or in a parent's section.

### Overriding with Environment Variables

Even though `wj-config` dislike `.env` files, it doesn't dislike the use of environment variables.  Passwords and sensitive data is usually passed around via environment variables, and the environment variables _can_ contribute to configuration.

```ts
...

const config = await wjConfig()
  ...
  .addEnvironment(process.env)
  .build();
```

The recommendation is to be added as last data source so it has the highest priority.

#### How Environment Works

Adding environment variables is tricky because we use a hierarchical configuration, not a plain key/value pair configuration.  To overcome this problem, we follow this (.Net-inherited) convention when creating variable names:

+ Variable names must start with a prefix (by default `OPT_`)
+ Branches are separated by 2 underscores
+ Values are automatically coerced to more primitive types

As example, we could define the environment variable `OPT_db__password` with the value `myPassw0rd`.  This will end up in configuration as `config.db.password`.  The prefix is there (and eliminated upon consumption), and there are 2 underscores separating "db" from "password".  With these rules, we can override any value in the configuration tree.

> ⚠️ Linux (and probably other) operating systems treat environment variable names as case-sensitive.  If we add the fact that TypeScript/JavaScript is also case-sensitive, always define environment variable names the way you want them to show up in code.

## More Stuff

Read the [wiki](https://github.com/WJSoftware/wj-config/wiki) for detailed information.

## Examples

There are working examples of use [here](https://github.com/WJSoftware/wj-config/tree/main/examples).  Feel free to 
explore them and to contribute.

| Technology | wj-config Version | Technology Version | Development Port |
| - | - | - | - |
| NodeJS Console | v3 | v26 |
| NodeJS Express | v3 | v26, Express v5 | 3001 |
| VueJS | v3 | v3.5 | 3002 |

The repository contains the necessary `launch.json` file to run each of the examples in *Visual Studio Code*.

## Tips

+ Importing JSON is easy, but not ideal.  The recommendation is to create a base config JSON file and import just this one.
+ Define as many of the configuration properties as possible in the base config JSON file, even if with wrong values.  This is a great way to ensure TypeScript knows about the properties as soon as possible.
+ When conditioning a data source with `.forEnvironment()`, `.when()`, `.whenAllTraits()` or `.whenAnyTrait()` prefer the function overload of the `.addXXX()` function to avoid loading/calculating a data source in case it doesn't qualify.
+ There's no need to write a configuration file/source for every environment; only do so for the ones that need a value overridden.
+ Do type the environment (`process.env` or equivalent) because other developers can see the type and know which values are expected from the environment:
    ```ts
    // Say, the chosen prefix is "APP_":
    type EnvConfig = {
      'APP_db__username': string;
      'APP_db__password': string;
    }

    const config = await wjConfig()
      ...
      .addEnvironment(process.env as EnvConfig, 'APP_')
      .build();
    ```
+ Data sources are processed in order of appearance, meaning the last one has the highest priority.
+ It is customary to give the highest priority to the environment variables, so it should be added last.
+ When tracing, always name data sources using `.name()` for easy interpretation of the trace.  Some data sources generate good-enough names; others don't.
+ API configuration values like timeouts can be intermixed in sections converted to URL functions:  Properties with non-string values and properties whose name starts with underscore (`_`) are never converted to a function.  Also, even string properties on sections without `basePath` or `host` (or a parent with those) are never converted to functions.  Here, `prefs` is all data, no functions and functions start at `config.api.u`:
    ```json
    {
      ...
      "api": {
        "prefs": {
          "timeout": 500,
          "retryCount": 2,
          "spinnerText": "Loading, please wait..."
        },
        "u": {
          "basePath": "/api",
          "users": { ... },
          "purchaseOrders": { ... }
        }
      }
    }
    ```