export const config = {
    matcher: ['other/path', '/api/complex/:id/*path', '/blog/complex/:id/*path'],
};

export function proxy(req) {
    const response = this.NextResponse.next();
    response.cookies.set({
        name: 'c-demo-mw2',
        value: 'MW2',
        path: '/foo',
    });

    const headReq = req.headers.get('x-demo-mw1-req');
    const headOvr = req.headers.get('x-demo-mw1-req-ovr');

    response.headers.set('x-demo-mw2', `${headOvr}:${headReq}:0002`);

    return response;
}
