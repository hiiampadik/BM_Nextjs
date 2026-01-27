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

        for (const path of paths) {
            if (typeof path === 'string' && path.trim() !== '') {
                // Revalidate for both locales
                const csPath = `/cs${path}`
                const enPath = `/en${path}`

                try {
                    await res.revalidate(csPath)
                    revalidatedPaths.push(csPath)
                    console.log(`Revalidated: ${csPath}`)
                } catch (err) {
                    console.error(`Failed to revalidate ${csPath}:`, err.message)
                    errors.push({ path: csPath, error: err.message })
                }

                try {
                    await res.revalidate(enPath)
                    revalidatedPaths.push(enPath)
                    console.log(`Revalidated: ${enPath}`)
                } catch (err) {
                    console.error(`Failed to revalidate ${enPath}:`, err.message)
                    errors.push({ path: enPath, error: err.message })
                }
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
