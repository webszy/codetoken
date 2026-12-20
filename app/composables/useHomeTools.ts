import { homeTools } from '~/data/home'

export function useHomeTools() {
  const { home } = useSiteCopy()
  const { toolCard } = useDeveloperDirectory()
  return homeTools.map(tool => 'slug' in tool
    ? toolCard(tool)
    : { ...tool, ...home.toolProfiles[tool.id], guides: [] })
}
