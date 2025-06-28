import {defineQuery} from "next-sanity";

export const QUERY_PROJECT = defineQuery(`
    {"project": *[_type == "projects" && slug.current == $slug] | order(_updatedAt desc) [0] {...}}
`)

export const QUERY_PROJECTS_SLUGS = defineQuery(`
*[_type == "projects" && defined(slug.current)][].slug.current
`)

export const QUERY_PROJECTS = defineQuery(`
    *[_type == "projects"] | order(orderRank)
`)

export const QUERY_ABOUT = defineQuery(`*[_type == 'about'][0]`)



