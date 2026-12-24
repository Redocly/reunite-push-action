import { getPlatformCredentials } from '@redocly/platform-integration';

import { getPushCredentials } from '../credentials';
import { PLATFORM_CLIENT_VERSION } from '../platform-client-version';

const getPlatformCredentialsMock = jest.mocked(getPlatformCredentials);

const project = {
  domain: 'https://redocly-domain.com',
  organization: 'org_01hksn7dgmb6jpak0tzzepreq1',
  project: 'prj_01hksn7dhbmf3nby0aeax6bkvf',
};

describe('getPushCredentials', () => {
  it('returns the API key that the platform library resolves for the project', async () => {
    getPlatformCredentialsMock.mockResolvedValue({ apiKey: 'test-api-key' });

    await expect(getPushCredentials(project)).resolves.toEqual({
      apiKey: 'test-api-key',
    });
    expect(getPlatformCredentialsMock).toHaveBeenCalledWith(
      project.domain,
      PLATFORM_CLIENT_VERSION,
      {
        organization: project.organization,
        project: project.project,
        command: 'push',
      },
    );
  });

  it('rejects with both ways to authenticate when there is no API key and no OIDC token', async () => {
    getPlatformCredentialsMock.mockResolvedValue(undefined);

    await expect(getPushCredentials(project)).rejects.toThrow(
      'No Redocly credentials. Either set the REDOCLY_AUTHORIZATION environment variable to an API key, or push with a GitHub OIDC token: add the "id-token: write" permission to the job and trust the repository in your project (Remote content > CI/CD access). See https://redocly.com/docs/platform/project/remote-content/push-without-api-key',
    );
  });

  it('refuses a `redocly login` session stored on the runner', async () => {
    getPlatformCredentialsMock.mockResolvedValue({
      accessToken: 'test-access-token',
    });

    await expect(getPushCredentials(project)).rejects.toThrow(
      'No Redocly credentials.',
    );
  });

  it('keeps the reason of a failed OIDC token exchange and links to its fix', async () => {
    getPlatformCredentialsMock.mockRejectedValue(
      new Error(
        'Failed to exchange the GitHub OIDC token for an API key. No OIDC trust of this project matches the workflow. The token has repository=acme/docs, ref=refs/heads/main.',
      ),
    );

    await expect(getPushCredentials(project)).rejects.toThrow(
      'Failed to exchange the GitHub OIDC token for an API key. No OIDC trust of this project matches the workflow. The token has repository=acme/docs, ref=refs/heads/main. Find the fix for this message at https://redocly.com/docs/platform/project/remote-content/push-without-api-key#push-errors',
    );
  });
});
