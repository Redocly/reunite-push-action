import {
  getPlatformCredentials,
  PlatformApiError,
} from '@redocly/platform-integration';

import { getPushApiKey } from '../api-key';

const getPlatformCredentialsMock = jest.mocked(getPlatformCredentials);

const project = {
  domain: 'https://redocly-domain.com',
  organization: 'org_01hksn7dgmb6jpak0tzzepreq1',
  project: 'prj_01hksn7dhbmf3nby0aeax6bkvf',
};

describe('getPushApiKey', () => {
  it('returns the API key that the platform library resolves for the project', async () => {
    getPlatformCredentialsMock.mockResolvedValue({ apiKey: 'test-api-key' });

    await expect(getPushApiKey(project)).resolves.toBe('test-api-key');
    expect(getPlatformCredentialsMock).toHaveBeenCalledWith(
      project.domain,
      '2.0',
      {
        organization: project.organization,
        project: project.project,
        command: 'push',
      },
    );
  });

  it('rejects with both ways to authenticate when there is no API key and no OIDC token', async () => {
    getPlatformCredentialsMock.mockResolvedValue(undefined);

    await expect(getPushApiKey(project)).rejects.toThrow(
      'No Redocly credentials. Either set the REDOCLY_AUTHORIZATION environment variable to an API key, or push with a GitHub OIDC token: add the "id-token: write" permission to the job and trust the repository in your project (Remote content > CI/CD access). See https://redocly.com/docs/platform/project/remote-content/push-without-api-key',
    );
  });

  it('refuses a `redocly login` session stored on the runner', async () => {
    getPlatformCredentialsMock.mockResolvedValue({
      accessToken: 'test-access-token',
    });

    await expect(getPushApiKey(project)).rejects.toThrow(
      'No Redocly credentials.',
    );
  });

  it('links the answer of a refused OIDC token exchange to its fix in the guide', async () => {
    getPlatformCredentialsMock.mockRejectedValue(
      new PlatformApiError(
        'Failed to exchange the GitHub OIDC token for an API key. No OIDC trust of this project matches the workflow. The token has repository=acme/docs, ref=refs/heads/main.',
        403,
      ),
    );

    await expect(getPushApiKey(project)).rejects.toThrow(
      'Failed to exchange the GitHub OIDC token for an API key. No OIDC trust of this project matches the workflow. The token has repository=acme/docs, ref=refs/heads/main. Find the fix for this message at https://redocly.com/docs/platform/project/remote-content/push-without-api-key#push-errors',
    );
  });

  it('rejects with an error that is not an answer of the platform as it is', async () => {
    const invalidUrl = new TypeError('Invalid URL');
    getPlatformCredentialsMock.mockRejectedValue(invalidUrl);

    await expect(getPushApiKey(project)).rejects.toBe(invalidUrl);
  });
});
