export const config = {
    matcher: ['/api/error/caught'],
};

export function proxy() {
    try {
        throw new Error('test error');
    } catch {
        // do nothing and let rendering continue
    }
}
