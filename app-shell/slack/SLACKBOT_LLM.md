# Slackbot LLM Integration

This prototype includes a working LLM-powered Slackbot that connects to the Salesforce AI Research LLM Gateway.

## How it works

The Slackbot conversation view now supports **two modes**:

1. **Scripted demo flows** - The original onboarding paths (Tell me about your business, Build your pipeline, Research accounts)
2. **LLM-powered free chat** - When you send a message outside of a scripted flow, Slackbot uses GPT-4o-mini to respond naturally

## Features

✅ **Real LLM responses** - Connects to `gpt-4o-mini` via Salesforce AI Research Gateway  
✅ **Conversation history** - Multi-turn conversations with context from previous messages  
✅ **Typing indicator** - Animated dots while Slackbot is "thinking"  
✅ **Realistic delays** - 1-2 second delay before responses to feel more natural  
✅ **In-character** - System prompt ensures Slackbot stays in character as the Slack AI assistant  

## How to use

1. Open the prototype at `http://localhost:5173`
2. Click **Slackbot** in the sidebar (or navigate to the Slackbot DM)
3. You can:
   - **Start a scripted flow** - Click one of the prompt cards on the welcome screen
   - **Chat freely** - Type any message to get an LLM response
   - **Mix modes** - Complete a scripted flow, then continue chatting with the LLM

## Technical details

### API Configuration

- **Endpoint:** `https://gateway.salesforceresearch.ai/openai/process/v1/chat/completions`
- **Model:** `gpt-4o-mini`
- **API Key:** `5a587c6bde17207143957617785ad696`

### System Prompt

```
You are Slackbot, the AI assistant built into Slack by Salesforce. You only exist inside Slack. 
You live in the Slackbot direct message thread. You are NOT a general-purpose chatbot — you are 
specifically Slackbot. Respond only as Slackbot would: friendly, concise, and helpful. You help 
users with Slack-related tasks, answer questions, summarize things, and assist with work. Never 
break character. Never refer to yourself as an AI model, ChatGPT, Claude, or anything other than 
Slackbot.
```

### Code structure

- **`src/services/slackbot-api.ts`** - API service for LLM calls
  - `sendToSlackbot()` - Sends message with conversation history
  - `simulateTypingDelay()` - Adds 1-2 second realistic delay
  
- **`src/components/typing-indicator/`** - Animated typing indicator component

- **`src/components/slackbot-conversation-view/`** - Main conversation view
  - Handles both scripted turns and LLM responses
  - Maintains conversation history for context
  - Shows typing indicator while waiting

## Example conversations

**User:** "What can you help me with?"  
**Slackbot:** "I can help you with lots of things right in Slack! I can answer questions about Slack features, help you find messages or files, create reminders, manage your to-do list, and assist with your work. What would you like help with today?"

**User:** "How do I create a channel?"  
**Slackbot:** "Creating a channel is easy! Click the '+' icon next to 'Channels' in your sidebar, then choose 'Create a channel'. Give it a name and description, decide if it should be public or private, and you're all set. Want me to walk you through it?"

## Changing the API key

To use a different API key, edit `src/services/slackbot-api.ts` and update the `API_KEY` constant.

## Switching models

To use a different model (e.g., `gpt-4`), edit `src/services/slackbot-api.ts` and update the `MODEL` constant.
