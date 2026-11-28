import { startHomeMotion } from '~/lib/home-motion'

export function useHomeMotion() {
  if (!import.meta.client)
    return

  let stop: (() => void) | undefined

  onMounted(() => {
    stop = startHomeMotion()
  })

  onBeforeUnmount(() => {
    stop?.()
    stop = undefined
  })
}
