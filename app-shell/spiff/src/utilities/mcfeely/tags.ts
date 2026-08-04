import { gql } from "@apollo/client"

/**
 * eslint needs to know when a template literal tag for building a query or mutation
 * is using a different schema. In this case, any query built with `mcfeelyGql` will
 * be validated against the mcfeely schema
 */
export const mcfeelyGql = gql
