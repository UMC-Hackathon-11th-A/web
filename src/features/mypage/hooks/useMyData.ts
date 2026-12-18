import { useEffect, useState } from 'react'

type LoadState<T> =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'loaded'; data: T }

export function useMyData<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    queueMicrotask(() => {
      if (controller.signal.aborted) return
      load(controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setState({ status: 'loaded', data })
        })
        .catch(() => {
          if (!controller.signal.aborted) setState({ status: 'failed' })
        })
    })

    return () => controller.abort()
  }, [attempt, load])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return { state, retry }
}
