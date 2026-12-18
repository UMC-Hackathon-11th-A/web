export function StatusBar({ time = '9:41' }: { time?: string }) {
  return (
    <div
      className="flex h-[47px] items-center justify-between bg-white px-6 py-0 font-bold"
      aria-hidden="true"
    >
      <span>{time}</span>
      <span className="h-[11px] w-[34px] rounded-[3px] bg-ui-text" />
    </div>
  )
}
