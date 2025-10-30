import type { NextRequest, NextResponse, NextFetchEvent } from 'next/server'

export interface ProxyEvent extends NextFetchEvent {}

export interface ProxyRequest extends NextRequest {
    params: Object;
}

export interface ProxyRequestMods {
    cookies: { name: string, value: string, path?: string }[]
    headers: { name: string, value: string }[]
}

export interface ProxyResponse extends NextResponse {}

export interface ProxyResponseMods {
    cookies: { name: string, value: string, path?: string }[]
    headers: { name: string, value: string }[]
}

export interface ProxyHandler {
    (request: ProxyRequest, event: NextFetchEvent): Promise<NextResponse> | Promise<void>;
}

export type ProxyMatcherHasItem = {
    type: string,
    key?: string,
    value?: string,
};

export type ProxyMatcher = {
    source?: string,
    has?: ProxyMatcherHasItem[]
    missing?: ProxyMatcherHasItem[]
};

export interface ProxyConfig {
    matcher: string | Array<string | ProxyMatcher>;
}

export interface Proxy {
    proxy: ProxyHandler;
    config?: ProxyConfig;
}
