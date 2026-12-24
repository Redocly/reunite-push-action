import {
  getPlatformCredentials,
  PlatformApiError,
  type PlatformCredentials,
  type ProjectRef,
} from '@redocly/platform-integration';

// The version that the pinned @redocly/platform-integration sends when a request names none, as
// the push and status requests do; the credential request cannot omit it.
const PLATFORM_CLIENT_VERSION = '2.0';

const OIDC_PUSH_GUIDE_URL =
  'https://redocly.com/docs/platform/project/remote-content/push-without-api-key';

export async function getPushApiKey({
  domain,
  organization,
  project,
}: ProjectRef & { domain: string }): Promise<string> {
  let credentials: PlatformCredentials | undefined;

  try {
    credentials = await getPlatformCredentials(
      domain,
      PLATFORM_CLIENT_VERSION,
      { organization, project, command: 'push' },
    );
  } catch (error: unknown) {
    if (error instanceof PlatformApiError) {
      throw new Error(
        `${error.message} Find the fix for this message at ${OIDC_PUSH_GUIDE_URL}#push-errors`,
      );
    }

    throw error;
  }

  // A `redocly login` session on the runner belongs to a person, not to this workflow.
  if (!credentials || !('apiKey' in credentials)) {
    throw new Error(
      `No Redocly credentials. Either set the REDOCLY_AUTHORIZATION environment variable to an API key, or push with a GitHub OIDC token: add the "id-token: write" permission to the job and trust the repository in your project (Remote content > CI/CD access). See ${OIDC_PUSH_GUIDE_URL}`,
    );
  }

  return credentials.apiKey;
}
