import { describe, it, expect } from 'vitest';
import { forEachProperty, isConfigNode } from '../src/helpers.js';
import makeWsUrlFunctions from '../src/makeWsUrlFunctions.js';
import { defaultRouteValuesRegExp } from '../src/builders/BuilderImpl.js';
import type { RouteReplacementArg, UrlBuilderFn } from '../src/types.js';

const propertyInHierarchy = (
    obj: Record<string, any>,
    propertyName: string,
    result?: Record<string, any>,
    resultKey?: string
) => {
    if (!result) {
        result = {};
    }
    forEachProperty(obj, (key, value) => {
        if (isConfigNode(value)) {
            const newKey = resultKey ? `${resultKey}_${key}` : key;
            propertyInHierarchy(value, propertyName, result, newKey);
        }
    });
    result[resultKey ?? 'Root'] = obj[propertyName] !== undefined;
    return result;
};

describe('makeWsUrlFunctions', () => {
    const incorrectTypeTestFn = (obj: Record<string, any>, shouldThrow: boolean) => {
        // Act.
        const act = () => makeWsUrlFunctions(obj, defaultRouteValuesRegExp, false);

        // Assert.
        if (shouldThrow) {
            expect(act).toThrow(Error);
        }
        else {
            expect(act).not.toThrow();
        }
    }
    // @ts-expect-error TS2345 Testing with a non-object.
    it('Should not throw an error if given null as object.', () => incorrectTypeTestFn(null, false));
    // @ts-expect-error TS2345 Testing with a non-object.
    it('Should not throw an error if given undefined as object.', () => incorrectTypeTestFn(undefined, false));
    // @ts-expect-error TS2345 Testing with a non-object.
    it('Should throw an error if given a non-object.', () => incorrectTypeTestFn(123, true));
    const hasBuildUrlTestFn = (config: Record<string, any>, expectedResult: Record<string, any>) => {
        // Act.
        makeWsUrlFunctions(config, defaultRouteValuesRegExp, false);

        // Assert.
        const pih = propertyInHierarchy(config, 'buildUrl');
        expect(pih).toEqual(expectedResult);
    };
    it('Should identify the first object with rootPath as the root object.', () => hasBuildUrlTestFn({
        ws: {
            gateway: {
                mifeA: {
                    rootPath: '/mifea'
                }
            }
        }
    }, {
        Root: false,
        ws: false,
        ws_gateway: false,
        ws_gateway_mifeA: true
    }));
    it('Should identify the first object with host as the root object.', () => hasBuildUrlTestFn({
        ws: {
            gateway: {
                mifeA: {
                    host: 'localhost'
                }
            }
        }
    }, {
        Root: false,
        ws: false,
        ws_gateway: false,
        ws_gateway_mifeA: true
    }));
    it('Should identify one root object per branch.', () => hasBuildUrlTestFn({
        ws: {
            defaultTimeout: 30,
            gateway: {
                rootPath: '/api/v1',
                login: '/login',
                scheme: 'https',
                catalogue: {
                    rootPath: '/cat',
                    getAll: '',
                    single: '/{catId}'
                }
            },
            gwSockets: {
                rootPath: '/ws',
                scheme: 'wss',
                support: {
                    rootPath: '/support',
                    chat: '/chat?userId={userId}'
                }
            }
        }
    }, {
        Root: false,
        ws: false,
        ws_gateway: true,
        ws_gateway_catalogue: true,
        ws_gwSockets: true,
        ws_gwSockets_support: true
    }));
    it('Should not alter any object in the hierarchy if no root object is found.', () => hasBuildUrlTestFn({
        ws: {
            gateway: {
                timeOut: 40,
                users: {
                    getAll: '',
                    get: '{id}'
                },
                products: {
                    getAll: '',
                    archivedProducts: {
                        getAll: ''
                    }
                }
            }
        }
    }, {
        Root: false,
        ws: false,
        ws_gateway: false,
        ws_gateway_users: false,
        ws_gateway_products: false,
        ws_gateway_products_archivedProducts: false
    }));
    it('Should not convert any properties whose type is not string.', () => {
        // Arrange.
        const config = {
            ws: {
                rootPath: '/api',
                timeout: 30,
                login: 'login'
            }
        };

        // Act.
        makeWsUrlFunctions(config, /.*/, false);

        // Assert.
        expect(typeof config.ws.timeout).toBe('number');
    });
    it('Should not convert any string properties whose name start with an underscore.', () => {
        // Arrange.
        const config = {
            ws: {
                rootPath: '/api',
                _type: 'json',
                login: 'login'
            }
        };

        // Act.
        makeWsUrlFunctions(config, /.*/, false);

        // Assert.
        expect(typeof config.ws._type).toBe('string');
    });
    it('Should not convert the reserved properties host, scheme, port and rootPath.', () => {
        // Arrange.
        const config = {
            ws: {
                host: 'localhost',
                scheme: 'https',
                port: 443,
                rootPath: '/api',
            }
        };

        // Act.
        makeWsUrlFunctions(config, /.*/, false);

        // Assert.
        expect(typeof config.ws.host).toBe('string');
        expect(typeof config.ws.scheme).toBe('string');
        expect(typeof config.ws.port).toBe('number');
        expect(typeof config.ws.rootPath).toBe('string');
    });
    it('Should convert any properties in the root object whose name is not reserved and does not start with underscore.', () => {
        // Arrange.
        const config = {
            ws: {
                rootPath: '/api',
                login: 'login',
                ping: 'pingme',
                status: 'status'
            }
        };

        // Act.
        makeWsUrlFunctions(config, /.*/, false);

        // Assert.
        expect(typeof config.ws.login).toBe('function');
        expect(typeof config.ws.ping).toBe('function');
        expect(typeof config.ws.status).toBe('function');
    });
    it('Should convert any properties in child objects of a root object whose name is not reserved and does not start with underscore.', () => {
        // Arrange.
        const config = {
            ws: {
                rootPath: '/api',
                general: {
                    login: 'login',
                    ping: 'pingme',
                    status: 'status'
                }
            }
        };

        // Act.
        makeWsUrlFunctions(config, /.*/, false);

        // Assert.
        expect(typeof config.ws.general.login).toBe('function');
        expect(typeof config.ws.general.ping).toBe('function');
        expect(typeof config.ws.general.status).toBe('function');
    });
    describe('buildUrl', () => {
        const urlPartsTestFn = (config: Record<string, any>, expectedUrl: string) => {
            // Arrange.
            makeWsUrlFunctions(config, /.*/, false);

            // Act.
            const url = config.ws.testUrl();

            // Assert.
            expect(url).toBe(expectedUrl);
        };
        it('Should build a relative path if no host is provided.', () => urlPartsTestFn({
            ws: {
                rootPath: '/root',
                testUrl: '/test'
            }
        }, '/root/test'));
        it('Should build an absolute URL with the http scheme if a host is provided and no scheme is provided.', () => urlPartsTestFn({
            ws: {
                host: 'localhost',
                testUrl: '/test'
            }
        }, 'http://localhost/test'));
        it('Should build a URL with a port number if a port is provided.', () => urlPartsTestFn({
            ws: {
                host: 'localhost',
                port: 4000,
                testUrl: '/test'
            }
        }, 'http://localhost:4000/test'));
        it('Should build a URL with the provided host, scheme and port.', () => urlPartsTestFn({
            ws: {
                host: 'example.com',
                port: 5000,
                scheme: 'wss',
                testUrl: '/test'
            }
        }, 'wss://example.com:5000/test'));
        it('Should build a URL with all the rootPath values in its hierarchy path.', () => {
            // Arrange.
            const config = {
                ws: {
                    gateway: {
                        rootPath: '/api',
                        security: {
                            rootPath: '/sec',
                            users: {
                                rootPath: '/users',
                                getAll: ''
                            }
                        }
                    }
                }
            };
            makeWsUrlFunctions(config, /.*/, false);

            // Act.
            const url = (config.ws.gateway.security.users.getAll as unknown as UrlBuilderFn)();

            // Assert.
            expect(url).toBe('/api/sec/users');
        });
        const routeReplacementTestFn = (routeValues: RouteReplacementArg | undefined, expectedResult: string) => {
            // Arrange.
            const config = {
                ws: {
                    gateway: {
                        rootPath: '/api',
                        security: {
                            rootPath: '/sec',
                            users: {
                                rootPath: '/users',
                                get: '/{id}'
                            }
                        }
                    }
                }
            };
            makeWsUrlFunctions(config, defaultRouteValuesRegExp, false);

            // Act.
            const url = (config.ws.gateway.security.users.get as unknown as UrlBuilderFn)(routeValues);

            // Assert.
            expect(url).toBe(expectedResult);
        };
        it('Should build a URL with no route replacements if no replacement object, function or array is provided.', () => routeReplacementTestFn(undefined, '/api/sec/users/{id}'));
        it('Should build a URL with replaceable route values replaced if a replacement object is provided.', () => routeReplacementTestFn({ id: 123 }, '/api/sec/users/123'));
        it('Should build a URL with replaceable route values replaced if a replacement function is provided.', () => routeReplacementTestFn(n => 456, '/api/sec/users/456'));
        it('Should build a URL with replaceable route values replaced if a replacement array is provided.', () => routeReplacementTestFn([789], '/api/sec/users/789'));
        it('Should consume the array values in sequential order if a replacement array is provided.', () => {
            // Arrange.
            const config = {
                gateway: {
                    rootPath: '/api',
                    tool: {
                        rootPath: '/tool-{type}',
                        get: '/{id}'
                    }
                }
            }
            const routeValues = ['abc', 456];
            const expectedResult = '/api/tool-abc/456';
            makeWsUrlFunctions(config, defaultRouteValuesRegExp, false);

            // Act.
            const url = (config.gateway.tool.get as unknown as UrlBuilderFn)(routeValues);

            // Assert.
            expect(url).toBe(expectedResult);
        });
        [
            'function',
            'object',
            'array'
        ].reduce((acc, type) => {
            acc.push({
                text: type,
                value: null
            });
            acc.push({
                text: type,
                value: undefined
            });
            return acc;
        }, [] as { text: string; value: any }[]).forEach(tc => {
            it(`Should not replace route values if the ${tc.text} replacement argument returns ${tc.value}.`, () => {
                // Arrange.
                const config = {
                    gateway: {
                        rootPath: '/api',
                        tool: {
                            rootPath: '/tools',
                            get: '/{id}'
                        }
                    }
                };
                let routeValues: RouteReplacementArg;
                if (tc.text === 'function') {
                    routeValues = () => tc.value;
                } else if (tc.text === 'object') {
                    routeValues = { id: tc.value };
                } else {
                    routeValues = [tc.value];
                }
                const expectedResult = '/api/tools/{id}';
                makeWsUrlFunctions(config, defaultRouteValuesRegExp, false);

                // Act.
                const url = (config.gateway.tool.get as unknown as UrlBuilderFn)(routeValues);

                // Assert.
                expect(url).toBe(expectedResult);
            });
        });
    });
});
