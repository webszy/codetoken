import { site } from './data/site'

export default defineAppConfig({ siteName: site.name, platformUrl: site.platformUrl, gatewayOrigin: site.gatewayOrigin, apiEndpoint: site.gatewayOrigin })
