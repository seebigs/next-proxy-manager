export const config = {
    matcher: ['/api/simple/content'],
};

export async function proxy() {
    await fetch('http://localhost:3333/analytics');
}
