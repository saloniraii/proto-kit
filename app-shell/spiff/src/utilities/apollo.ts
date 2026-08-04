// Stub Apollo client for proto-kit app-shell. Projects wire in real GraphQL as needed.
import { ApolloClient, InMemoryCache } from "@apollo/client"

export const client = new ApolloClient({
  cache: new InMemoryCache(),
})
