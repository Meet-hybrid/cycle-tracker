import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = 'http://localhost:5000/api'

// Phase colors
const phaseColors = {
  menstrual:  { bg: '#2d1515', border: '#c53030', text: '#fc8181', emoji: '🔴' },
  follicular: { bg: '#1a2535', border: '#2b6cb0', text: '#90cdf4', emoji: '🌱' },
  ovulation:  { bg: '#1a2d1a', border: '#276749', text: '#9ae6b4', emoji: '✨' },
  luteal:     { bg: '#2d2415', border: '#c05621', text: '#fbd38d', emoji: '🌙' },
}

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const token = localStorage.getItem('token')

  const [cycle, setCycle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Form state for updating cycle data
  const [lastPeriodDate, setLastPeriodDate] = useState('')
  const [cycleLength, setCycleLength] = useState(28)
  const [periodLength, setPeriodLength] = useState(5)

  // Fetch existing cycle data on load
  useEffect(() => {
    fetchCycleData()
  }, [])

  const fetchCycleData = async () => {
    try {
      const res = await axios.get(`${API}/cycle/predict`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCycle(res.data.cycle)
      setLastPeriodDate(res.data.cycle.lastPeriodDate)
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Failed to load cycle data')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const res = await axios.post(
        `${API}/cycle/save`,
        { lastPeriodDate, cycleLength, periodLength },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setCycle(res.data.cycle)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const phase = cycle ? phaseColors[cycle.phase] : null

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px 20px' }}>

      {/* Top bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <div style={{ fontSize: '24px' }}>🌸</div>
          <p style={{ color: '#888', fontSize: '13px', marginTop: '2px' }}>{user.email}</p>
        </div>
        <button onClick={handleLogout} style={{
          width: 'auto', padding: '8px 16px',
          background: 'transparent', border: '1px solid #333',
          color: '#888', fontSize: '13px', borderRadius: '8px'
        }}>
          Logout
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {/* Phase card */}
      {cycle && phase && (
        <div style={{
          background: phase.bg,
          border: `1px solid ${phase.border}`,
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>{phase.emoji}</div>
          <h2 style={{ color: phase.text, textTransform: 'capitalize', fontSize: '20px' }}>
            {cycle.phase} phase
          </h2>
          <p style={{ color: '#aaa', marginTop: '6px', fontSize: '14px', lineHeight: '1.5' }}>
            {cycle.phaseDescription}
          </p>
        </div>
      )}

      {/* Stats grid */}
      {cycle && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '24px'
        }}>
          {[
            { label: 'Cycle day', value: `Day ${cycle.currentCycleDay}` },
            { label: 'Days until next period', value: `${cycle.daysUntilNextPeriod} days` },
            { label: 'Next period', value: cycle.nextPeriodDate },
            { label: 'Ovulation date', value: cycle.ovulationDate },
          ].map((stat) => (
            <div key={stat.label} style={{
              background: '#1a1a1a',
              border: '1px solid #2a2a2a',
              borderRadius: '12px',
              padding: '16px'
            }}>
              <p style={{ color: '#888', fontSize: '12px', marginBottom: '6px' }}>{stat.label}</p>
              <p style={{ fontSize: '16px', fontWeight: '600' }}>{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Update cycle form */}
      <div style={{
        background: '#1a1a1a',
        border: '1px solid #2a2a2a',
        borderRadius: '16px',
        padding: '24px'
      }}>
        <h3 style={{ marginBottom: '20px', fontSize: '16px' }}>
          {cycle ? 'Update cycle data' : 'Enter your cycle data'}
        </h3>

        <form onSubmit={handleSave}>
          <label>First day of last period</label>
          <input
            type="date"
            value={lastPeriodDate}
            onChange={(e) => setLastPeriodDate(e.target.value)}
            required
          />

          <label>Cycle length (days)</label>
          <input
            type="number"
            min="21" max="45"
            value={cycleLength}
            onChange={(e) => setCycleLength(Number(e.target.value))}
            required
          />

          <label>Period length (days)</label>
          <input
            type="number"
            min="2" max="10"
            value={periodLength}
            onChange={(e) => setPeriodLength(Number(e.target.value))}
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : cycle ? 'Update cycle' : 'Save cycle data'}
          </button>
        </form>
      </div>

      {loading && (
        <p style={{ textAlign: 'center', color: '#888', marginTop: '40px' }}>
          Loading your cycle data...
        </p>
      )}
    </div>
  )
}