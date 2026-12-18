import trophy from '../../assets/ui/75370c975e3efbf1.svg'

export function TitleBadge({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[4px] bg-ui-primary-pale px-1.5 py-0.5 text-[11px] leading-[1.3] font-bold text-ui-primary-dark">
      <img className="block h-auto w-3 flex-none" src={trophy} alt="" />
      {children}
    </span>
  )
}
