import name from './assets/luci/lettering/l-name.png'
import home from './assets/shared/home.png'
import logo from './assets/luci/lettering/l-logo-full.png'

export default function HomeLogo({ onHome }: { onHome: () => void }) {
  return (
    <button type="button" onClick={onHome} aria-label="In the Meantime — scrapbook home"
      className="mx-auto mt-[3cqw] mb-[2cqw] w-[44cqw]">
      <img src={logo} alt="" className="w-full"/>
    </button>
  )
}

export function PageFooter({ onHome }: { onHome: () => void }) {
  return (
    <footer className="relative h-[14cqw] border-t border-rule">
      <img src={name} alt="Luci" className="absolute top-[1cqw] w-[27cqw]"/>
      <button aria-label="Home" onClick={onHome} className="absolute -right-[3cqw] w-[17cqw] h-full">
        <img alt="" src={home} className="absolute w-[130%] -left-[4%] top-[3%]"/>
      </button>
    </footer>
  )
}
