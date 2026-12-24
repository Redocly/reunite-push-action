// eslint-disable-next-line import/extensions
import packageJson from '../package.json';

// Reunite identifies the caller by the Redocly CLI release whose client library it bundles.
export const PLATFORM_CLIENT_VERSION =
  packageJson.dependencies['@redocly/platform-integration'];
