// One place for every request to the backend.
async function request(path, method = 'GET', body) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Check your connection.')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok || data === null) {
    throw new Error(data?.message || 'The server is not responding. Is it running?')
  }
  return data
}

export const getOrganisations = () => request('/organisations')
export const createOrganisation = (org) => request('/organisations', 'POST', org)

export const createListing = (listing) => request('/listings', 'POST', listing)
export const getDonorListings = (donorId) => request(`/listings?donorId=${donorId}`)
export const getNgoClaims = (ngoId) => request(`/listings?ngoId=${ngoId}`)
export const getNearbyListings = (ngoId) => request(`/listings/nearby?ngoId=${ngoId}`)
export const claimListing = (id, ngoId) => request(`/listings/${id}/claim`, 'PATCH', { ngoId })
export const collectListing = (id, donorId, code) =>
  request(`/listings/${id}/collect`, 'PATCH', { donorId, code })
