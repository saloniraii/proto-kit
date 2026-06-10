/**
 * Core data types for the Sales Agent multi-platform simulation
 */

export type LeadStatus = 'unassigned' | 'agent_active' | 'waiting_approval' | 'paused' | 'replied';

export type DraftType = 'initial_batch' | 'nudge' | 'urgent_reply';

export type DraftStatus = 'pending' | 'approved' | 'edited' | 'sent';

export type UrgencyLevel = 'normal' | 'urgent';

export type Platform = 'website' | 'slack' | 'chatgpt' | 'linkedin' | 'teams';

export interface Lead {
  id: string;
  name: string;
  company: string;
  title?: string;
  email?: string;
  status: LeadStatus;
  owner: string;
  assignedAgent?: string;
  lastActivity?: string;
  nextStep?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailDraft {
  id: string;
  leadId: string;
  type: DraftType;
  subject: string;
  body: string;
  status: DraftStatus;
  urgency: UrgencyLevel;
  createdAt: string;
  editedAt?: string;
  approvedAt?: string;
  sentAt?: string;
  metadata?: {
    replyToMessageId?: string;
    leadReplyPreview?: string;
  };
}

export interface AgentWorkflow {
  id: string;
  name: string;
  description: string;
  type: 'outbound' | 'inbound';
  active: boolean;
}

export interface LeadWorkflowAssignment {
  leadId: string;
  workflowId: string;
  assignedAt: string;
  status: 'active' | 'paused' | 'completed';
}

export interface AgentSettings {
  draftingStyle: 'formal' | 'casual' | 'balanced';
  signOffStyle: 'professional' | 'friendly' | 'custom';
  customSignOff?: string;
  autoApproveNudges: boolean;
  notificationPreferences: {
    urgentReplies: boolean;
    dailyBatch: boolean;
    proactiveRecommendations: boolean;
  };
}

export interface DailyBatch {
  id: string;
  date: string;
  draftIds: string[];
  status: 'pending' | 'partially_approved' | 'fully_approved';
  createdAt: string;
}
