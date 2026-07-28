const futureRasterAsset = '/assets/reader-designer.png'

export function ReaderDesignerFigure() {
  return (
    <figure
      aria-label="一位在桌前阅读、绘图的匿名人物剪影"
      className="reader-designer"
      data-replacement-asset={futureRasterAsset}
      role="img"
    >
      <svg
        aria-hidden="true"
        className="reader-designer__art"
        viewBox="0 0 520 330"
      >
        <defs>
          <filter id="paper-edge" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence baseFrequency="0.025" numOctaves="2" result="noise" seed="11" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
          </filter>
          <linearGradient id="figure-paper" x1="0" x2="1">
            <stop offset="0" stopColor="#d8cbb8" />
            <stop offset="0.54" stopColor="#f0e9de" />
            <stop offset="1" stopColor="#b6a894" />
          </linearGradient>
        </defs>

        <ellipse cx="273" cy="307" fill="#27231f" opacity=".16" rx="211" ry="12" />
        <g filter="url(#paper-edge)">
          <path d="M116 252h334l24 49H85z" fill="#665044" />
          <path d="M98 244h354v18H98z" fill="#27231f" />
          <path d="M182 243l18-90 95-12 56 102z" fill="#35312c" />
          <path d="M211 160c20-24 49-33 78-20l-10 64-77 1z" fill="#49433b" />
          <ellipse cx="259" cy="104" fill="url(#figure-paper)" rx="35" ry="42" />
          <path d="M226 102c2-36 19-54 48-43 16 6 23 25 20 45l-18-19-46 8z" fill="#27231f" />
          <path d="M284 97c5 31-1 47-20 55l-32-15 12-8 33 3z" fill="#b6a894" opacity=".55" />
          <path d="M211 166l-76 53 19 19 96-45z" fill="#3a3631" />
          <path d="M292 159l89 58-12 24-105-48z" fill="#2e2a26" />
          <path d="M128 216l42 12-10 25-52-16z" fill="#d8cbb8" />
          <path d="M360 213l43 12-4 25-50-10z" fill="#d8cbb8" />
          <path d="M107 225l72 7 47 24-119-6z" fill="#eee6d9" stroke="#27231f" strokeWidth="3" />
          <path d="M177 232l49 24 48-25-2 29-46 12-49-17z" fill="#b6a894" stroke="#27231f" strokeWidth="3" />
          <path d="M318 234l94-11 29 29-125 8z" fill="#e8e0d2" stroke="#27231f" strokeWidth="3" />
          <path d="M333 243l55-8M349 252l42-8M370 229l18 27" fill="none" stroke="#824d40" strokeWidth="2" />
          <path d="M402 228l-8-107M388 121h51l-23-36z" fill="none" stroke="#27231f" strokeWidth="5" />
          <path d="M412 84h32l18 28h-58z" fill="#27231f" />
          <circle cx="394" cy="116" fill="#27231f" r="8" />
          <path d="M82 254l11-78 10 78M76 176h34" fill="none" stroke="#27231f" strokeWidth="5" />
          <path d="M68 176h50l-12-24H80z" fill="#6a6c59" />
          <path d="M398 233l45-47M421 198l23 2" fill="none" stroke="#824d40" strokeWidth="3" />
        </g>
      </svg>
      <figcaption>READER / DESIGNER · ANONYMOUS STUDY</figcaption>
    </figure>
  )
}
