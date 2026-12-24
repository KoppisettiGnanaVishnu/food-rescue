import { useCallback, useEffect, useState } from 'react'
import { claimListing, getNearbyListings, getNgoClaims } from '../api'
import ListingCard from './ListingCard'

export default function NgoPage({ ngo }) {
  const [nearby, setNearby] = useState([])
  const [claims, setClaims] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [food, mine] = await Promise.all([getNearbyListings(ngo._id), getNgoClaims(ngo._id)])
      setNearby(food)
      setClaims(mine)
    } catch (err) {
      setError(err.message)
    }
  }, [ngo._id])

  // Load now, then again every 15 seconds to show new food
  useEffect(() => {
    load()
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [load])

  async function handleClaim(id) {
    setError('')
    try {
      await claimListing(id, ngo._id)
    } catch (err) {
      setError(err.message)
    }
    await load() // refresh even after an error, as another NGO may have taken it
  }

  return (
    <div className="columns even">
      <section>
        <h2>Food within 25 km</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {nearby.length === 0 && <p className="empty">No food nearby right now. This list updates by itself.</p>}
        <ul className="cards">
          {nearby.map((listing) => (
            <ListingCard key={listing._id} listing={listing}>
              <p>From {listing.donor?.name}</p>
              <button onClick={() => handleClaim(listing._id)}>Claim this food</button>
            </ListingCard>
          ))}
        </ul>
      </section>

      <section>
        <h2>Your claims</h2>
        {claims.length === 0 && <p className="empty">Food you claim will show here with its pickup code.</p>}
        <ul className="cards">
          {claims.map((listing) => (
            <ListingCard key={listing._id} listing={listing}>
              <p>
                Collect from {listing.donor?.name}, {listing.donor?.phone}
              </p>
              {listing.status === 'claimed' && (
                <p className="code">
                  Pickup code <strong>{listing.pickupCode}</strong>
                </p>
              )}
            </ListingCard>
          ))}
        </ul>
      </section>
    </div>
  )
}
