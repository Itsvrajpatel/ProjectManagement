import { useEffect, useState } from 'react'

/**
 * Pretends to wait for an API. Our data is local, so this simulates network
 * latency to show the skeleton UI. Replace with RTK Query / createAsyncThunk's
 * `pending` state when a real backend exists.
 */
export function useSimulatedLoad(ms = 600) {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(timer)
  }, [ms])

  return loading
}
