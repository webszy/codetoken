import { languageTag, pathLocale } from '../../shared/locales'
import { editorialFor } from '~/lib/editorial'
import * as format from '~/lib/format'
import { statusTime as formatStatusTime } from '~/lib/status'

export function useSiteCopy() {
  return editorialFor(pathLocale(useRoute().path))
}
export function useSiteFormat() {
  const { locale } = useI18n()
  const tag = () => languageTag[locale.value]
  return {
    formatNumber: (value: number | null | undefined, digits = 2) => format.formatNumber(value, digits, tag()),
    formatUsd: (value: number | null | undefined) => format.formatUsd(value, tag()),
    formatDate: (date: string) => format.formatDate(date, tag()),
    statusTime: (date: string | null | undefined) => formatStatusTime(date, tag()),
  }
}
