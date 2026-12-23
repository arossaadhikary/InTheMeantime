import { useLayoutEffect, useRef, useState } from 'react'
import { styles, reducedMotion } from './styles'

function Setup({ onFinish }: { onFinish: () => void }) {
  const [status, setStatus] = useState('')
  const installed = window.matchMedia('(display-mode: standalone)').matches
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  const supported = window.isSecureContext && 'Notification' in window && 'serviceWorker' in navigator

  async function ask() {
    try {
      const result = await Notification.requestPermission()
      if (result === 'granted') return onFinish()
      setStatus(result === 'denied' ? 'Notifications are blocked. You can change this in settings.' :
        'No changes made. You can try again later.')
    } catch {
      setStatus('Couldn’t request permission. Check your browser settings.')
    }
  }

  return <>
    <h2 style={styles.headingText}>Keep me close</h2>
    {installed ? <p style={styles.paragraph}>You’re on the Home Screen ♡</p> : <p style={styles.paragraph}>{ios
      ? 'In Safari, tap Share → Add to Home Screen → Add. Open the new icon to allow notifications.'
      : 'Open your browser menu and choose Install or Add to Home Screen if available.'}</p>}
    {ios && !installed ? null : supported ? <>
      <button style={styles.primary} onClick={ask}>Allow notifications</button>
      <p style={styles.paragraph} role="status">{status || (Notification.permission === 'granted' && 'Permission granted.')}</p>
      <small>Optional. Scheduled reminders aren’t connected yet.</small>
    </> : <p style={styles.paragraph}>Notifications need a supported browser and a secure connection.</p>}
    <button style={{ ...styles.primary, marginTop: '4cqw' }} onClick={onFinish}>Open my scrapbook →</button>
  </>
}

export default function Welcome({ onClose, onFinish }: { onClose: () => void; onFinish: () => void }) {
  const [page, setPage] = useState(0)
  const envelope = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const rise = envelope.current?.animate([
      { transform: 'translateY(125%) rotate(-5deg)' },
      { transform: 'none' },
    ], { duration: 950, easing: 'cubic-bezier(.22,.75,.24,1)' })
    const dim = backdrop.current?.animate([
      { background: 'transparent' }, { background: styles.welcome.background },
    ], 850)
    return () => {
      rise?.cancel()
      dim?.cancel()
    }
  }, [])

  const paper = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    paper.current?.focus({ preventScroll: true })
    if (reducedMotion()) return
    const turn = paper.current?.animate([
      { transform: 'perspective(180cqw) rotateY(-88deg)' },
      { transform: 'none' },
    ], { duration: 500, easing: 'ease-out' })
    return () => turn?.cancel()
  }, [page])

  return <section ref={backdrop} style={styles.welcome} aria-label="A letter for Luci">
    <div ref={envelope} style={styles.envelope}>
      <div style={styles.letter} key={page} ref={paper} tabIndex={-1}>
        {page === 0 ? <>
          <h2 style={styles.headingText}>Dear Luci,</h2>
          <p style={styles.paragraph}>I wish I could be there for every little thing this year. So I made you a place to keep the moments you’d tell me about on the way home.</p>
          <p style={styles.paragraph}>Save the big days, the blurry pictures, and the random Tuesdays that made you laugh. I want you to remember how much life happened in the meantime.</p>
          <p style={styles.paragraph}>Love,<br />Arossa ♡</p>
          <button style={styles.primary} onClick={() => setPage(1)}>Turn the page ↷</button>
        </> : page === 1 ? <>
          <h2 style={styles.headingText}>What’s inside?</h2>
          <h3 style={styles.subheading}>Five photos a month</h3>
          <p style={styles.paragraph}>Tap Record and pick up to five favorites. Add a little caption if you want. You’ll have 20 months to look back on.</p>
          <h3 style={styles.subheading}>Little reminders</h3>
          <p style={styles.paragraph}>Tap a heart in Reminders when you need a pick-me-up. You can always reread it.</p>
          <button style={styles.primary} onClick={() => setPage(2)}>Set up my scrapbook →</button>
        </> : <Setup onFinish={onFinish} />}
        <button style={styles.back} onClick={() => page ? setPage(page - 1) : onClose()}>
          {['Close letter', '← Read again', '← What’s inside?'][page]}
        </button>
      </div>
      <span style={styles.flap} />
      <span style={styles.seal} aria-hidden="true">♡</span>
    </div>
  </section>
}

