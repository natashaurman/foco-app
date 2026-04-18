export default function Buddy({ mood = 'neutral', size = 80 }) {
  const faces = {
    neutral:   { eyes: '● ●', mouth: '—' },
    happy:     { eyes: '^ ^', mouth: '◡' },
    veryhappy: { eyes: '^ ^', mouth: '◡◡' },
  }

  const colors = {
    neutral:   { bg: '#EEEDFE', face: '#534AB7' },
    happy:     { bg: '#EEEDFE', face: '#534AB7' },
    veryhappy: { bg: '#534AB7', face: '#EEEDFE' },
  }

  const c = colors[mood]

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill={c.bg} stroke="#534AB7" strokeWidth="1"/>
      {/* Eyes */}
      <circle cx="29" cy="35" r="4" fill={c.face}/>
      <circle cx="51" cy="35" r="4" fill={c.face}/>
      {/* Pupils on happy */}
      {mood !== 'neutral' && (
        <>
          <circle cx="30" cy="33" r="1.5" fill={mood === 'veryhappy' ? c.bg : '#fff'} opacity="0.8"/>
          <circle cx="52" cy="33" r="1.5" fill={mood === 'veryhappy' ? c.bg : '#fff'} opacity="0.8"/>
        </>
      )}
      {/* Mouth */}
      {mood === 'neutral' && (
        <rect x="30" y="50" width="20" height="2.5" rx="1.25" fill={c.face}/>
      )}
      {mood === 'happy' && (
        <path d="M 28 48 Q 40 58 52 48" stroke={c.face} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      )}
      {mood === 'veryhappy' && (
        <path d="M 26 47 Q 40 62 54 47" stroke={c.face} strokeWidth="3" fill="none" strokeLinecap="round"/>
      )}
      {/* Rosy cheeks on veryhappy */}
      {mood === 'veryhappy' && (
        <>
          <circle cx="22" cy="44" r="5" fill="#D4537E" opacity="0.25"/>
          <circle cx="58" cy="44" r="5" fill="#D4537E" opacity="0.25"/>
        </>
      )}
    </svg>
  )
}
