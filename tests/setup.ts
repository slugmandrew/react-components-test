import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

/** runs a cleanup after each test case, including preferences saved to local storage */
afterEach(() => {
  cleanup()
  window.localStorage.clear()
});

/** Prevents "TypeError: window.matchMedia" on Mantine components that use window.matchMedia. https://github.com/vitest-dev/vitest/issues/821#issuecomment-1046954558 */
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})
