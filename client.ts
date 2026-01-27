// sanity.js
import {createClient, QueryParams} from '@sanity/client'
import {unstable_cache} from 'next/cache'

// Import using ESM URL imports in environments that supports it:

const client = createClient({
    projectId: 'oln4wsnr', // you can find this in sanity.json
    dataset: 'production', // or the name you chose in step 1
    useCdn: false, // `false` if you want to ensure fresh data
    apiVersion: '2023-05-03', // use current date (YYYY-MM-DD) to target the latest API version
    // token: process.env.SANITY_SECRET_TOKEN // Only if you want to update content with the client
})

export default client;

export async function sanityFetch<const QueryString extends string>(
    {   query,
        params = {},
        tags = [],
    }: {
    query: QueryString
    params?: QueryParams
    tags?: string[]
}) {
    const fetchData = async () => {
        return client.fetch(query, params)
    }

    if (tags.length > 0) {
        const cacheKey = [query, JSON.stringify(params)]
        const cachedFetch = unstable_cache(fetchData, cacheKey, {tags})
        return cachedFetch()
    }

    return fetchData()
}

