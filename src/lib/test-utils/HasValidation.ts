export interface HasValidation {
  expectNoValidationError(): Promise<void>
  expectValidationError(message: string): Promise<void>
}
