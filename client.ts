// sanity.js
import {createClient, QueryParams} from '@sanity/client'
import {unstable_cache} from 'next/cache'
import {sanityConfig} from '@/sanity/config.mjs'

const client = createClient(sanityConfig)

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

