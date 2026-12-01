import { basePath, pathLocale } from '../../shared/locales'

// Carry an in-page filter across translations of this page. A different article or provider starts fresh.
export function useLocaleFilter<T extends string>(key: string, initial: T) {
  const route = useRoute()
  const saved = useState<{ path: string; value: T } | null>(`locale-filter:${key}`, () => null)
  const value = shallowRef(saved.value?.path === route.path ? saved.value.value : initial)
  saved.value = null
  onBeforeRouteLeave((to, from) => {
    if (basePath(to.path) === basePath(from.path) && pathLocale(to.path) !== pathLocale(from.path))
      saved.value = { path: to.path, value: value.value }
  })
  return value
}
