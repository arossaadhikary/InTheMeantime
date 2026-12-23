import { useEffect, useRef, useState } from 'react'
import './Welcome.css'

function Setup() {
  const [status, setStatus] = useState('')
  const installed = window.matchMedia('(display-mode: standalone)').matches
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  const supported = window.isSecureContext && 'Notification' in window && 'serviceWorker' in navigator

  async function ask() {
    try {
      const result = await Notification.requestPermission()
      setStatus(result === 'granted' ? 'Permission granted.' :
        result === 'denied' ? 'Notifications are blocked. You can change this in settings.' :
        'No changes made. You can try again later.')
    } catch {
      setStatus('Couldn’t request permission. Check your browser settings.')
    }
  }

  return <>
    <h2>Keep me close</h2>
    {installed ? <p>You’re on the Home Screen ♡</p> : <p>{ios
      ? 'In Safari, tap Share → Add to Home Screen → Add. Open the new icon to allow notifications.'
      : 'Open your browser menu and choose Install or Add to Home Screen if available.'}</p>}
    {ios && !installed ? null : supported ? <>
      <button className="primary" onClick={ask}>Allow notifications</button>
      <p role="status">{status || (Notification.permission === 'granted' && 'Permission granted.')}</p>
      <small>Optional. Scheduled reminders aren’t connected yet.</small>
    </> : <p>Notifications need a supported browser and a secure connection.</p>}
  </>
}

export default function Welcome({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState(0)
  const paper = useRef<HTMLDivElement>(null)
  useEffect(() => {
    paper.current?.focus({ preventScroll: true })
  }, [page])

  return <section className="welcome" aria-label="A letter for Luci">
    <div className="envelope">
      <div className="letter" key={page} ref={paper} tabIndex={-1}>
        {page === 0 ? <>
          <h2>Dear Luci,</h2>
          <p>I wish I could be there for every little thing this year. So I made you a place to keep the moments you’d tell me about on the way home.</p>
          <p>Save the big days, the blurry pictures, and the random Tuesdays that made you laugh. I want you to remember how much life happened in the meantime.</p>
          <p>Love,<br />Arossa ♡</p>
          <button className="primary" onClick={() => setPage(1)}>Turn the page ↷</button>
        </> : page === 1 ? <>
          <h2>What’s inside?</h2>
          <h3>Five photos a month</h3>
          <p>Tap Record and pick up to five favorites. Add a little caption if you want. You’ll have 20 months to look back on.</p>
          <h3>Little reminders</h3>
          <p>Tap a heart in Reminders when you need a pick-me-up. You can always reread it.</p>
          <button className="primary" onClick={() => setPage(2)}>Set up my scrapbook →</button>
        </> : <Setup />}
        <button className="back" onClick={() => page ? setPage(page - 1) : onClose()}>
          {['Close letter', '← Read again', '← What’s inside?'][page]}
        </button>
      </div>
      <span className="seal" aria-hidden="true">♡</span>
    </div>
  </section>
}
