# Visual Specifications Index

Reference images exported from Figma for pixel-perfect component implementation.

## Files Overview

### Full Application View
- **VIEW_Slack_Desktop_Channel.png** (1266KB)
  - Complete Slack desktop interface
  - Shows full layout composition: Top bar, Nav bar, Sidebar, Main channel view, Thread panel
  - Useful for understanding overall spacing, proportions, and layout relationships

---

## Component Specifications

### Layout Components (Organisms)

#### 1. COMPONENT_Top_Bar.png (9KB)
**Location:** Top of application window  
**Description:** macOS window controls (traffic lights) and app title area  
**Contains:**
- Window control buttons (red, yellow, green)
- App title/workspace name area

**Atomic breakdown:**
- Atoms: Window control buttons
- Layout: Horizontal flex, left-aligned

---

#### 2. COMPONENT_Nav_Bar.png (37KB)
**Location:** Left edge of application  
**Description:** Vertical navigation sidebar with workspace switcher and primary navigation  
**Contains:**
- Workspace avatar/icon (with notification badge "2")
- Navigation icons (vertical stack)
  - Home/DM icon
  - Activity icon (with badge "1")
  - Later icon (with badge "1")
  - More items
  - Add workspace button
- User profile avatar at bottom (with online status indicator)

**Atomic breakdown:**
- Atoms: Avatar, IconButton, Badge, StatusIndicator
- Molecules: WorkspaceSwitcher, NavItem with badge
- Layout: Vertical flex, space-between (icons at top, profile at bottom)

**Key measurements:**
- Width: ~68px
- Background: Dark purple/aubergine
- Badge: Small circle with number, positioned top-right of icon

---

#### 3. COMPONENT_Sidebar_Content.png (175KB)
**Location:** Between nav bar and main content  
**Description:** Channel and DM list sidebar  
**Contains:**
- Header with "Unreads" section
- "Drafts & sent" section  
- "Starred" section
- Channels list:
  - Section headers (# helpdesk, 🔒 hiring)
  - Expandable channel groups
  - Active channel highlight (project-welo)
  - Sub-channels indented
  - Channel names with icons (# sales, # support, # user-feedback)
- Direct Messages section:
  - User avatars
  - Names (Lee Hao, Lisa Dawson)
  - Unread badge ("1")
- Apps section (Polly)

**Atomic breakdown:**
- Atoms: Icon, Text, Badge, Avatar
- Molecules: ChannelItem, DMItem, SectionHeader, ChannelGroup
- Layout: Vertical scroll list, hierarchical indentation

**Key features:**
- Selected state: Light purple background
- Icons: Varied (emoji, lock, hash, at-sign)
- Collapsible sections (arrows)
- Badge positioning: Right-aligned

---

#### 4. COMPONENT_Primary_view_header.png (26KB)
**Location:** Top of main content area  
**Description:** Channel header with title and action buttons  
**Contains:**
- Channel icon (star outline)
- Channel name (# project-acme)
- Member count (👥 12)
- Action buttons:
  - Headphones icon (huddle)
  - Dropdown arrow
  - Bell icon (notifications)
  - Search icon
  - More options (three dots)
- Secondary tab bar:
  - Messages (active - underlined)
  - Canvas
  - Pins
  - Bookmarks
  - Files
  - Workflow
  - Plus icon (add more)

**Atomic breakdown:**
- Atoms: Icon, IconButton, Text, Badge
- Molecules: ChannelTitle, ActionBar, TabBar, Tab
- Layout: Two-row header (top: title + actions, bottom: tabs)

**Key measurements:**
- Height: ~100px (two rows)
- Active tab: Purple underline
- Icon spacing: ~16px between buttons

---

#### 5. COMPONENT_Composer.png (20KB)
**Location:** Bottom of main content area  
**Description:** Message input composer  
**Contains:**
- Input field with placeholder "Message #project-acme"
- Left toolbar:
  - Plus icon (attachments)
  - Text formatting (Aa)
  - Emoji picker
  - Mention (@)
  - Divider
  - Video icon
  - Audio/mic icon
  - Divider
  - Shortcuts icon
- Right actions:
  - Send button (paper airplane)
  - More options (chevron down)

**Atomic breakdown:**
- Atoms: Input, IconButton, Divider
- Molecules: ComposerToolbar, ComposerInput
- Layout: Single-row flex, rounded border

**Key measurements:**
- Height: ~56px
- Border radius: Large (pill-shaped)
- Border: 1px subtle gray
- Icon size: ~20px

---

#### 6. COMPONENT_Secondary_view.png (205KB)
**Location:** Right panel (thread view)  
**Description:** Thread/conversation detail panel  
**Contains:**
- Header:
  - "Thread" title
  - Share icon
  - Close button (X)
- Message thread:
  - Original message (Lee Hao, 10:56 AM)
  - Quoted/referenced text with blue mention
  - Reply messages with timestamps
  - Threaded conversation layout
  - User avatars
- Formatting toolbar:
  - Bold, Italic, Strikethrough
  - Link, List (ordered/unordered)
  - More options
- Reply composer:
  - "Reply..." placeholder
  - Emoji, mention, attachment icons
  - Send button

**Atomic breakdown:**
- Atoms: Avatar, Text, Icon, Button
- Molecules: MessageItem, ThreadHeader, MessageComposer
- Organisms: ThreadPanel
- Layout: Vertical flex, scrollable message area

**Key features:**
- Narrower than main view (~340px)
- Nested replies indented
- Timestamps on all messages
- User names clickable/bold

---

### 7. COMPOUND_Conversation.png (346KB)
**Location:** Main content area  
**Description:** Full conversation view (main channel messages)  
**Contains:**
- Channel header (# project-acme)
- Message list:
  - User avatars (left-aligned)
  - User names with timestamps
  - Message content
  - Mentions highlighted (@zoe)
  - Reactions/emojis on messages
  - Reply count ("3 replies - Last reply today at 11:22 AM")
  - "New" indicator for unread messages
- Message composer at bottom

**Atomic breakdown:**
- Atoms: Avatar, Text, Timestamp, Emoji, Badge
- Molecules: Message, MessageWithReplies, ReactionBar
- Organisms: MessageList, ConversationView
- Layout: Vertical scroll, messages stacked

**Key features:**
- Avatar size: ~36px
- Message spacing: ~12px vertical padding
- Hover states on messages
- Reply threading indicator
- Unread message divider ("New" badge)

---

## Component Hierarchy

```
Application Layout
├── Top Bar (macOS controls)
├── Nav Bar (Workspace switcher + primary nav)
├── Sidebar Content (Channels + DMs)
└── Main Content Area
    ├── Primary View Header (Channel header + tabs)
    ├── Conversation (Message list)
    └── Composer (Message input)
    └── [Optional] Secondary View (Thread panel)
```

---

## Design System Elements to Extract

### Atoms Needed
- [ ] Avatar (with status indicator)
- [ ] Badge (notification count)
- [ ] Button (icon button, text button)
- [ ] Icon (consistent size, color)
- [ ] Input (text input)
- [ ] Timestamp
- [ ] Divider

### Molecules Needed
- [ ] ChannelItem (icon + text + badge)
- [ ] DMItem (avatar + name + status)
- [ ] MessageItem (avatar + name + content + timestamp)
- [ ] Tab (text + icon + active state)
- [ ] ToolbarGroup (icon buttons grouped)

### Organisms Needed
- [ ] NavBar (full vertical navigation)
- [ ] Sidebar (channel/DM list)
- [ ] ChannelHeader (title + actions + tabs)
- [ ] MessageList (scrollable conversation)
- [ ] Composer (full message input with toolbar)
- [ ] ThreadPanel (side panel for threads)

### Templates Needed
- [ ] ChannelLayout (sidebar + main + optional thread)
- [ ] WorkspaceLayout (nav + sidebar + content)

---

## Next Steps

1. **Start with Atoms:** Avatar, Badge, Button, Icon
2. **Build up to Molecules:** ChannelItem, MessageItem
3. **Compose Organisms:** Sidebar, MessageList, Composer
4. **Assemble Templates:** Full channel view

Each component should be cross-referenced with Figma MCP to extract exact:
- Spacing values
- Color tokens
- Border radius
- Font sizes and weights
- Interactive states (hover, active, focus)

---

## Cross-Reference Strategy

When building each component:
1. Use this PNG as visual reference
2. Fetch matching component from Figma MCP
3. Extract exact measurements and tokens
4. Build component with design tokens
5. Compare rendered component against PNG
6. Iterate until pixel-perfect

---

## Measurements to Extract

For each component, document:
- Width/height
- Padding/margin
- Border radius
- Font size/weight
- Icon size
- Spacing between elements
- Color tokens used
- Shadow/elevation

Store these in individual component spec files as needed.
