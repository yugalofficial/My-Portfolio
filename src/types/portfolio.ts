export type ProjectStatus =
  | 'Hackathon MVP'
  | 'Working Prototype'
  | 'Lightweight Web App';

export interface ArchitectureNode {
  id: string;
  label: string;
  layer: string;
  detail: string;
}

export interface ProjectRepoLink {
  label: string;
  url: string;
}

export interface WalkthroughStep {
  step: string;
  title: string;
  detail: string;
}

export interface ProjectChallenge {
  challenge: string;
  solution: string;
}

export interface ProjectGalleryImage {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectCaseStudy {
  slug: string;
  number: string;
  year: string;
  title: string;
  shortTitle: string;
  valueProposition: string;
  problemCategory: string;
  status: ProjectStatus;
  achievement?: string;
  thumbnail: string;
  thumbnailAlt: string;
  gallery?: ProjectGalleryImage[];
  technologies: string[];
  repos: ProjectRepoLink[];
  liveDemoNote?: string;
  overview: string;
  problem: string;
  whyItExists: string;
  targetUsers: string[];
  roleAndContribution: string[];
  objectives: string[];
  coreFunctionality: string[];
  architectureSummary: string;
  architectureNodes: ArchitectureNode[];
  technologyDecisions: { choice: string; rationale: string }[];
  aiIntegration?: {
    summary: string;
    safeguards: string[];
  };
  developmentProcess: string[];
  challenges: ProjectChallenge[];
  walkthrough: WalkthroughStep[];
  resultsAndAchievements: string[];
  currentStatusDetail: string;
  transparencyNote?: string;
  futureRoadmap: string[];
  relatedSlugs: string[];
}

export type LabCategory =
  | 'All'
  | 'AI Products'
  | 'Automation'
  | 'SaaS Concepts'
  | 'Developer Tools'
  | 'Healthcare'
  | 'Business Solutions';

export type IdeaStage =
  | 'Concept Blueprint'
  | 'Early Prototype'
  | 'Technical Exploration';

export interface LabIdea {
  id: string;
  title: string;
  category: Exclude<LabCategory, 'All'>;
  stage: IdeaStage;
  problem: string;
  solution: string;
  intendedUsers: string;
  keyFeatures: string[];
  engineeringApproach: string;
  prototypeUrl?: string;
  published: boolean;
  updatedAt: string;
}

export type InquiryType =
  | 'Start a Project'
  | 'AI / Automation Consultation'
  | 'Startup Collaboration'
  | 'Freelance Development'
  | 'Full-Time Opportunities'
  | 'Internship Opportunities'
  | 'Remote Work';

export type SubmissionKind =
  | 'contact'
  | 'project'
  | 'hiring'
  | 'collaboration'
  | 'meeting';

export type InquiryStatus =
  | 'NEW'
  | 'REVIEWING'
  | 'CONTACTED'
  | 'IN_DISCUSSION'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'COMPLETED'
  | 'ARCHIVED';

export interface InquiryRecord {
  id: string;
  requestId?: string;
  kind: SubmissionKind;
  name: string;
  email: string;
  company: string;
  inquiryType: InquiryType;
  subject?: string;
  budget: string;
  timeline: string;
  description: string;
  metadata?: Record<string, string>;
  status: InquiryStatus;
  adminNotes?: string;
  syncStatus: 'local_only' | 'synced_to_sheets' | 'sheets_sync_failed';
  createdAt: string;
  updatedAt: string;
}

export interface InquiryFormInput {
  requestId?: string;
  kind?: SubmissionKind;
  name: string;
  email: string;
  company?: string;
  inquiryType: string;
  subject?: string;
  budget?: string;
  timeline?: string;
  description: string;
  preferredContact?: string;
  projectCategory?: string;
  proposedSolution?: string;
  requiredFeatures?: string;
  referenceUrl?: string;
  jobTitle?: string;
  employmentType?: string;
  workMode?: string;
  applicationUrl?: string;
  collaborationType?: string;
  expectedContribution?: string;
  meetingPurpose?: string;
  preferredDate?: string;
  preferredTime?: string;
  timeZone?: string;
  website?: string; // honeypot field
}

export interface NewsletterSubscriber {
  id: string;
  name: string;
  email: string;
  consent: boolean;
  status: 'SUBSCRIBED' | 'UNSUBSCRIBED';
  unsubscribeToken: string;
  createdAt: string;
  unsubscribedAt?: string;
}

export interface AvailabilitySettings {
  headline: string;
  acceptingProjects: boolean;
  locationNote: string;
  updatedAt: string;
}

export interface MvpBlueprint {
  projectTitle: string;
  problemFraming: string;
  recommendedStack: string[];
  phaseOneMvp: string[];
  phaseTwoScale: string[];
  aiArchitecture: string;
  keyEngineeringRisks: string[];
  estimatedPrototypeScope: string;
}

export interface RetrievedChunk {
  id: string;
  page: number;
  heading: string;
  text: string;
  score: number;
}

export interface RagQueryResult {
  answer: string;
  citationsUsed: string[];
  chunks: RetrievedChunk[];
  disclaimer: string;
}

export interface EngineeringCapability {
  id: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  systems: string[];
  appliedIn: string;
}

export interface NarrativeStage {
  id: 'idea' | 'think' | 'engineer' | 'build';
  step: string;
  label: string;
  chapter: string;
  headline: string;
  detail: string;
  artifact: string;
}
