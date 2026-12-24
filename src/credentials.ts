import { getPlatformCredentials } from '@redocly/platform-integration';

import { PLATFORM_CLIENT_VERSION } from './platform-client-version';
import type { ApiKeyCredentials } from './types';

const OIDC_PUSH_GUIDE_URL =
  'https://redocly.com/docs/platform/project/remote-content/push-without-api-key';

export async function getPushCredentials({
  domain,
  organization,
  project,
}: {
  domain: string;
  organization: string;
  project: string;
}): Promise<ApiKeyCredentials> {
  let credentials: Awaited<ReturnType<typeof getPlatformCredentials>>;

  try {
    credentials = await getPlatformCredentials(
      domain,
      PLATFORM_CLIENT_VERSION,
      { organization, project, command: 'push' },
    );
  } catch (error: unknown) {
    throw new Error(
      `${(error as Error).message} Find the fix for this message at ${OIDC_PUSH_GUIDE_URL}#push-errors`,
    );
  }

  // A `redocly login` session on the runner belongs to a person, not to this workflow.
  if (!credentials || !('apiKey' in credentials)) {
    throw new Error(
      `No Redocly credentials. Either set the REDOCLY_AUTHORIZATION environment variable to an API key, or push with a GitHub OIDC token: add the "id-token: write" permission to the job and trust the repository in your project (Remote content > CI/CD access). See ${OIDC_PUSH_GUIDE_URL}`,
    );
  }

  return credentials;
}
