// Jest stands in for `@redocly/platform-integration` with this module (see `moduleNameMapper` in
// jest.config.json): the package ships ESM only, which the CommonJS test runtime cannot load, and
// every test wants it mocked anyway.
export const collectFilesToPush = jest.fn();
export const getPlatformCredentials = jest.fn();

export class PlatformApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
export const pushFiles = jest.fn();
export const waitForDeployment = jest.fn();
export const getMostUrgentSunsetWarning = jest.fn();
