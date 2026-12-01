import { useEffect, useState } from 'react'
import { apiGet } from './api/client'
import type { HealthResponse } from './types/api'

type ApiStatus = 'checking' | 'online' | 'offline'

function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking')

  useEffect(() => {
    apiGet<HealthResponse>('/health')
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'))
  }, [])

  return (
    <main className="app">
      <h1>Task Management</h1>
      <p>Project setup complete. The task board is coming next.</p>
      <p className={`api-status api-status--${apiStatus}`}>API: {apiStatus}</p>
    </main>
  )
}

export default App
