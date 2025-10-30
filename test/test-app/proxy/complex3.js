export const config = {
    matcher: ['/api/complex/:id/*path', '/blog/complex/:id/*path'],
};

export function proxy(req) {
    const response = this.NextResponse.next();
    const token = req.cookies.get('token') || {};
    const tokenValid = req.cookies.get('token-valid') || {};
    response.headers.set('x-demo-mw3', `${this.locale}:${token.value || ''}${tokenValid.value}: ${req.headers.get('user-agent')}`);
    return response;
}
