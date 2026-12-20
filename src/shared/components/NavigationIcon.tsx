import settingsIcon from '../../assets/ui/settings-line.svg'

const paths = {
  home: 'M3 10 12 2.5 21 10v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  categories: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  shorts: 'M8 2.5h8a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-11a4 4 0 0 1 4-4ZM10 8.5l5 3.5-5 3.5Z',
  my: 'M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM4 21a8 6 0 0 1 16 0',
  write: 'm14 6 4 4M4 16 17 3a2.83 2.83 0 0 1 4 4L8 20l-5 1ZM14 21h7',
}

export function NavigationIcon({ name, className }: { name: keyof typeof paths | 'settings'; className?: string }) {
  if (name === 'settings') {
    return <img className={className} src={settingsIcon} width={24} height={24} alt="" />
  }

  return (
    <svg
      className={className}
      width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
