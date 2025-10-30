import { NextResponse } from "next/server";

export const config = {
    matcher: ['/api/simple/rewrite', '/blog/simple/rewrite'],
};

export function proxy(req) {
    return NextResponse.rewrite(new URL('content', req.url));
}
