import coffee from '../../../assets/ui/d5f7bc340c23aec5.svg'
import heartHandshake from '../../../assets/ui/4cfd5ecfd0bfab74.svg'
import volleyball from '../../../assets/ui/9734cdd8c5208e3d.svg'
import tv from '../../../assets/ui/890e4b500c96754f.svg'
import landmark from '../../../assets/ui/2c959f634733385d.svg'

// 유리 아이콘은 40px 상자보다 커서 Figma 배치대로 한쪽으로 넘치게 둔다.
const ICONS: Record<string, { src: string; offset: string }> = {
  자유: { src: coffee, offset: '-1px' },
  연애: { src: heartHandshake, offset: '0px' },
  스포츠: { src: volleyball, offset: '-2px' },
  연예: { src: tv, offset: '-2px' },
  '정치/시사': { src: landmark, offset: '0px' },
}

export function CategoryIcon({ name }: { name: string }) {
  const icon = ICONS[name] ?? ICONS['자유']

  return (
    <span
      className="flex h-11 w-11 flex-none items-center justify-center rounded-[12px]"
      aria-hidden="true"
    >
      <span className="relative h-10 w-10">
        <img
          className="absolute top-0 block max-w-none"
          src={icon.src}
          alt=""
          style={{ left: icon.offset }}
        />
      </span>
    </span>
  )
}
