import type { MapsPlace } from './maps';

export type MapsJobStatus = 'starting' | 'queued' | 'running' | 'completed' | 'failed';
export interface MapsJob {
  id: string;
  niche: string;
  region: string;
  depth: number;
  radius: number;
  extractEmails: boolean;
  status: MapsJobStatus;
  createdAt: string;
  updatedAt: string;
  error: string;
  results: MapsPlace[];
}
export type MapsJobSummary = Omit<MapsJob, 'results'> & { resultCount: number };
export interface MapsOverview {
  configured: boolean;
  jobs: MapsJobSummary[];
}
