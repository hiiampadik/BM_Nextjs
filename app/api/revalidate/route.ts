import { revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET

export async function POST(request: NextRequest) {
    console.log('REVALIDATE HIT', request.method, new Date().toISOString())

    if (!REVALIDATE_SECRET) {
        return NextResponse.json(
            { success: false, message: 'Missing REVALIDATE_SECRET' },
            { status: 500 }
        )
    }

    // Validate Bearer token
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json(
            { success: false, message: 'Missing or invalid Authorization header' },
            { status: 401 }
        )
    }

    const token = authHeader.slice(7) // Remove "Bearer " prefix
    if (token !== REVALIDATE_SECRET) {
        return NextResponse.json(
            { success: false, message: 'Invalid token' },
            { status: 401 }
        )
    }

    // Parse body
    let body: { tags?: string[] }
    try {
        body = await request.json()
    } catch {
        return NextResponse.json(
            { success: false, message: 'Invalid JSON body' },
            { status: 400 }
        )
    }

    const { tags } = body

    if (!tags || !Array.isArray(tags) || tags.length === 0) {
        return NextResponse.json(
            { success: false, message: 'Missing or invalid tags array' },
            { status: 400 }
        )
    }

    try {
        const revalidatedTags: string[] = []

        for (const tag of tags) {
            if (typeof tag === 'string' && tag.trim() !== '') {
                revalidateTag(tag)
                revalidatedTags.push(tag)
                console.log(`Revalidated tag: ${tag}`)
            }
        }

        return NextResponse.json({
            success: true,
            revalidatedTags,
            message: `Revalidated ${revalidatedTags.length} tag(s)`
        })
    } catch (err) {
        console.error('Revalidation error:', err)
        return NextResponse.json(
            { success: false, message: err instanceof Error ? err.message : 'Revalidation failed' },
            { status: 500 }
        )
    }
}
