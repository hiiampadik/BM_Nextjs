import { isValidSignature, SIGNATURE_HEADER_NAME } from '@sanity/webhook';

const SANITY_WEBHOOK_SECRET = process.env.SANITY_WEBHOOK_SECRET;

export default async function handler(req, res) {
    const signature = req.headers[SIGNATURE_HEADER_NAME];
    const isValid = isValidSignature(JSON.stringify(req.body), signature, SANITY_WEBHOOK_SECRET);

    // Validate signature
    if (!isValid) {
        console.log(`===== Not valid signature`);
        res.status(401).json({ success: false, message: 'Invalid signature' });
        return;
    }

    const response = new Response("Is Valid", { status: 200 })


    try {
        const type = req.body['_type'];

        let path = '';
        let slug = ''
        switch(type){
            case 'projects':
                slug = req.body.slug.current
                console.log(`===== Revalidating: ${type}, ${slug}`);
                path = `projects/${slug}`;

                await Promise.all([
                    res.revalidate(`/en/${path}`),
                    res.revalidate(`/${path}`),
                    res.revalidate(`/en`),
                    res.revalidate(`/`)
                ]);

                return res.json({ revalidated: true });

            case 'about':
                console.log(`===== Revalidating: about`);
                await Promise.all([
                    res.revalidate(`/`),
                    res.revalidate(`/en`)
                ]);

                return res.json({ revalidated: true });

            default:
                console.log(`===== Wrong type ${type}`);
                res.status(401).json({ success: false, message: 'Invalid Type' });
                return
        }



    } catch (err) {
        // Could not revalidate. The stale page will continue to be shown until
        // this issue is fixed.
        console.log(`===== Error ${err.message}`);
        res.status(401).json({ success: false, message: 'Could not Revalidate' });
    }
}