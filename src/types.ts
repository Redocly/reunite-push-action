import type {
  DeploymentStatusResponse,
  PlatformCredentials,
  PushResponse,
} from '@redocly/platform-integration';

export type {
  DeploymentStatus,
  DeploymentStatusResponse,
  PushResponse,
} from '@redocly/platform-integration';

export type ApiKeyCredentials = Extract<
  PlatformCredentials,
  { apiKey: string }
>;

export interface ParsedInputData {
  organization: string;
  project: string;
  redoclyDomain: string;
  files: string[];
  mountPath: string;
  maxExecutionTime: number;
  defaultBranch?: string;
}

export interface ParsedEventData {
  eventName: string;
  namespace: string;
  repository: string;
  branch: string;
  defaultBranch: string;
  commit: {
    commitSha: string;
    commitMessage: string;
    commitUrl: string;
    commitAuthor: { name: string; email: string };
    commitCreatedAt?: string;
  };
}

export type CommitStatus = PushResponse['commit']['statuses'][number];

export interface PushStatusSummary {
  preview: DeploymentStatusResponse;
  production: DeploymentStatusResponse | null;
  commit: PushResponse['commit'];
}
