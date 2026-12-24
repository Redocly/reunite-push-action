# Redocly Reunite Push GitHub Action

GitHub Action for pushing files to Redocly Reunite app.

This action is published as a utility for users of our cloud services, if you
are a Redocly customer then check the product documentation to learn more about
how to use this action in your project.

For more details, contact team@redocly.com

## Authentication

The action pushes with one of two credentials:

- an organization API key in the `REDOCLY_AUTHORIZATION` environment variable
- a GitHub Actions OIDC token, when `REDOCLY_AUTHORIZATION` is not set (action
  v1.8.0 and later)

When `REDOCLY_AUTHORIZATION` is set, the action always uses the API key.

In both cases the job needs the `contents: read` and `statuses: write`
permissions: the action reads the commit and sets commit statuses with the
`githubToken` input, which defaults to `${{ github.token }}`.

### Push with an API key

Store the API key as a repository secret named `REDOCLY_AUTHORIZATION`.

```yaml
jobs:
  push:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      statuses: write
    steps:
      - uses: actions/checkout@v4
      - uses: redocly/reunite-push-action@v1
        with:
          organization: 'org_01h1s5z6vf2mm1mz3hevnn9va7'
          project: 'prj_01hh1t9sa6gwfv5naz04gr7ehm'
          mountPath: 'docs'
          files: 'docs'
        env:
          REDOCLY_AUTHORIZATION: ${{ secrets.REDOCLY_AUTHORIZATION }}
```

### Push with an OIDC token

No secret is stored. The action exchanges the OIDC token of the job for a
credential that lasts 60 minutes and can push only to your project.

1. In your Redocly project, open **Remote content** > **CI/CD access** and
   select **Trust repository**. This requires the Enterprise plan, or the CI/CD
   access add-on on the Scale plan.
1. Add the `id-token: write` permission to the job.
1. Remove `REDOCLY_AUTHORIZATION` from the workflow.

```yaml
jobs:
  push:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      statuses: write
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - uses: redocly/reunite-push-action@v1
        with:
          organization: 'org_01h1s5z6vf2mm1mz3hevnn9va7'
          project: 'prj_01hh1t9sa6gwfv5naz04gr7ehm'
          mountPath: 'docs'
          files: 'docs'
```

Only runs on a trusted branch can push: Redocly compares the exact ref of the
run, so runs on other branches and runs triggered by `pull_request` are
rejected. Trust each branch you push from, or keep the API key in workflows that
push from every branch or from pull requests.

The push and the wait for the deployment share one credential, so a run that
takes longer than 60 minutes fails while it waits; the pushed files are still
deployed. See
[Push from GitHub Actions with an OIDC token](https://redocly.com/docs/platform/project/remote-content/push-without-api-key)
for the trust options and the fixes for
[push errors](https://redocly.com/docs/platform/project/remote-content/push-without-api-key#push-errors).

For development and contribution guidelines, see
[CONTRIBUTING.md](./CONTRIBUTING.md).
