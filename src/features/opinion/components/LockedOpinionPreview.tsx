import { Chip } from '../../../shared/components/Chip'
import type { OpinionAreaProps } from '../types/opinion'

const PREVIEW_LINES = ['w-11/12', 'w-4/5', 'w-9/12', 'w-10/12']

export function LockedOpinionPreview({ options }: Pick<OpinionAreaProps, 'options'>) {
  return (
    <section className="grid gap-3" aria-label="잠긴 의견">
      <div className="grid gap-3 opacity-60">
        <div aria-hidden="true" className="rounded-full bg-ui-soft px-4 py-3 text-[13px] text-ui-subtle">
          댓글 달기...
        </div>
        <div className="flex items-start gap-2">
          <div role="group" aria-label="의견 선택지" className="flex min-w-0 flex-1 flex-wrap gap-2">
            <Chip disabled selected>전체</Chip>
            {options.map((option, index) => (
              <Chip key={option.optionId} disabled className="max-w-full wrap-anywhere text-left font-normal">
                {String.fromCharCode(65 + index)} {option.label}
              </Chip>
            ))}
          </div>
          <span aria-hidden="true" className="inline-flex min-h-9 shrink-0 items-center text-[12px] font-bold text-ui-primary-dark">↕ 최신순</span>
        </div>
        <div aria-hidden="true" className="pointer-events-none divide-y divide-ui-border border-b border-ui-border blur-[4px]">
          {PREVIEW_LINES.map((width, index) => (
            <div key={width} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
              <div className="grid gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className={'h-4 w-4 rounded-sm ' + (index % 2 === 0 ? 'bg-ui-primary-tint' : 'bg-ui-border')} />
                  <span className="h-2.5 w-8 rounded bg-ui-muted" />
                  <span className="h-3 w-14 rounded bg-ui-primary-tint" />
                  <span className="h-2.5 w-5 rounded bg-ui-disabled" />
                </div>
                <span className={'h-2.5 rounded bg-ui-muted ' + width} />
                <span className="h-2.5 w-20 rounded bg-ui-disabled" />
              </div>
              <span className="h-5 w-5 rounded-full border-2 border-ui-disabled" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
