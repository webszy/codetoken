import { homeTools } from '~/data/home'
import { hasSetupGuide, integrationPath } from '~/lib/developer-directory'

export function useHomeTools() {
  const { home, clients } = useSiteCopy()
  return homeTools.map(tool => {
    if ('slug' in tool) {
      return {
        ...tool,
        description: clients[tool.id]?.description,
        guidePath: hasSetupGuide(tool) ? integrationPath(tool) : undefined,
      }
    }
    return { ...tool, ...home.toolProfiles[tool.id], guidePath: undefined }
  })
}
