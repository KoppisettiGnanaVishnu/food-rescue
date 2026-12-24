function timeLeft(safeUntil) {
  const minutes = Math.floor((new Date(safeUntil) - Date.now()) / 60000)
  if (minutes <= 0) return 'Safe time over'
  if (minutes < 60) return `${minutes} min left`
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min left`
}

// Shows one food post. Buttons or extra details are passed in as children.
export default function ListingCard({ listing, children }) {
  const isActive = listing.status === 'available' || listing.status === 'claimed'

  return (
    <li className="card">
      <div className="card-top">
        <h3>{listing.foodName}</h3>
        <span className={`status ${listing.status}`}>{listing.status}</span>
      </div>
      <p className="facts">
        <strong>{listing.meals} meals</strong>
        {isActive && <span>{timeLeft(listing.safeUntil)}</span>}
        {listing.distanceKm !== undefined && <span>{listing.distanceKm.toFixed(1)} km away</span>}
      </p>
      {children}
    </li>
  )
}
