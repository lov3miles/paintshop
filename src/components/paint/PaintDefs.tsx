/**
 * Общие SVG-фильтры «малярки»:
 *  #spray — край как у баллончика: рваная кромка + облако мелких точек (overspray)
 *  #goo   — жидкость: соседние капли сливаются в одну, как свежая краска
 */
export function PaintDefs() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute" style={{ position: 'absolute' }}>
      <defs>
        <filter id="spray" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 -8.2" result="dots" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="halo" />
          <feComposite in="halo" in2="dots" operator="in" result="speckle" />
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="9" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="core" />
          <feGaussianBlur in="core" stdDeviation="0.7" result="soft" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="mist" />
          <feComponentTransfer in="mist" result="mist2"><feFuncA type="linear" slope="0.45" /></feComponentTransfer>
          <feMerge>
            <feMergeNode in="speckle" />
            <feMergeNode in="mist2" />
            <feMergeNode in="soft" />
          </feMerge>
        </filter>
        <filter id="goo" x="-10%" y="-10%" width="120%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
          <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
}
