import logo from './assets/luci/lettering/l-logo-full.png'

export default function HomeLogo({ onHome }: { onHome: () => void }) {
  return (
    <button type="button" onClick={onHome} aria-label="In the Meantime — scrapbook home"
      style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', width: '44cqw', margin: '3cqw auto 2cqw' }}>
      <img src={logo} alt="" style={{ width: '100%', display: 'block' }}/>
    </button>
  )
}
