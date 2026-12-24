// The package exports no version, and its `exports` map hides its manifest from a bare import.
// eslint-disable-next-line import/extensions, import/no-relative-packages
import { version } from '../node_modules/@redocly/platform-integration/package.json';

// Reunite identifies the caller by the Redocly CLI release whose client library it bundles.
export const PLATFORM_CLIENT_VERSION = version;
