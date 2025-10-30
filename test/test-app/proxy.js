import nextProxyManager from '../../index.js';
import * as logEvent from './proxy/logEvent.js';
import * as simpleJson from './proxy/simpleJson.js';
import * as simpleRedirect from './proxy/simpleRedirect.js';
import * as simpleRewrite from './proxy/simpleRewrite.js';
import * as errorCaught from './proxy/errorCaught.js';
import * as complex1 from './proxy/complex1.js';
import * as complex2 from './proxy/complex2.js';
import * as complex3 from './proxy/complex3.js';

export const proxy = nextProxyManager([
    logEvent,
    simpleJson,
    simpleRedirect,
    simpleRewrite,
    errorCaught,
    complex1,
    complex2,
    complex3,
]);

export const config = {
    matcher: [
        '/((?!_next|favicon.ico).*)',
    ],
};
