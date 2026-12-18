import back from '../../assets/ui/119440c878bb7b92.svg'

interface PageHeaderProps {
  title: string
  onBack: () => void
}

/** 마이 탭 하위 화면(앱 설정·계정 등) 본문 상단의 뒤로 가기 + 제목 (Figma Page header) */
export function PageHeader({ title, onBack }: PageHeaderProps) {
  return (
    <div className="flex items-center gap-1 pt-4 pb-2">
      <button
        className="grid h-6 w-6 cursor-pointer place-items-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-primary"
        type="button"
        aria-label="뒤로 가기"
        onClick={onBack}
      >
        <img className="block h-5 w-5 flex-none" src={back} alt="" />
      </button>
      <h1 className="m-0 text-[16px]/[24px] font-bold text-ui-strong">
        {title}
      </h1>
    </div>
  )
}
