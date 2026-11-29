// sanity.js
import {createClient, QueryParams} from '@sanity/client'
import {sanityConfig} from '@/sanity/config.mjs'

const client = createClient(sanityConfig)

export default client;

export async function sanityFetch<const QueryString extends string>(
    {   query,
        params = {},
    }: {
    query: QueryString
    params?: QueryParams
}) {
    return client.fetch(query, params)
}

