import { getProviders } from '~/lib/catalog'
import type { CatalogFilters } from '~/lib/catalog-filters'

export function useCatalogFilters(kind: 'pricing' | 'models') {
  const { availabilityText, capabilityText, sortLabels } = useSiteCopy()
  const route = useRoute()
  const router = useRouter()
  const defaults: CatalogFilters = {
    q: '',
    provider: 'all',
    availability: kind === 'models' ? 'available' : 'all',
    capability: 'all',
    sort: 'catalog',
  }
  function fromQuery(): CatalogFilters {
    const { q, provider, availability, capability, sort } = route.query
    return {
      q: typeof q === 'string' ? q : '',
      provider:
        typeof provider === 'string' && getProviders().some((p) => p.slug === provider)
          ? provider
          : defaults.provider,
      availability:
        typeof availability === 'string' &&
        (availability === 'all' || Object.hasOwn(availabilityText, availability))
          ? (availability as CatalogFilters['availability'])
          : defaults.availability,
      capability:
        kind === 'models' && typeof capability === 'string' && Object.hasOwn(capabilityText, capability)
          ? (capability as CatalogFilters['capability'])
          : defaults.capability,
      sort:
        typeof sort === 'string' && Object.hasOwn(sortLabels, sort)
          ? (sort as CatalogFilters['sort'])
          : defaults.sort,
    }
  }
  const filters = ref(fromQuery())
  watch(
    () => route.query,
    () => {
      filters.value = fromQuery()
    },
  )
  function update(change: Partial<CatalogFilters>) {
    filters.value = { ...filters.value, ...change }
    const query = Object.fromEntries(
      Object.entries(route.query).filter(([key]) => !Object.hasOwn(defaults, key)),
    )
    for (const key of Object.keys(defaults) as (keyof CatalogFilters)[]) {
      if (filters.value[key] !== defaults[key]) query[key] = filters.value[key]
    }
    void router.replace({ path: route.path, query, hash: route.hash })
  }
  return { filters, update, clear: () => update(defaults) }
}
