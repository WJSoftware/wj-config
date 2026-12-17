# wj-config v3 Example - VueJS

This is an example built for `wj-config` v3.  It was created using `npm create vite@latest` with the `Vue` framework and the `TypeScript` variant.

## Running in Visual Studio Code

As a first step, make sure you run `npm i` or `npm ci` in the example's folder to install all package dependencies.

This repository contains the `.vscode/launch.json` file Visual Studio Code requires already configured.  Simply run the configuration named **Launch VueJS Example v3.2.45 - v2.0.0** using the debugger.

This configuration has a pre-launch task that takes care of starting the NPM server (the `npm run dev` command), so no need to run this yourself.

## Environment Variables in VueJS with WJ-Config

> This is an opinionated way to achieve environment variables in **VueJS**.  There are more ways and you are invited to explore any other ways you wish.  Surely there will be other methods of doing this.

The `wj-config` configuration package should largely eliminate the need for environment variables.  However, if the need for environment variables arise, then you may proceed as shown in this example:  Create the `public/env.js` file and import it using a script tag in your index page.  This file defines the `window.env` object.  Add "environment" variables to this object following the environment variable name convention if you wish for `wj-config` to use them as a data source.

As explained by the package's README, you need to specify two values outside the realm of `wj-config` somewhere.  You can use `window.env` to transmit the environment name and the environment traits.  This is done in this example.

> 💡 With the use of an import map, the `window.env` approach can be dumped in favor of a module alias acting as a singleton for "environment" variables.

### Deploying

As added bonus, deploying an application using this unbundled JS file enables easy deployment:  All we need to do to deploy to an environment is define this file with the appropriate environment name and traits.  In Kubernetes this can be done with a config value mapped as a file in the pod(s).  The mapping could go directly where needed, or can be used by a script to set up the pod contents before starting the (NGINX?) HTTP server.
