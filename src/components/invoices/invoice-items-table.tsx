import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { InvoiceItem } from '@/lib/types/invoice'

interface InvoiceItemsTableProps {
  items: InvoiceItem[]
}

// 화면 표시 전용 원화 포맷터 (계산 로직이 아닌 숫자 표기 형식만 담당)
const currencyFormatter = new Intl.NumberFormat('ko-KR')

/**
 * 견적서 품목 목록을 표 형태로 보여주는 컴포넌트.
 * 품목명 / 수량 / 단가 / 소계(수량 × 단가) 컬럼으로 구성되며,
 * 좁은 화면에서는 Table 컴포넌트의 기본 가로 스크롤로 대응한다.
 */
export function InvoiceItemsTable({ items }: InvoiceItemsTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="h-10 px-2 sm:h-12 sm:px-4">품목명</TableHead>
            <TableHead className="h-10 px-2 text-right sm:h-12 sm:px-4">
              수량
            </TableHead>
            <TableHead className="h-10 px-2 text-right sm:h-12 sm:px-4">
              단가
            </TableHead>
            <TableHead className="h-10 px-2 text-right sm:h-12 sm:px-4">
              소계
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={`${item.name}-${index}`}>
              <TableCell className="max-w-[6rem] px-2 py-2 font-medium break-words whitespace-normal sm:max-w-none sm:px-4 sm:py-3 sm:whitespace-nowrap">
                {item.name}
              </TableCell>
              <TableCell className="px-2 py-2 text-right text-xs sm:px-4 sm:py-3 sm:text-sm">
                {item.quantity}
              </TableCell>
              <TableCell className="px-2 py-2 text-right text-xs sm:px-4 sm:py-3 sm:text-sm">
                {currencyFormatter.format(item.unitPrice)}원
              </TableCell>
              <TableCell className="px-2 py-2 text-right text-xs sm:px-4 sm:py-3 sm:text-sm">
                {currencyFormatter.format(item.quantity * item.unitPrice)}원
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
