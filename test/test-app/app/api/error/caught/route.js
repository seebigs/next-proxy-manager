import { NextResponse } from 'next/server';

export async function GET() {
    return NextResponse.json({
        response: 'Not blocked by error',
    });
}
