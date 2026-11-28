const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET

export default async function handler(req, res) {
    console.log('REVALIDATE HIT', req.method, new Date().toISOString())

    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method Not Allowed' })
    }

    if (!REVALIDATE_SECRET) {
        return res.status(200).json({ success: false, message: 'Missing REVALIDATE_SECRET' })
    }

    // Validate Bearer token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Missing or invalid Authorization header' })
    }

    const token = authHeader.slice(7)
    if (token !== REVALIDATE_SECRET) {
        return res.status(401).json({ success: false, message: 'Invalid token' })
    }

    const { paths } = req.body

    if (!paths || !Array.isArray(paths) || paths.length === 0) {
        return res.status(400).json({ success: false, message: 'Missing or invalid paths array' })
    }

    try {
        const revalidatedPaths = []
        const errors = []

        // Build all paths to revalidate
        const allPaths = paths
            .filter(path => typeof path === 'string')
            // Czech lives at the root, English under /en (see utils/locale.ts)
            .flatMap(path => [path, path === '/' ? '/en' : `/en${path}`])

        // Revalidate all paths in parallel
        const results = await Promise.all(
            allPaths.map(async (path) => {
                try {
                    await res.revalidate(path)
                    console.log(`Revalidated: ${path}`)
                    return { path, success: true }
                } catch (err) {
                    console.error(`Failed to revalidate ${path}:`, err.message)
                    return { path, success: false, error: err.message }
                }
            })
        )

        for (const result of results) {
            if (result.success) {
                revalidatedPaths.push(result.path)
            } else {
                errors.push({ path: result.path, error: result.error })
            }
        }

        if (errors.length > 0 && revalidatedPaths.length === 0) {
            return res.status(200).json({
                success: false,
                message: 'All revalidations failed',
                errors
            })
        }

        return res.json({
            success: true,
            revalidatedPaths,
            errors: errors.length > 0 ? errors : undefined,
            message: `Revalidated ${revalidatedPaths.length} path(s)`
        })
    } catch (err) {
        console.error('Revalidation error:', err)
        return res.status(200).json({
            success: false,
            message: err?.message ?? 'Revalidation failed'
        })
    }
}
