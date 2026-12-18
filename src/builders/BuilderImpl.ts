import { isConfigNode } from "../helpers.js";
import makeWsUrlFunctions from "../makeWsUrlFunctions.js";
import merge from "../merge.js";
import type { IDataSource, Predicate } from "../types.js";

interface IUrlData {
    wsPropertyNames: string[];
    routeValuesRegExp: RegExp;
}

interface IDataSourceDef {
    dataSource: IDataSource<Record<string, any>>,
    predicate?: (env?: any) => boolean;
}

type PostMergeFn = (config: any) => any;

export const defaultRouteValuesRegExp = /\{(\w+)\}/g;

export class BuilderImpl {
    /**
     * Collection of data sources added to the builder.
     */
    #dsDefs: IDataSourceDef[] = [];
    /**
     * URL data used to create URL functions out of specific property values in the resulting configuration object.
     */
    #urlData?: IUrlData;
    /**
     * Flag to determine if the last call in the builder was the addition of a data source.
     */
    _lastCallWasDsAdd: boolean = false;
    #postMergeFns: PostMergeFn[] = [];

    postMerge(fn: PostMergeFn) {
        this._lastCallWasDsAdd = false;
        this.#postMergeFns.push(fn);
    }

    add(dataSource: IDataSource) {
        this.#dsDefs.push({
            dataSource: dataSource
        });
        dataSource.index = this.#dsDefs.length - 1;
        this._lastCallWasDsAdd = true;
    }
    name(name: string) {
        if (!this._lastCallWasDsAdd) {
            throw new Error('Names for data sources must be set immediately after adding the data source or setting its conditional.');
        }
        this.#dsDefs[this.#dsDefs.length - 1].dataSource.name = name;
    }

    when(predicate: Predicate<any>, dataSourceName?: string) {
        if (!this._lastCallWasDsAdd) {
            throw new Error('Conditionals for data sources must be set immediately after adding the data source or setting its name.');
        }
        if (this.#dsDefs[this.#dsDefs.length - 1].predicate) {
            throw new Error('Cannot set more than one predicate (conditional) per data source, and the last-added data source already has a predicate.');
        }
        const dsDef = this.#dsDefs[this.#dsDefs.length - 1];
        dsDef.predicate = predicate;
        if (dataSourceName != undefined) {
            this.name(dataSourceName);
        }
    }

    createUrlFunctions(wsPropertyNames: string | number | symbol | (string | number | symbol)[], routeValuesRegExp?: RegExp) {
        this._lastCallWasDsAdd = false;
        let propNames: (string | number | symbol)[];
        if (typeof wsPropertyNames === 'string') {
            if (wsPropertyNames !== '') {
                propNames = [wsPropertyNames];
            }
        }
        else if (Array.isArray(wsPropertyNames) && wsPropertyNames.length > 0) {
            propNames = wsPropertyNames
        }
        else {
            throw new Error("The 'wsPropertyNames' parameter now has no default value and must be provided explicitly.");
        }
        this.#urlData = {
            wsPropertyNames: propNames! as string[],
            routeValuesRegExp: routeValuesRegExp ?? defaultRouteValuesRegExp
        };
    }

    async build(traceValueSources: boolean, evaluatePredicate: Predicate<Function>) {
        this._lastCallWasDsAdd = false;
        const qualifyingDs: IDataSource<Record<string, any>>[] = [];
        let wjConfig: Record<string, any> = {};
        if (this.#dsDefs.length > 0) {
            // Prepare a list of qualifying data sources.  A DS qualifies if it has no predicate or
            // the predicate returns true.
            this.#dsDefs.forEach(ds => {
                if (!ds.predicate || evaluatePredicate(ds.predicate)) {
                    qualifyingDs.push(ds.dataSource);
                }
            });
            if (qualifyingDs.length > 0) {
                const dsTasks: Promise<Record<string, any>>[] = [];
                qualifyingDs.forEach(ds => {
                    dsTasks.push(ds.getObject());
                });
                const sources = await Promise.all(dsTasks);
                wjConfig = merge(sources, traceValueSources ? qualifyingDs : undefined);
            }
        }
        if (this.#urlData) {
            this.#urlData.wsPropertyNames.forEach((value) => {
                const obj = wjConfig[value];
                if (isConfigNode(obj)) {
                    makeWsUrlFunctions(obj, this.#urlData!.routeValuesRegExp, globalThis.window && globalThis.window.location !== undefined);
                }
                else {
                    throw new Error(`The level 1 property "${value}" is not a node value (object), but it was specified as being an object containing URL-building information.`);
                }
            });
        }
        if (traceValueSources) {
            if (qualifyingDs.length > 0) {
                wjConfig._qualifiedDs = qualifyingDs.map(ds => ds.trace());
            }
            else {
                wjConfig._qualifiedDs = [];
            }
        }
        for (let fn of this.#postMergeFns) {
            wjConfig = await fn(wjConfig);
        }
        return wjConfig;
    }
}
