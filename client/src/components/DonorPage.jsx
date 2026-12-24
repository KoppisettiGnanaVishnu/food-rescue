import { useCallback, useEffect, useState } from 'react'
import { collectListing, createListing, getDonorListings } from '../api'
import ListingCard from './ListingCard'

const emptyForm = { foodName: '', meals: '', safeUntil: '' }

export default function DonorPage({ donor }) {
  const [listings, setListings] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [codes, setCodes] = useState({}) // pickup code typed for each listing
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setListings(await getDonorListings(donor._id))
    } catch (err) {
      setError(err.message)
    }
  }, [donor._id])

  // Load now, then again every 15 seconds to show new claims
  useEffect(() => {
    load()
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [load])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handlePost(e) {
    e.preventDefault()
    setError('')
    try {
      await createListing({
        donorId: donor._id,
        foodName: form.foodName,
        meals: Number(form.meals),
        safeUntil: new Date(form.safeUntil).toISOString(),
      })
      setForm(emptyForm)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleCollect(e, id) {
    e.preventDefault()
    setError('')
    try {
      await collectListing(id, donor._id, codes[id])
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="columns">
      <form className="panel" onSubmit={handlePost}>
        <h2>Post extra food</h2>
        <label>
          What food is it?
          <input name="foodName" value={form.foodName} onChange={update} placeholder="Rice and dal" required />
        </label>
        <label>
          Number of meals
          <input name="meals" type="number" min="1" value={form.meals} onChange={update} required />
        </label>
        <label>
          Safe to eat until
          <input name="safeUntil" type="datetime-local" value={form.safeUntil} onChange={update} required />
        </label>
        <button>Post food</button>
      </form>

      <section>
        <h2>Your posts</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {listings.length === 0 && <p className="empty">Nothing posted yet. Food you post will show here.</p>}
        <ul className="cards">
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing}>
              {listing.claimedBy && (
                <p>
                  Claimed by {listing.claimedBy.name}, {listing.claimedBy.phone}
                </p>
              )}
              {listing.status === 'claimed' && (
                <form className="inline" onSubmit={(e) => handleCollect(e, listing._id)}>
                  <input
                    aria-label="Pickup code"
                    placeholder="4-digit code"
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    value={codes[listing._id] || ''}
                    onChange={(e) => setCodes({ ...codes, [listing._id]: e.target.value })}
                    required
                  />
                  <button>Confirm pickup</button>
                </form>
              )}
            </ListingCard>
          ))}
        </ul>
      </section>
    </div>
  )
}
