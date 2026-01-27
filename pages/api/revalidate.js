import { revalidateTag } from 'next/cache'

const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET

export default async function handler(req, res) {
    console.log('REVALIDATE HIT', req.method, new Date().toISOString())

    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method Not Allowed' })
    }

    if (!REVALIDATE_SECRET) {
        return res.status(500).json({ success: false, message: 'Missing REVALIDATE_SECRET' })
    }

    // Validate Bearer token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Missing or invalid Authorization header' })
    }

    const token = authHeader.slice(7) // Remove "Bearer " prefix
    if (token !== REVALIDATE_SECRET) {
        return res.status(401).json({ success: false, message: 'Invalid token' })
    }

    // Parse body
    const { tags } = req.body

    if (!tags || !Array.isArray(tags) || tags.length === 0) {
        return res.status(400).json({ success: false, message: 'Missing or invalid tags array' })
    }

    try {
        const revalidatedTags = []

        for (const tag of tags) {
            if (typeof tag === 'string' && tag.trim() !== '') {
                revalidateTag(tag)
                revalidatedTags.push(tag)
                console.log(`Revalidated tag: ${tag}`)
            }
        }

        return res.json({
            success: true,
            revalidatedTags,
            message: `Revalidated ${revalidatedTags.length} tag(s)`
        })
    } catch (err) {
        console.error('Revalidation error:', err)
        return res.status(500).json({
            success: false,
            message: err?.message ?? 'Revalidation failed'
        })
    }
}
