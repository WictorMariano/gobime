import Image from 'next/image';

const newClientLogos = [
  ['agencia-machado', 'Agência Machado'], ['aura-labs', 'Aura Labs'],
  ['bcripto', 'Bcripto'], ['caminho-soberano', 'Caminho Soberano'],
  ['catarina', 'Catarina'], ['compra-far', 'Compra Far'],
  ['amaral-carneiro', 'Amaral Carneiro'], ['fabiio-otica', 'Fábio Ótica'],
  ['maxz-frame', 'Maxz Frame'], ['nube-smart', 'Nube Smart'],
  ['verssato-moveis', 'Verssato Móveis'],
] as const;

export const clientLogos = [
  ['/testimonials/noxglobal-logo.png', 'Noxglobal'],
  ['/testimonials/limpsete-logo.png', 'Limpsete'],
  ['/testimonials/cal-logo.png', 'Câmara Arbitral Libertária'],
  ['/images/client-logos/talc-comercio.png', 'Talc Comércio'],
  ['/testimonials/click-epico.png', 'Click Épico'],
  ['/testimonials/infinity-comercial-ia.png', 'Infinity Comercial e IA'],
  ['/testimonials/assine-itv-logo.png', 'Assine iTv'],
  ['/testimonials/hostiz-logo.png', 'Hostiz'],
  ['/testimonials/broker-agent.png', 'Broker Agent'],
  ['/testimonials/ordemflux.png', 'OrdemFlux'],
  ['/testimonials/super-mais.png', 'Supermais'],
  ['/images/client-logos/gs-sports.png', 'GS Sports'],
  ...newClientLogos.map(([file, name]) => [`/images/client-logos/${file}.png`, name] as const),
] as const;

export function ClientLogoMarquee() {
  return <div className="r-logo-marquee" tabIndex={0} role="region" aria-label="Clientes da Gobime. Foque esta faixa para pausar o movimento.">
    <div className="r-logo-track">
      {[false, true].map(duplicate => <ul className="r-logo-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
        {clientLogos.map(([src, name]) => <li className={name === 'Noxglobal' ? 'r-logo-tile r-logo-tile-light' : 'r-logo-tile'} key={src}>
          <Image unoptimized src={src} alt={duplicate ? '' : `Logotipo de ${name}`} width={48} height={48} loading="eager" />
        </li>)}
      </ul>)}
    </div>
  </div>;
}
