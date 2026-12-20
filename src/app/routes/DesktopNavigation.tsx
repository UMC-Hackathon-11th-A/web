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

const LABEL_CLASS = 'invisible whitespace-nowrap group-hover/sidebar:visible group-has-[:focus-visible]/sidebar:visible'

export function DesktopNavigation({ route }: { route: AppRoute }) {
  const active = route.name === 'settings' || route.name === 'write' ? route.name : getActiveTab(route)

  return (
    <nav
      aria-label="주요 메뉴"
      className="group/sidebar fixed inset-y-0 left-0 z-10 box-border flex w-[var(--sidebar-width)] flex-col overflow-x-hidden overflow-y-auto bg-white px-4 py-6 hover:w-[232px] has-[:focus-visible]:w-[232px] motion-safe:transition-[width] motion-safe:duration-200"
    >
      <AppLink
        href={TAB_ROUTES.home}
        className="flex h-16 shrink-0 items-start gap-2.5 px-2 text-ui-strong no-underline focus-visible:outline-ui-primary"
        aria-label="버드나무 홈"
      >
        <img className="block shrink-0" src={logo} alt="" />
        <span className={cn(LABEL_CLASS, 'mt-[3px] font-brand text-[18px]/[26px] font-bold tracking-normal')}>
          버드나무
        </span>
      </AppLink>
      <div className="flex flex-1 flex-col gap-1">
        {links.map(([name, label, href]) => (
          <AppLink
            key={name}
            href={href}
            aria-label={label}
            aria-current={active === name ? 'page' : undefined}
            className={cn(
              'flex min-h-12 shrink-0 items-center gap-3 rounded-[16px] px-3 text-[16px]/[24px] font-medium tracking-normal text-ui-text no-underline transition-colors hover:bg-ui-soft focus-visible:outline-ui-primary',
              name === 'home' && 'mt-[max(16px,calc(50svh_-_224px))]',
              name === 'settings' && 'mt-auto',
              name === 'write' && 'text-ui-primary-dark',
              active === name && 'bg-ui-primary-pale font-bold text-ui-primary-dark hover:bg-ui-primary-pale',
            )}
          >
            <NavigationIcon name={name} className="shrink-0" />
            <span className={LABEL_CLASS}>
              {label}
            </span>
          </AppLink>
        ))}
      </div>
    </nav>
  )
}
