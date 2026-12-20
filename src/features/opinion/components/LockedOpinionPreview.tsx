import { Chip } from '../../../shared/components/Chip'
import type { OpinionAreaProps } from '../types/opinion'
import { OpinionFilterRail } from './OpinionFilterRail'

const PREVIEW_LINES = ['w-11/12', 'w-4/5', 'w-9/12', 'w-10/12']

export function LockedOpinionPreview({ options }: Pick<OpinionAreaProps, 'options'>) {
  return (
    <section className="grid min-w-0 grid-cols-1" aria-label="잠긴 의견">
      <div className="grid min-w-0 grid-cols-1 opacity-60">
        <div aria-hidden="true" className="flex h-11 items-center rounded-full bg-ui-soft px-4 text-[13px] text-ui-subtle">
          댓글 달기...
        </div>
        <div className="flex min-w-0 items-center gap-3 pt-[26px] pb-2">
          <OpinionFilterRail label="의견 선택지">
            <Chip disabled selected>전체</Chip>
            {options.map((option, index) => (
              <Chip key={option.optionId} disabled className="max-w-56 shrink-0 text-left font-normal [&>span:first-child]:truncate">
                {String.fromCharCode(65 + index)} {option.label}
              </Chip>
            ))}
          </OpinionFilterRail>
          <span aria-hidden="true" className="grid shrink-0 text-[11px] leading-tight text-ui-subtle">
            <span>최신순</span>
            <span>추천순</span>
          </span>
        </div>
      </div>
      <div className="relative">
        <div aria-hidden="true" className="pointer-events-none divide-y divide-ui-border border-b border-ui-border opacity-60 blur-[4px]">
          {PREVIEW_LINES.map((width, index) => (
            <div key={width} className="box-border grid min-h-[103px] grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-3">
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
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-4">
          <p className="m-0 rounded-[12px] bg-white/95 px-4 py-3 text-center text-[14px]/[22px] font-semibold text-ui-strong shadow-sm">
            투표를 먼저 진행해주세요.
          </p>
        </div>
      </div>
    </section>
  )
}
