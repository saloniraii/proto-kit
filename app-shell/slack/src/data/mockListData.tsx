import { Tag } from '@lib/slack-kit/tag/tag';
import { TagStyle } from '@lib/slack-kit/tag/types';
import type { TableBlockColumn } from '../components/block-kit';

// ─── Leads List ─────────────────────────────────────────────────────────────

export const leadsColumns: TableBlockColumn[] = [
  { key: 'name', header: 'Name', width: '1.5fr' },
  { key: 'company', header: 'Company', width: '1.2fr' },
  {
    key: 'status',
    header: 'Status',
    width: '0.8fr',
    render: (value) => {
      const style = value === 'New' ? TagStyle.Indigo : value === 'Contacted' ? TagStyle.Honeycomb : TagStyle.Jade;
      return <Tag style={style}>{String(value)}</Tag>;
    },
  },
  { key: 'owner', header: 'Owner', width: '1fr' },
  { key: 'source', header: 'Source', width: '1fr' },
];

export const leadsRows = [
  { name: 'Carmen Vega', company: 'Acme Inc', status: 'New', owner: 'Sarah Chen', source: 'Website Form' },
  { name: 'Alex Rivera', company: 'Acme Corp', status: 'Contacted', owner: 'Alex Kim', source: 'Referral' },
  { name: 'Priya Nair', company: 'Globex Inc', status: 'New', owner: 'Sarah Chen', source: 'LinkedIn' },
  { name: 'James Wu', company: 'Initech', status: 'Qualified', owner: 'Priya Patel', source: 'Conference' },
  { name: 'Maria Santos', company: 'Umbrella Ltd', status: 'Contacted', owner: 'Marcus Johnson', source: 'Website Form' },
  { name: 'David Kim', company: 'Cyberdyne', status: 'New', owner: 'Alex Kim', source: 'Cold Outreach' },
  { name: 'Lisa Park', company: 'NovaTech', status: 'Qualified', owner: 'Sarah Chen', source: 'Referral' },
  { name: 'Omar Hassan', company: 'QuantumAI', status: 'New', owner: 'Priya Patel', source: 'Website Form' },
];

// ─── Accounts List ──────────────────────────────────────────────────────────

export const accountsColumns: TableBlockColumn[] = [
  { key: 'name', header: 'Account', width: '1.5fr' },
  { key: 'industry', header: 'Industry', width: '1fr' },
  { key: 'arr', header: 'ARR Potential', width: '0.8fr' },
  { key: 'contacts', header: 'Contacts', width: '0.6fr' },
  { key: 'owner', header: 'Owner', width: '1fr' },
];

export const accountsRows = [
  { name: 'Acme Corp', industry: 'FinTech', arr: '$2M', contacts: '3', owner: 'Sarah Chen' },
  { name: 'Globex Inc', industry: 'SaaS', arr: '$1.5M', contacts: '2', owner: 'Alex Kim' },
  { name: 'Initech', industry: 'Healthcare', arr: '$800K', contacts: '5', owner: 'Priya Patel' },
  { name: 'Umbrella Ltd', industry: 'Retail', arr: '$450K', contacts: '2', owner: 'Marcus Johnson' },
  { name: 'Cyberdyne', industry: 'AI/ML', arr: '$3.2M', contacts: '4', owner: 'Alex Kim' },
  { name: 'NovaTech', industry: 'SaaS', arr: '$125K', contacts: '1', owner: 'Sarah Chen' },
];

// ─── Opportunities List ─────────────────────────────────────────────────────

export const opportunitiesColumns: TableBlockColumn[] = [
  { key: 'name', header: 'Opportunity', width: '1.5fr' },
  { key: 'account', header: 'Account', width: '1.2fr' },
  { key: 'value', header: 'Value', width: '0.8fr' },
  {
    key: 'stage',
    header: 'Stage',
    width: '1fr',
    render: (value) => {
      const style = value === 'Closed Won' ? TagStyle.Jade
        : value === 'Negotiation' ? TagStyle.Honeycomb
        : value === 'Discovery' ? TagStyle.Indigo
        : TagStyle.Indigo;
      return <Tag style={style}>{String(value)}</Tag>;
    },
  },
  { key: 'close', header: 'Close Date', width: '0.8fr' },
];

export const opportunitiesRows = [
  { name: 'Enterprise Suite', account: 'Cyberdyne', value: '$890K', stage: 'Closed Won', close: 'Jul 10' },
  { name: 'Platform License', account: 'Initech', value: '$320K', stage: 'Closed Won', close: 'Jul 16' },
  { name: 'Team Expansion', account: 'Globex Inc', value: '$450K', stage: 'Negotiation', close: 'Jul 28' },
  { name: 'New Business', account: 'Umbrella Ltd', value: '$180K', stage: 'Discovery', close: 'Aug 5' },
  { name: 'Renewal', account: 'Acme Corp', value: '$2M', stage: 'Proposal', close: 'Aug 15' },
  { name: 'Team Plan', account: 'NovaTech', value: '$125K', stage: 'Closed Won', close: 'Jul 16' },
];
