import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, test, vi } from 'vitest'
import { API_URL } from '../config'
import ShowDetails from '../pages/ShowDetails'
import type { Show } from '../types/Show'

describe('ShowDetails', () => {
  test('does not delete a show when confirmation is cancelled', async () => {
    const mockShow: Show = { id: '1', title: 'The Office', category: 'Comedy' }
    vi.mocked(fetch).mockResolvedValueOnce(Response.json(mockShow))

    render(
      <MemoryRouter initialEntries={['/shows/1']}>
        <Routes>
          <Route path="/shows/:id" element={<ShowDetails />} />
        </Routes>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: /The Office/ })
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false)

    fireEvent.click(screen.getByRole('button', { name: 'Delete Show' }))

    expect(confirmSpy).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledExactlyOnceWith(`${API_URL}/1`)
    expect(screen.getByRole('heading', { name: /The Office/ })).toBeInTheDocument()
  })
})
