import type { ReactNode } from 'react'

export function EditorFrame({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <section className="min-[1024px]:pb-5">
      <div className="max-[1024px]:-mx-5">{header}</div>
      {children}
    </section>
  )
}
