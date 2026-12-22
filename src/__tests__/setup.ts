import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

function blockFetch() {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Unexpected API request')))
}

// Block requests even while test modules are being imported.
blockFetch()

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  blockFetch()
})
