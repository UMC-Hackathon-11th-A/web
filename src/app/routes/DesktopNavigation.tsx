import logo from '../../assets/ui/860c203f2dea6d35.svg'
import { AppLink } from '../../shared/components/AppLink'
import { NavigationIcon } from '../../shared/components/NavigationIcon'
import { cn } from '../../shared/utils/cn'
import { getActiveTab, MY_ROUTES, TAB_ROUTES, TRIAL_WRITE_PATH, type AppRoute } from './routes'

const links = [
  ['home', '홈', TAB_ROUTES.home],
  ['categories', '카테고리', TAB_ROUTES.categories],
  ['shorts', '숏폼', TAB_ROUTES.shorts],
  ['my', '마이', TAB_ROUTES.my],
  ['write', '글쓰기', TRIAL_WRITE_PATH],
  ['settings', '앱 설정', MY_ROUTES.settings],
] as const

export function DesktopNavigation({ route }: { route: AppRoute }) {
  const compact = route.name === 'shorts'
  const active = route.name === 'settings' ? 'settings' : getActiveTab(route)

  return (
    <nav
      aria-label="주요 메뉴"
      className={cn(
        'fixed inset-y-0 left-0 z-10 box-border flex w-[var(--sidebar-width)] flex-col gap-1 overflow-y-auto border-r border-ui-soft bg-white px-4 py-5',
      )}
    >
      <AppLink
        href={TAB_ROUTES.home}
        className="mb-auto flex min-h-12 items-center gap-3 px-2 pb-6 text-[21px] font-extrabold tracking-tight text-ui-strong no-underline focus-visible:outline-ui-primary"
        aria-label="버드나무 홈"
      >
        <img src={logo} alt="" />
        {!compact && '버드나무'}
      </AppLink>
      {links.map(([name, label, href]) => (
        <AppLink
          key={name}
          href={href}
          title={compact ? label : undefined}
          aria-label={label}
          aria-current={active === name ? 'page' : undefined}
          className={cn(
            'flex min-h-12 items-center gap-4 rounded-[14px] text-[16px] font-medium text-ui-text no-underline transition-colors hover:bg-ui-soft focus-visible:outline-ui-primary',
            compact ? 'justify-center' : 'px-4',
            name === 'settings' && 'mt-auto',
            name === 'write' && 'mt-4 mb-6 text-ui-primary-dark',
            active === name && 'bg-ui-primary-pale font-bold text-ui-primary-dark hover:bg-ui-primary-pale',
          )}
        >
          <NavigationIcon name={name} />
          {!compact && label}
        </AppLink>
      ))}
    </nav>
  )
}
