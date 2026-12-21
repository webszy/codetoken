import { homeTools } from '~/data/home'

export function useHomeTools() {
  const { toolCard } = useDeveloperDirectory()
  return homeTools.map(toolCard)
}
