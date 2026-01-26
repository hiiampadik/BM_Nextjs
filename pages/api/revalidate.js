import { isValidSignature, SIGNATURE_HEADER_NAME } from '@sanity/webhook'
import getRawBody from 'raw-body'

export const config = {
    api: { bodyParser: false },
}

const SANITY_WEBHOOK_SECRET = process.env.SANITY_WEBHOOK_SECRET

export default async function handler(req, res) {
    console.log('WEBHOOK HIT', req.method, new Date().toISOString())

    if (req.method !== 'POST') return res.status(405).end('Method Not Allowed')
    if (!SANITY_WEBHOOK_SECRET) return res.status(500).json({ ok: false, message: 'Missing SANITY_WEBHOOK_SECRET' })

    const signature = req.headers[SIGNATURE_HEADER_NAME.toLowerCase()]
    const rawBody = (await getRawBody(req)).toString('utf8')

    const isValid = isValidSignature(rawBody, signature, SANITY_WEBHOOK_SECRET)
    if (!isValid) return res.status(401).json({ ok: false, message: 'Invalid signature' })

    let body
    try {
        body = JSON.parse(rawBody)
    } catch {
        return res.status(400).json({ ok: false, message: 'Invalid JSON' })
    }

    try {
        const type = body._type

        if (type === 'document') {
            const slug = body?.slug?.current
            if (!slug) {
                await Promise.all([
                    res.revalidate(`/en`),
                    res.revalidate(`/`),
                ])

                return res.json({revalidated: true})
            } else {

                const path = `projects/${slug}`

                await Promise.all([
                    res.revalidate(`/en/${path}`),
                    res.revalidate(`/${path}`),
                    res.revalidate(`/en`),
                    res.revalidate(`/`),
                ])

                return res.json({revalidated: true})
            }
        }

        return res.status(400).json({ ok: false, message: `Unsupported type: ${type}` })
    } catch (err) {
        return res.status(500).json({ ok: false, message: err?.message ?? 'Revalidate failed' })
    }
}
