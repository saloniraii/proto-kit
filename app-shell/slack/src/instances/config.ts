import type { Platform } from '../types/sales-agent';

export type PrototypeInstanceId = 'engagement' | 'july-september' | 'vision';

export interface PrototypeInstanceConfig {
  id: PrototypeInstanceId;
  name: string;
  description: string;
  badge?: string;
  enabledPlatforms: Platform[];
  defaultPlatform?: Platform;
  slack: {
    variant: 'engagement' | 'july-september' | 'vision';
    featureFlags: {
      enableEscalationFlow: boolean;
      enableLeadFeedFlow: boolean;
      enableWebsiteNotificationBridge: boolean;
    };
  };
}

export const INSTANCE_CONFIGS: Record<PrototypeInstanceId, PrototypeInstanceConfig> = {
  engagement: {
    id: 'engagement',
    name: 'Headless Hunter',
    description: 'Exploration of how our agent can translate across other platforms.',
    badge: 'Exploration',
    enabledPlatforms: ['website', 'slack', 'chatgpt', 'linkedin', 'teams'],
    defaultPlatform: 'website',
    slack: {
      variant: 'engagement',
      featureFlags: {
        enableEscalationFlow: true,
        enableLeadFeedFlow: true,
        enableWebsiteNotificationBridge: true,
      },
    },
  },
  'july-september': {
    id: 'july-september',
    name: 'Jul - Sep Slack Experience',
    description: 'Slack experience for customer engagement agent and hunter.',
    enabledPlatforms: ['website', 'slack'],
    defaultPlatform: 'website',
    slack: {
      variant: 'july-september',
      featureFlags: {
        enableEscalationFlow: true,
        enableLeadFeedFlow: true,
        enableWebsiteNotificationBridge: true,
      },
    },
  },
  vision: {
    id: 'vision',
    name: 'Slack Vision',
    description: 'Extending beyond current capabilities to influence needs to support our engagement agent experience.',
    badge: 'Not Started',
    enabledPlatforms: ['website', 'slack'],
    defaultPlatform: 'website',
    slack: {
      variant: 'vision',
      featureFlags: {
        enableEscalationFlow: true,
        enableLeadFeedFlow: true,
        enableWebsiteNotificationBridge: true,
      },
    },
  },
};

export function getInstanceFromSearch(search: string): PrototypeInstanceConfig | null {
  const params = new URLSearchParams(search);
  const instance = params.get('instance');
  if (!instance) return null;

  if (instance in INSTANCE_CONFIGS) {
    return INSTANCE_CONFIGS[instance as PrototypeInstanceId];
  }

  return null;
}
