import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useShare } from '@/composables/useShare'

describe('useShare', () => {
  const writeText = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    writeText.mockReset()
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('sets copied on success and clears it again after the timeout', async () => {
    writeText.mockResolvedValue(undefined)

    const { copied, error, shareToClipboard } = useShare()
    await shareToClipboard('Pikachu, Electric')

    expect(writeText).toHaveBeenCalledWith('Pikachu, Electric')
    expect(copied.value).toBe(true)
    expect(error.value).toBe(false)

    vi.advanceTimersByTime(2000)
    expect(copied.value).toBe(false)
  })

  it('sets error instead of throwing when the clipboard write is rejected', async () => {
    writeText.mockRejectedValue(new Error('denied'))

    const { copied, error, shareToClipboard } = useShare()
    await shareToClipboard('Pikachu, Electric')

    expect(copied.value).toBe(false)
    expect(error.value).toBe(true)

    vi.advanceTimersByTime(2000)
    expect(error.value).toBe(false)
  })

  it('restarts the reset timer on a second call instead of letting the first one fire early', async () => {
    writeText.mockResolvedValue(undefined)

    const { copied, shareToClipboard } = useShare()
    await shareToClipboard('first')
    vi.advanceTimersByTime(1000) // halfway through the first 2s window
    await shareToClipboard('second') // restarts the window

    vi.advanceTimersByTime(1000) // 2000ms since "first", only 1000ms since "second"
    expect(copied.value).toBe(true)

    vi.advanceTimersByTime(1000) // now 2000ms since "second"
    expect(copied.value).toBe(false)
  })
})
