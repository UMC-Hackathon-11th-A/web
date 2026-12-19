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
  const active = route.name === 'settings' || route.name === 'write' ? route.name : getActiveTab(route)

  return (
    <nav
      aria-label="주요 메뉴"
      className="group/sidebar fixed inset-y-0 left-0 z-10 box-border flex w-[var(--sidebar-width)] flex-col gap-1 overflow-x-hidden overflow-y-auto bg-white px-4 py-5 hover:w-[232px] hover:shadow-lg has-[:focus-visible]:w-[232px] has-[:focus-visible]:shadow-lg motion-safe:transition-[width,box-shadow] motion-safe:duration-200"
    >
      <AppLink
        href={TAB_ROUTES.home}
        className="relative mb-auto flex min-h-16 shrink-0 items-start gap-3 px-2 pt-1 text-[21px] font-extrabold tracking-tight text-ui-strong no-underline focus-visible:outline-ui-primary"
        aria-label="버드나무 홈"
      >
        <img className="block shrink-0" src={logo} alt="" />
        <span className="sr-only group-hover/sidebar:not-sr-only group-has-[:focus-visible]/sidebar:not-sr-only whitespace-nowrap">
          버드나무
        </span>
        <span aria-hidden="true" className="absolute top-10 left-0 w-12 text-center text-[11px] leading-4 group-hover/sidebar:hidden group-has-[:focus-visible]/sidebar:hidden">
          버드나무
        </span>
      </AppLink>
      {links.map(([name, label, href]) => (
        <AppLink
          key={name}
          href={href}
          aria-label={label}
          aria-current={active === name ? 'page' : undefined}
          className={cn(
            'flex min-h-12 shrink-0 items-center gap-3 rounded-[14px] px-3 text-[16px] font-medium text-ui-text no-underline transition-colors hover:bg-ui-soft focus-visible:outline-ui-primary',
            name === 'settings' && 'mt-auto',
            name === 'write' && 'mt-4 mb-6 text-ui-primary-dark',
            active === name && 'bg-ui-primary-pale font-bold text-ui-primary-dark hover:bg-ui-primary-pale',
          )}
        >
          <NavigationIcon name={name} className="shrink-0" />
          <span className="invisible whitespace-nowrap group-hover/sidebar:visible group-has-[:focus-visible]/sidebar:visible">
            {label}
          </span>
        </AppLink>
      ))}
    </nav>
  )
}
