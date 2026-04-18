export default function BottomNav({ tab, setTab }) {
  const items = [
    { id: 'home',     label: 'Inicio',  icon: HomeIcon },
    { id: 'focus',    label: 'Foco',    icon: FocusIcon },
    { id: 'achievements', label: 'Logros', icon: TrophyIcon },
  ]

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: 430,
        background: '#FAF9FD',
        borderTop: '1px solid #D3D1C7',
        display: 'flex',
        zIndex: 50,
      }}
    >
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setTab(id)}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            padding: '10px 0 14px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: tab === id ? '#534AB7' : '#888780',
            fontSize: 11,
            fontFamily: 'inherit',
            fontWeight: tab === id ? 500 : 400,
          }}
        >
          <Icon active={tab === id} />
          {label}
        </button>
      ))}
    </nav>
  )
}

function HomeIcon({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z"
        stroke={active ? '#534AB7' : '#888780'} strokeWidth="1.5"
        fill={active ? '#EEEDFE' : 'none'} strokeLinejoin="round"/>
      <path d="M9 21V12h6v9" stroke={active ? '#534AB7' : '#888780'} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

function FocusIcon({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke={active ? '#534AB7' : '#888780'} strokeWidth="1.5"
        fill={active ? '#EEEDFE' : 'none'}/>
      <circle cx="12" cy="12" r="3" fill={active ? '#534AB7' : '#888780'}/>
    </svg>
  )
}

function TrophyIcon({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M8 21h8M12 17v4M7 3h10v7a5 5 0 01-10 0V3z"
        stroke={active ? '#534AB7' : '#888780'} strokeWidth="1.5" strokeLinecap="round"
        fill={active ? '#EEEDFE' : 'none'}/>
      <path d="M7 6H4a1 1 0 00-1 1v1a4 4 0 004 4M17 6h3a1 1 0 011 1v1a4 4 0 01-4 4"
        stroke={active ? '#534AB7' : '#888780'} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}
