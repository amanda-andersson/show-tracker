import { act, renderHook } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { useLocalStorage } from '../hooks/useLocalStorage'

describe('useLocalStorage', () => {
  const key = 'showFilter'

  test('returns the initial value when no saved value exists', () => {
    const initialValue = 'All'

    const { result } = renderHook(() => useLocalStorage(key, initialValue))

    expect(result.current[0]).toBe(initialValue)
  })

  test('returns a previously saved value from localStorage', () => {
    localStorage.setItem(key, JSON.stringify('Watching'))

    const { result } = renderHook(() => useLocalStorage(key, 'All'))

    expect(result.current[0]).toBe('Watching')
  })

  test('saves an updated value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage(key, 'All'))

    act(() => {
      result.current[1]('Completed')
    })

    expect(result.current[0]).toBe('Completed')
    expect(localStorage.getItem(key)).toBe(JSON.stringify('Completed'))
  })

  test('preserves an empty string stored in localStorage', () => {
    localStorage.setItem(key, JSON.stringify(''))

    const { result } = renderHook(() => useLocalStorage(key, 'All'))

    expect(result.current[0]).toBe('')
  })

  test('returns the initial value when stored JSON is invalid', () => {
    localStorage.setItem(key, 'Watching')

    const { result } = renderHook(() => useLocalStorage(key, 'All'))

    expect(result.current[0]).toBe('All')
    expect(localStorage.getItem(key)).toBe(JSON.stringify('All'))
  })
})
