import { NextResponse } from 'next/server'
import { matchesMatchers } from './match';

/**
 * Handles the special case where a proxy sets a request header using
 *   NextResponse.next({ request: { headers: ... } });
 * @param {import('./types').ProxyRequest} request 
 * @param {import('./types').ProxyResponse} result 
 */
function handleRequestHeaderOverrides(request, result) {
    const headerOverridesStr = result.headers.get('x-middleware-override-headers');
    const reqHeaderOverrides = headerOverridesStr ? headerOverridesStr.split(',') : [];
    reqHeaderOverrides.forEach((override) => {
        const overrideValue = result.headers.get(`x-middleware-request-${override}`);
        if (overrideValue) {
            request.headers.set(override, overrideValue);
        }
    });
}

/**
 * @param {import('./types').Proxy[]} proxies
 * Each proxy's config should follow same patterns and behavior as official Nextjs proxy
 *   https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 */
export default function nextProxyManager (proxies) {

    /**
     * @param {import('./types').ProxyRequest} request 
     * @param {import('./types').ProxyEvent} event 
     * @returns {Promise<import('./types').ProxyResponse>}
     */
    async function handler (request, event) {

        /**
         * @type {import('./types').ProxyResponse | undefined}
         */
        let response;

        /**
         * For a "terminating" proxy chain that ends with NextResponse.json/redirect()
         * These items modify the Response that gets returned to the browser
         * @type {import('./types').ProxyResponseMods}
         */
        const responseMods = {
            cookies: [],
            headers: [],
        };

        /**
         * Shared context object that is passed to each proxy function
         * @type {Object}
         */
        const context = { NextResponse };
    
        let index = -1;
        for await (const { config, proxy } of proxies) {
            index += 1;
            let { matcher } = config || {};
            if (typeof matcher === 'string') { matcher = [matcher] }
    
            let reqMatches = true;
            if (matcher) {
                const { matchFound, params } = matchesMatchers(request, matcher);
                reqMatches = matchFound;
                request.params = params;
            }

            if (reqMatches && typeof proxy === 'function') {
                let result = null;
                try {
                    result = await proxy.call(context, request, event);
                } catch (err) {
                    let proxyFilePath = err.stack.match(/absolutePagePath=([^&]*)/)[1];
                    proxyFilePath = proxyFilePath ? `(${decodeURIComponent(proxyFilePath)})` : '';
                    err.message += [
                        `\nOccurs in proxy[${index}]`,
                        ` passed to 'next-proxy-manager' ${proxyFilePath}`,
                        ` at function "${proxy.name}"`,
                    ].join('');
                    throw err;
                }
                if (result instanceof NextResponse) {
                    handleRequestHeaderOverrides(request, result);
                    responseMods.cookies = responseMods.cookies.concat(result.cookies.getAll());
                    for (const [name, value] of result.headers.entries()) {
                        if (!name.startsWith('x-middleware-') && name !== 'set-cookie') {
                            responseMods.headers.push({
                                name,
                                value,
                            });
                        }
                    }

                    if (!result.headers.get('x-middleware-next')) {
                        response = result;
                        break; // exit the chain after first "terminating" response is sent
                    }
                }
            }
        }

        if (!response) {
            response = NextResponse.next({
                request: {
                    headers: new Headers(request.headers),
                },
            });
        }

        responseMods.cookies.forEach((cookie) => {
            response.cookies.set(cookie);
        });

        responseMods.headers.forEach(({ name, value }) => {
            response.headers.set(name, value);
        });

        return response;
    }

    return handler;
}
