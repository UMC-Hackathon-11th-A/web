import symbol from '../../../assets/ui/d8604db8db040e20.svg'

/** 로그인 화면 상단의 로고와 서비스 소개 (Figma E-001 Brand) */
export function AuthBrand() {
  return (
    <div className="grid justify-items-start gap-4">
      {/* 로고 상자 색(#d5ece3, #f3f8f6)은 ui 토큰에 없어 Figma 값을 그대로 쓴다. */}
      <span className="box-border grid h-16 w-16 place-items-center rounded-[14.4px] border-[1.333px] border-solid border-[#d5ece3] bg-linear-to-b from-white to-[#f3f8f6]">
        <img className="block flex-none" src={symbol} alt="" />
      </span>
      <div className="grid gap-2">
        <h1 className="m-0 font-brand text-[32px]/[40px] font-bold tracking-[-0.48px] text-ui-strong">
          버드나무
        </h1>
        <p className="m-0 text-[16px]/[24px] text-ui-muted">
          대한민국 대표 토론 커뮤니티
        </p>
      </div>
    </div>
  )
}
