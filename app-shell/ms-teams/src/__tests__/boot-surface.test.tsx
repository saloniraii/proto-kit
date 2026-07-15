import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from '../App'

describe('boot surface', () => {
  it('does not render the CoverPageModal welcome mat', () => {
    const { queryByLabelText } = render(<App />)
    expect(
      queryByLabelText('Agentforce Sales in Microsoft Teams welcome mat'),
    ).toBeNull()
  })

  it('does not render the demo-links garage-door variant switcher', () => {
    const { queryByLabelText } = render(<App />)
    expect(queryByLabelText('Variant switcher')).toBeNull()
    expect(queryByLabelText('Back to demo hub')).toBeNull()
  })
})
