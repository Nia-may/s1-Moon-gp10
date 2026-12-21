import { useState, useEffect } from 'react'
import './oku.css'

export default function OkuSets() {
  const [largeText, setLargeText] = useState(
    localStorage.getItem('okuLargeText') === 'true'
  )

  const [highContrast, setHighContrast] = useState(
    localStorage.getItem('okuHighContrast') === 'true'
  )

  useEffect(() => {
    document.body.classList.toggle('oku-large-text', largeText)
    localStorage.setItem('okuLargeText', largeText)
  }, [largeText])

  useEffect(() => {
    document.body.classList.toggle('oku-high-contrast', highContrast)
    localStorage.setItem('okuHighContrast', highContrast)
  }, [highContrast])

  return (
    <section className="oku-settings">
      <h2>Accessibility Options</h2>
      <p>Customize your ordering experience.</p>

      <div className="oku-option">
        <div>
          <h3>Large Text</h3>
          <p>Increase text size for easier reading.</p>
        </div>

        <button
          type="button"
          className={largeText ? 'oku-active' : ''}
          aria-pressed={largeText}
          onClick={() => setLargeText(!largeText)}
        >
          {largeText ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="oku-option">
        <div>
          <h3>High Contrast</h3>
          <p>Use stronger colours for better visibility.</p>
        </div>

        <button
          type="button"
          className={highContrast ? 'oku-active' : ''}
          aria-pressed={highContrast}
          onClick={() => setHighContrast(!highContrast)}
        >
          {highContrast ? 'ON' : 'OFF'}
        </button>
      </div>
    </section>
  )
}
