import { useLayoutEffect, useRef, useState } from 'react'
import { reducedMotion } from './motion'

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
    <h2>Keep me close</h2>
    {installed ? <p>You’re on the Home Screen ♡</p> : <p>{ios
      ? 'In Safari, tap Share → Add to Home Screen → Add. Open the new icon to allow notifications.'
      : 'Open your browser menu and choose Install or Add to Home Screen if available.'}</p>}
    {ios && !installed ? null : supported ? <>
      <button onClick={ask}>Allow notifications</button>
      <p role="status">{status || (Notification.permission === 'granted' && 'Permission granted.')}</p>
      <small>Optional. Scheduled reminders aren’t connected yet.</small>
    </> : <p>Notifications need a supported browser and a secure connection.</p>}
    <button className="mt-[4cqw]" onClick={onFinish}>Open my scrapbook →</button>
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
      { background: 'transparent' }, {},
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

  return <section ref={backdrop} className="absolute inset-0 grid place-items-center bg-[#38112138] [perspective:240cqw]" aria-label="A letter for Luci">
    <div ref={envelope} className="relative w-[90%] rounded-[2cqw] p-[3cqw] pb-[17cqw] [background:linear-gradient(140deg,#650d23,#b33950)] shadow-[0_4cqw_9cqw_#32031255]">
      <div className="letter" key={page} ref={paper} tabIndex={-1}>
        {page === 0 ? <>
          <h2>Dear Luci,</h2>
          <p>I wish I could be there for every little thing this year. So I made you a place to keep the moments you’d tell me about on the way home.</p>
          <p>Save the big days, the blurry pictures, and the random Tuesdays that made you laugh. I want you to remember how much life happened in the meantime.</p>
          <p>Love,<br />Arossa ♡</p>
          <button onClick={() => setPage(1)}>Turn the page ↷</button>
        </> : page === 1 ? <>
          <h2>What’s inside?</h2>
          <h3>Five photos a month</h3>
          <p>Tap Record and pick up to five favorites. Add a little caption if you want. You’ll have 20 months to look back on.</p>
          <h3>Little reminders</h3>
          <p>Tap a heart in Reminders when you need a pick-me-up. You can always reread it.</p>
          <button onClick={() => setPage(2)}>Set up my scrapbook →</button>
        </> : <Setup onFinish={onFinish} />}
        <button className="bg-transparent text-wine" onClick={() => page ? setPage(page - 1) : onClose()}>
          {['Close letter', '← Read again', '← What’s inside?'][page]}
        </button>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-[24cqw] [background:linear-gradient(155deg,#b93957,#66061e_50%,#93243f_51%,#57091d)] [clip-path:polygon(0_0,50%_55%,100%_0,100%_100%,0_100%)]" />
      <span className="absolute bottom-[5cqw] left-1/2 z-1 w-[13cqw] -translate-x-1/2 -rotate-12 rounded-full border-[1cqw] border-double border-[#8a562a] bg-radial from-[#fce3aa] to-[#c98b46] text-center font-letter text-[9cqw] leading-[13cqw] font-bold text-[#722033]" aria-hidden="true">♡</span>
    </div>
  </section>
}


