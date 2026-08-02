/** Notion 페이지를 Invoice로 매핑하는 과정에서 필수 필드가 누락되는 등 매핑에 실패했을 때 던지는 에러. */
export class InvoiceMappingError extends Error {
  constructor(public readonly missingFields: string[]) {
    super(`Invoice 매핑 실패: 누락된 필드 - ${missingFields.join(', ')}`)
    this.name = 'InvoiceMappingError'
  }
}
