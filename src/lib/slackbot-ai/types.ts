import type { PipelineLead, AccountSummary } from '@slack/components/slackbot-blocks/slackbot-blocks';

export type BlockInstruction =
  | {
      kind: 'sales-tracker';
      title?: string;
      leads: PipelineLead[];
    }
  | {
      kind: 'account-brief';
      accountName: string;
      subtitle?: string;
      sections: { heading: string; bullets: string[] }[];
    }
  | {
      kind: 'email-draft';
      to: string;
      subject: string;
      body: string;
    }
  | {
      kind: 'account-list';
      accounts: AccountSummary[];
    };

export interface ToolCallInfo {
  id: string;
  name: string;
  argumentsJson: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
  toolCall?: ToolCallInfo;
}

export interface CrmContext {
  pipeline: PipelineLead[];
  accounts: AccountSummary[];
  answers: Record<string, string>;
  userLeads: PipelineLead[];
  userAccounts: AccountSummary[];
}

export interface LlmReply {
  text: string;
  block?: BlockInstruction;
  toolCall?: ToolCallInfo;
}
