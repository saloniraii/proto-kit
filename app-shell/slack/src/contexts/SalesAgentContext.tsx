/**
 * SalesAgentContext
 *
 * Centralized state management for the Sales Agent multi-platform simulation.
 * Provides a single source of truth that persists across platform switches.
 */

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type {
  Lead,
  EmailDraft,
  AgentWorkflow,
  LeadWorkflowAssignment,
  AgentSettings,
  DailyBatch,
  LeadStatus,
  DraftStatus,
  Platform,
} from '../types/sales-agent';
import type { NotificationUseCaseId } from '../data/payload-system';

interface PendingSlackNavigation {
  channelId: string;
  useCaseId?: NotificationUseCaseId;
}

interface SalesAgentState {
  // Core data
  leads: Lead[];
  drafts: EmailDraft[];
  workflows: AgentWorkflow[];
  assignments: LeadWorkflowAssignment[];
  settings: AgentSettings;
  dailyBatches: DailyBatch[];

  // UI state
  currentPlatform: Platform;
  pendingSlackNavigation: PendingSlackNavigation | null;

  // Actions - Leads
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => Lead;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  updateLeadStatus: (id: string, status: LeadStatus) => void;
  assignAgentToLead: (leadId: string, workflowId: string) => void;

  // Actions - Drafts
  addDraft: (draft: Omit<EmailDraft, 'id' | 'createdAt'>) => EmailDraft;
  updateDraft: (id: string, updates: Partial<EmailDraft>) => void;
  approveDraft: (id: string) => void;
  editDraft: (id: string, body: string) => void;
  sendDraft: (id: string) => void;

  // Actions - Batches
  createDailyBatch: (draftIds: string[]) => DailyBatch;
  getDailyBatch: (date: string) => DailyBatch | undefined;
  getTodaysBatch: () => DailyBatch | undefined;

  // Actions - Settings
  updateSettings: (updates: Partial<AgentSettings>) => void;

  // Actions - Platform
  switchPlatform: (platform: Platform) => void;
  navigateToSlackChannel: (channelId: string, useCaseId?: NotificationUseCaseId) => void;
  clearPendingSlackNavigation: () => void;

  // Queries
  getLeadById: (id: string) => Lead | undefined;
  getDraftById: (id: string) => EmailDraft | undefined;
  getDraftsByLead: (leadId: string) => EmailDraft[];
  getPendingDrafts: () => EmailDraft[];
  getUrgentDrafts: () => EmailDraft[];
  getLeadsByStatus: (status: LeadStatus) => Lead[];
}

const SalesAgentContext = createContext<SalesAgentState | undefined>(undefined);

// Mock initial data
const INITIAL_WORKFLOWS: AgentWorkflow[] = [
  {
    id: 'wf-1',
    name: 'Outbound SDR Cadence',
    description: 'Automated 5-touch outbound sequence for new prospects',
    type: 'outbound',
    active: true,
  },
  {
    id: 'wf-2',
    name: 'Inbound Response Handler',
    description: 'Smart reply suggestions for inbound inquiries',
    type: 'inbound',
    active: true,
  },
];

const INITIAL_SETTINGS: AgentSettings = {
  draftingStyle: 'balanced',
  signOffStyle: 'professional',
  autoApproveNudges: false,
  notificationPreferences: {
    urgentReplies: true,
    dailyBatch: true,
    proactiveRecommendations: true,
  },
};

const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Sarah Chen',
    company: 'TechCorp Inc',
    title: 'VP of Sales',
    email: 'sarah.chen@techcorp.com',
    status: 'agent_active',
    owner: 'You',
    assignedAgent: 'wf-1',
    lastActivity: '2 days ago',
    nextStep: 'Follow-up email scheduled',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'lead-2',
    name: 'Michael Torres',
    company: 'Innovate Solutions',
    title: 'Director of Operations',
    email: 'mtorres@innovatesol.com',
    status: 'waiting_approval',
    owner: 'You',
    assignedAgent: 'wf-1',
    lastActivity: '1 hour ago',
    nextStep: 'Awaiting draft approval',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'lead-3',
    name: 'Jennifer Park',
    company: 'Global Enterprises',
    title: 'Chief Revenue Officer',
    email: 'jpark@globalent.com',
    status: 'replied',
    owner: 'You',
    assignedAgent: 'wf-2',
    lastActivity: '15 minutes ago',
    nextStep: 'Urgent: Review reply and approve response',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'lead-4',
    name: 'David Martinez',
    company: 'StartupCo',
    title: 'Founder & CEO',
    email: 'david@startupco.io',
    status: 'unassigned',
    owner: 'You',
    lastActivity: 'Just added',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_DRAFTS: EmailDraft[] = [
  {
    id: 'draft-1',
    leadId: 'lead-2',
    type: 'nudge',
    subject: 'Quick follow-up on our conversation',
    body: `Hi Michael,

I wanted to follow up on my previous email about how we can help Innovate Solutions streamline your sales operations.

I know you're busy, but I'd love to grab 15 minutes this week to show you how our platform has helped similar companies in your space reduce manual work by 40%.

Are you available for a quick call on Thursday or Friday?

Best regards,
Carmen Vega
Senior Business Operations Manager`,
    status: 'pending',
    urgency: 'normal',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'draft-2',
    leadId: 'lead-3',
    type: 'urgent_reply',
    subject: 'Re: Interested in learning more',
    body: `Hi Jennifer,

Thanks so much for getting back to me! I'm excited to hear you're interested in learning more.

I'd love to set up a demo to walk you through exactly how our platform can help Global Enterprises scale your sales operations. Based on your company size, I think you'd be particularly interested in our enterprise features around team collaboration and reporting.

Would next Tuesday or Wednesday work for a 30-minute call?

Looking forward to connecting,
Carmen Vega`,
    status: 'pending',
    urgency: 'urgent',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    metadata: {
      replyToMessageId: 'msg-123',
      leadReplyPreview: "Hi Carmen, I saw your email and I'm actually interested in learning more about your platform. Can we schedule a call?",
    },
  },
];

export function SalesAgentProvider({ children }: { children: ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [drafts, setDrafts] = useState<EmailDraft[]>(INITIAL_DRAFTS);
  const [workflows] = useState<AgentWorkflow[]>(INITIAL_WORKFLOWS);
  const [assignments, setAssignments] = useState<LeadWorkflowAssignment[]>([]);
  const [settings, setSettings] = useState<AgentSettings>(INITIAL_SETTINGS);
  const [dailyBatches, setDailyBatches] = useState<DailyBatch[]>([]);
  const [currentPlatform, setCurrentPlatform] = useState<Platform>('slack');
  const [pendingSlackNavigation, setPendingSlackNavigation] = useState<PendingSlackNavigation | null>(null);

  // Generate today's batch on mount
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const existingBatch = dailyBatches.find(b => b.date === today);

    if (!existingBatch && INITIAL_DRAFTS.length > 0) {
      const batch: DailyBatch = {
        id: `batch-${Date.now()}`,
        date: today,
        draftIds: INITIAL_DRAFTS.map(d => d.id),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setDailyBatches([batch]);
    }
  }, []);

  // Lead actions
  const addLead = useCallback((leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newLead: Lead = {
      ...leadData,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLeads(prev => [...prev, newLead]);
    return newLead;
  }, []);

  const updateLead = useCallback((id: string, updates: Partial<Lead>) => {
    setLeads(prev =>
      prev.map(lead =>
        lead.id === id
          ? { ...lead, ...updates, updatedAt: new Date().toISOString() }
          : lead
      )
    );
  }, []);

  const updateLeadStatus = useCallback((id: string, status: LeadStatus) => {
    updateLead(id, { status });
  }, [updateLead]);

  const assignAgentToLead = useCallback((leadId: string, workflowId: string) => {
    // Update lead
    updateLead(leadId, {
      status: 'agent_active',
      assignedAgent: workflowId,
      nextStep: 'Agent drafting initial outreach...',
    });

    // Create assignment
    const assignment: LeadWorkflowAssignment = {
      leadId,
      workflowId,
      assignedAt: new Date().toISOString(),
      status: 'active',
    };
    setAssignments(prev => [...prev, assignment]);

    // Simulate creating a draft after 2 seconds
    setTimeout(() => {
      const lead = leads.find(l => l.id === leadId);
      if (lead) {
        const draft: EmailDraft = {
          id: `draft-${Date.now()}`,
          leadId,
          type: 'initial_batch',
          subject: `Introduction to our sales platform`,
          body: `Hi ${lead.name.split(' ')[0]},

I hope this email finds you well. I wanted to reach out because I think our sales automation platform could be a great fit for ${lead.company}.

We've helped companies like yours streamline their sales operations and increase productivity by 40%. I'd love to show you how we can do the same for your team.

Would you be open to a quick 15-minute call next week?

Best regards,
Carmen Vega`,
          status: 'pending',
          urgency: 'normal',
          createdAt: new Date().toISOString(),
        };
        setDrafts(prev => [...prev, draft]);
        updateLead(leadId, { nextStep: 'Draft ready for review' });
      }
    }, 2000);
  }, [updateLead, leads]);

  // Draft actions
  const addDraft = useCallback((draftData: Omit<EmailDraft, 'id' | 'createdAt'>) => {
    const newDraft: EmailDraft = {
      ...draftData,
      id: `draft-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setDrafts(prev => [...prev, newDraft]);
    return newDraft;
  }, []);

  const updateDraft = useCallback((id: string, updates: Partial<EmailDraft>) => {
    setDrafts(prev =>
      prev.map(draft =>
        draft.id === id ? { ...draft, ...updates } : draft
      )
    );
  }, []);

  const approveDraft = useCallback((id: string) => {
    updateDraft(id, {
      status: 'approved',
      approvedAt: new Date().toISOString(),
    });

    // Update lead status
    const draft = drafts.find(d => d.id === id);
    if (draft) {
      updateLeadStatus(draft.leadId, 'agent_active');
      updateLead(draft.leadId, { nextStep: 'Email queued to send' });
    }
  }, [updateDraft, updateLeadStatus, updateLead, drafts]);

  const editDraft = useCallback((id: string, body: string) => {
    updateDraft(id, {
      body,
      status: 'edited',
      editedAt: new Date().toISOString(),
    });
  }, [updateDraft]);

  const sendDraft = useCallback((id: string) => {
    updateDraft(id, {
      status: 'sent',
      sentAt: new Date().toISOString(),
    });

    const draft = drafts.find(d => d.id === id);
    if (draft) {
      updateLead(draft.leadId, {
        status: 'agent_active',
        nextStep: 'Waiting for reply',
        lastActivity: 'Just now',
      });
    }
  }, [updateDraft, updateLead, drafts]);

  // Batch actions
  const createDailyBatch = useCallback((draftIds: string[]) => {
    const batch: DailyBatch = {
      id: `batch-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      draftIds,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setDailyBatches(prev => [...prev, batch]);
    return batch;
  }, []);

  const getDailyBatch = useCallback((date: string) => {
    return dailyBatches.find(b => b.date === date);
  }, [dailyBatches]);

  const getTodaysBatch = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return getDailyBatch(today);
  }, [getDailyBatch]);

  // Settings actions
  const updateSettings = useCallback((updates: Partial<AgentSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  // Platform actions
  const switchPlatform = useCallback((platform: Platform) => {
    setCurrentPlatform(platform);
  }, []);

  const navigateToSlackChannel = useCallback((channelId: string, useCaseId?: NotificationUseCaseId) => {
    setPendingSlackNavigation({ channelId, useCaseId });
    setCurrentPlatform('slack');
  }, []);

  const clearPendingSlackNavigation = useCallback(() => {
    setPendingSlackNavigation(null);
  }, []);

  // Query functions
  const getLeadById = useCallback((id: string) => {
    return leads.find(l => l.id === id);
  }, [leads]);

  const getDraftById = useCallback((id: string) => {
    return drafts.find(d => d.id === id);
  }, [drafts]);

  const getDraftsByLead = useCallback((leadId: string) => {
    return drafts.filter(d => d.leadId === leadId);
  }, [drafts]);

  const getPendingDrafts = useCallback(() => {
    return drafts.filter(d => d.status === 'pending');
  }, [drafts]);

  const getUrgentDrafts = useCallback(() => {
    return drafts.filter(d => d.urgency === 'urgent' && d.status === 'pending');
  }, [drafts]);

  const getLeadsByStatus = useCallback((status: LeadStatus) => {
    return leads.filter(l => l.status === status);
  }, [leads]);

  const value: SalesAgentState = {
    leads,
    drafts,
    workflows,
    assignments,
    settings,
    dailyBatches,
    currentPlatform,
    pendingSlackNavigation,
    addLead,
    updateLead,
    updateLeadStatus,
    assignAgentToLead,
    addDraft,
    updateDraft,
    approveDraft,
    editDraft,
    sendDraft,
    createDailyBatch,
    getDailyBatch,
    getTodaysBatch,
    updateSettings,
    switchPlatform,
    navigateToSlackChannel,
    clearPendingSlackNavigation,
    getLeadById,
    getDraftById,
    getDraftsByLead,
    getPendingDrafts,
    getUrgentDrafts,
    getLeadsByStatus,
  };

  return (
    <SalesAgentContext.Provider value={value}>
      {children}
    </SalesAgentContext.Provider>
  );
}

export function useSalesAgent() {
  const context = useContext(SalesAgentContext);
  if (!context) {
    throw new Error('useSalesAgent must be used within SalesAgentProvider');
  }
  return context;
}
