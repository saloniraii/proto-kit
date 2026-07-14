/**
 * Lightweight Lightning Message Service adapter for lex-slds
 * Provides simple pub/sub without Salesforce platform dependencies
 */

const subscribers = new Map();
let subscriberId = 0;

// Create a proper wire adapter for MessageContext
export const MessageContext = Symbol('MessageContext');

// Message channel definitions
export const PRIORITY_SELECTION_CHANNEL = { __channel: 'PrioritySelection__c' };
export const QUEUE_STATS_CHANNEL = { __channel: 'QueueStats__c' };
export const PRIORITY_FILTER_CHANNEL = { __channel: 'PriorityFilter__c' };

export function publish(messageContext, messageChannel, message) {
  const channelName = messageChannel?.__channel || 'unknown';
  const subs = subscribers.get(channelName) || [];
  subs.forEach(sub => {
    try {
      sub.callback(message);
    } catch (e) {
      console.error('LMS publish error:', e);
    }
  });
}

export function subscribe(messageContext, messageChannel, callback, options) {
  const channelName = messageChannel?.__channel || 'unknown';
  const id = ++subscriberId;
  const sub = { id, callback };

  if (!subscribers.has(channelName)) {
    subscribers.set(channelName, []);
  }
  subscribers.get(channelName).push(sub);

  return { id, channelName };
}

export function unsubscribe(subscription) {
  if (!subscription) return;
  const subs = subscribers.get(subscription.channelName);
  if (subs) {
    const index = subs.findIndex(s => s.id === subscription.id);
    if (index !== -1) {
      subs.splice(index, 1);
    }
  }
}
