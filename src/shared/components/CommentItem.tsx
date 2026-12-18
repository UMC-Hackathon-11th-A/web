import './CommentItem.css'

import { type ReactNode } from 'react'
import heart from '../../assets/ui/adeb65b95d0eaea1.svg'
import filledHeart from '../../assets/ui/47b8dcad370e1361.svg'
import trophy from '../../assets/ui/75370c975e3efbf1.svg'
import { TitleBadge } from './TitleBadge'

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
    <article className="ui-comment-item" data-best={best}>
      {best && (
        <div className="ui-comment-item-best">
          <img className="ui-icon" src={trophy} alt="" /> 베스트 의견
        </div>
      )}
      <header className="ui-comment-item-header">
        {side}
        <strong>{author}</strong>
        {title && <TitleBadge>{title}</TitleBadge>}
        {timeLabel && <time dateTime={dateTime}>{timeLabel}</time>}
        {actions && <div className="ui-comment-item-actions">{actions}</div>}
      </header>
      <div className="ui-comment-item-message">{children}</div>
      <div className="ui-comment-item-footer">
        {(likeCount !== undefined || onLike) && (
          <button
            type="button"
            aria-label={'공감 ' + (likeCount ?? 0) + '개'}
            aria-pressed={liked}
            disabled={!onLike}
            onClick={onLike}
          >
            <img className="ui-icon" src={liked ? filledHeart : heart} alt="" />
            {likeCount ?? 0}
          </button>
        )}
        {onReply && (
          <button type="button" onClick={onReply}>
            답글 달기
          </button>
        )}
      </div>
      {replies}
    </article>
  )
}
