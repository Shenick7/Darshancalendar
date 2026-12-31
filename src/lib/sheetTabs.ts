/** The temple sheet's tabs, in order. Overview opens first. */
export const SHEET_TABS = ['overview', 'guide', 'book', 'visit', 'festivals'] as const
export type SheetTab = (typeof SHEET_TABS)[number]

export function isSheetTab(value: string | null | undefined): value is SheetTab {
  return (SHEET_TABS as readonly string[]).includes(value ?? '')
}
