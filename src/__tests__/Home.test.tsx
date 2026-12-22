import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, test, vi } from 'vitest'
import { API_URL } from '../config'
import Home from '../pages/Home'
import type { Show } from '../types/Show'

describe('Home', () => {
  test('displays shows after successfully fetching them', async () => {
    const mockShows: Show[] = [
      { id: '1', title: 'The Office', status: 'Watching' },
      { id: '2', title: 'Breaking Bad', status: 'Completed' },
    ]
    vi.mocked(fetch).mockResolvedValueOnce(Response.json(mockShows))

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    )

    expect(screen.getByText('Loading shows...')).toBeInTheDocument()
    const firstShow = await screen.findByRole('link', { name: 'The Office' })
    const secondShow = screen.getByRole('link', { name: 'Breaking Bad' })
    expect(firstShow).toHaveAttribute('href', '/shows/1')
    expect(secondShow).toHaveAttribute('href', '/shows/2')
    expect(screen.queryByText('Loading shows...')).not.toBeInTheDocument()
    expect(fetch).toHaveBeenCalledExactlyOnceWith(API_URL)
  })

  test('displays an error message when fetching shows fails', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 500 }))

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    )

    expect(screen.getByText('Loading shows...')).toBeInTheDocument()
    const error = await screen.findByText('Something went wrong. Please try again.')
    expect(error).toBeInTheDocument()
    expect(screen.queryByText('Loading shows...')).not.toBeInTheDocument()
    expect(screen.queryAllByRole('link')).toHaveLength(0)
    expect(fetch).toHaveBeenCalledExactlyOnceWith(API_URL)
  })
})
