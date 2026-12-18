import { type ReactNode } from 'react'
import heart from '../../assets/ui/adeb65b95d0eaea1.svg'
import filledHeart from '../../assets/ui/47b8dcad370e1361.svg'
import trophy from '../../assets/ui/75370c975e3efbf1.svg'
import { cn } from '../utils/cn'
import { TitleBadge } from './TitleBadge'

const FOOTER_BUTTON_CLASS =
  'inline-flex min-h-7 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-ui-muted inherit-font text-[12px] disabled:cursor-default'

interface CommentItemProps {
  author: string
  title?: string
  timeLabel?: string
  dateTime?: string
  side?: ReactNode
  children: ReactNode
  best?: boolean
  likeCount?: number
  liked?: boolean
  onLike?: () => void
  onReply?: () => void
  actions?: ReactNode
  replies?: ReactNode
}

export function CommentItem({
  author,
  title,
  timeLabel,
  dateTime,
  side,
  children,
  best,
  likeCount,
  liked = false,
  onLike,
  onReply,
  actions,
  replies,
}: CommentItemProps) {
  return (
    <article
      className={cn(
        'grid gap-2 rounded-[12px] border border-ui-border bg-white p-3 text-left text-ui-text',
        best && 'border-ui-primary-tint bg-ui-primary-pale',
      )}
    >
      {best && (
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold text-ui-primary-dark">
          <img className="block flex-none" src={trophy} alt="" /> 베스트 의견
        </div>
      )}
      <header className="flex flex-wrap items-center gap-2">
        {side}
        <strong className="text-[14px]">{author}</strong>
        {title && <TitleBadge>{title}</TitleBadge>}
        {timeLabel && (
          <time className="text-[12px] text-ui-muted" dateTime={dateTime}>
            {timeLabel}
          </time>
        )}
        {actions && <div className="ml-auto">{actions}</div>}
      </header>
      <div className="text-[14px] leading-[1.5] wrap-anywhere whitespace-pre-wrap">
        {children}
      </div>
      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {(likeCount !== undefined || onLike) && (
          <button
            className={cn(FOOTER_BUTTON_CLASS, 'aria-pressed:text-ui-danger')}
            type="button"
            aria-label={'공감 ' + (likeCount ?? 0) + '개'}
            aria-pressed={liked}
            disabled={!onLike}
            onClick={onLike}
          >
            <img
              className="block flex-none"
              src={liked ? filledHeart : heart}
              alt=""
            />
            {likeCount ?? 0}
          </button>
        )}
        {onReply && (
          <button
            className={FOOTER_BUTTON_CLASS}
            type="button"
            onClick={onReply}
          >
            답글 달기
          </button>
        )}
      </div>
      {replies}
    </article>
  )
}
