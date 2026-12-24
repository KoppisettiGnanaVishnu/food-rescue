import { useState } from 'react'
import { createOrganisation } from '../api'

const emptyForm = { name: '', type: 'donor', phone: '', latitude: '', longitude: '' }

export default function RegisterForm({ onCreated }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function fillLocation() {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setForm((old) => ({
          ...old,
          latitude: coords.latitude.toFixed(5),
          longitude: coords.longitude.toFixed(5),
        })),
      () => setError('Could not get your location. Please type it in.'),
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const organisation = await createOrganisation(form)
      setForm(emptyForm)
      onCreated(organisation)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Register an organisation</h2>
      <label>
        Type
        <select name="type" value={form.type} onChange={update}>
          <option value="donor">Donor (has extra food)</option>
          <option value="ngo">NGO (collects food)</option>
        </select>
      </label>
      <label>
        Name
        <input name="name" value={form.name} onChange={update} required />
      </label>
      <label>
        Phone
        <input
          name="phone"
          type="tel"
          pattern="[0-9]{10}"
          title="10-digit phone number"
          value={form.phone}
          onChange={update}
          required
        />
      </label>
      <div className="row">
        <label>
          Latitude
          <input name="latitude" type="number" step="any" min="-90" max="90" value={form.latitude} onChange={update} required />
        </label>
        <label>
          Longitude
          <input name="longitude" type="number" step="any" min="-180" max="180" value={form.longitude} onChange={update} required />
        </label>
      </div>
      <button type="button" className="secondary" onClick={fillLocation}>
        Use my current location
      </button>
      {error && <p className="error" role="alert">{error}</p>}
      <button>Register</button>
    </form>
  )
}
