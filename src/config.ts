export const API_URL =
  import.meta.env.MODE === 'test'
    ? 'https://shelf-api-mu.vercel.app/api/amanda-andersson-test/items'
    : 'https://shelf-api-mu.vercel.app/api/amanda-andersson/items'
