import { useEffect, useState } from 'react'
import { getOrganisations } from './api'
import DonorPage from './components/DonorPage'
import NgoPage from './components/NgoPage'
import RegisterForm from './components/RegisterForm'

export default function App() {
  const [organisations, setOrganisations] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getOrganisations()
      .then(setOrganisations)
      .catch((err) => setError(err.message))
  }, [])

  const selected = organisations.find((org) => org._id === selectedId)
  const donors = organisations.filter((org) => org.type === 'donor')
  const ngos = organisations.filter((org) => org.type === 'ngo')

  function handleCreated(organisation) {
    setOrganisations([...organisations, organisation])
    setSelectedId(organisation._id)
  }

  const options = (list) =>
    list.map((org) => (
      <option key={org._id} value={org._id}>
        {org.name}
      </option>
    ))

  return (
    <>
      <header>
        <div>
          <h1>Food Rescue</h1>
          <p>Get extra food to people nearby before it goes to waste.</p>
        </div>
        <label>
          Continue as
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            <option value="">New organisation</option>
            <optgroup label="Donors">{options(donors)}</optgroup>
            <optgroup label="NGOs">{options(ngos)}</optgroup>
          </select>
        </label>
      </header>

      <main>
        {error && <p className="error" role="alert">{error}</p>}
        {!selected && <RegisterForm onCreated={handleCreated} />}
        {selected?.type === 'donor' && <DonorPage key={selected._id} donor={selected} />}
        {selected?.type === 'ngo' && <NgoPage key={selected._id} ngo={selected} />}
      </main>
    </>
  )
}
