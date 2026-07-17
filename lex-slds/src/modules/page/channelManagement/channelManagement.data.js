/* Channel Home — onboarding + do-more seed data.
 * Recovered verbatim from the compiled prototype build (fork/main cf59255).
 * 4 journey stages (day0/day7/day30/complete); each drives the tactical panel + do-more cards.
 */
export const DEFAULT_JOURNEY = "day0";

export const JOURNEY_MENU = [
    {
        "label": "Day 0",
        "value": "day0"
    },
    {
        "label": "Day 7",
        "value": "day7"
    },
    {
        "label": "Day 30",
        "value": "day30"
    },
    {
        "label": "Onboarding Over",
        "value": "complete"
    }
];

export const OBJECT_LIST_PATHS = {
    "Account": "/accounts",
    "Contact": "/contacts",
    "Lead": "/leads",
    "Opportunity": "/opportunities",
    "Report": "/reports",
    "Dashboard": "/dashboards",
    "Case": "/cases",
    "Quote": "/quotes"
};

export const JOURNEYS = {
    "day0": {
        "label": "Day 0",
        "abbr": "Day 0",
        "headline": "Get started right away",
        "panelState": "welcome",
        "tacticalStepGroups": [
            {
                "groupId": "getting-started",
                "groupLabel": "Getting Started",
                "steps": [
                    {
                        "id": "trailhead-partner-cloud",
                        "title": "Complete Trailhead Module for Partner Cloud",
                        "description": "Learn the fundamentals of Partner Cloud before diving into configuration.",
                        "stepType": "dependency",
                        "dependencyMessage": "Pre-requisite: Partner Cloud Initial Setup must be complete in your org.",
                        "tabApiName": "",
                        "videoUrl": "",
                        "explainer": "This Trailhead module covers the core concepts of Partner Relationship Management — how partner accounts, deal registration, and channel programs work together.",
                        "ctaLabel": "Open Trailhead",
                        "resources": [
                            {
                                "label": "Partner Relationship Management",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-relationship-management",
                                "category": "trailhead"
                            }
                        ]
                    },
                    {
                        "id": "create-partner-accounts",
                        "title": "Create Partner Accounts",
                        "description": "Set up account records for your partner organizations.",
                        "stepType": "normal",
                        "tabApiName": "object:Account",
                        "videoUrl": "https://www.youtube.com/watch?v=aMsG2HXFCLU",
                        "explainer": "Partner Accounts are the foundation of your channel. Create an Account, then enable it as a Partner Account to give that organization access to your partner portal and programs.",
                        "ctaLabel": "Go to Accounts",
                        "resources": [
                            {
                                "label": "Creating Partner Accounts",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.partners_creating_partner_accounts.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Partner Account Setup Guide",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.partners_creating_partner_accounts.htm&type=5",
                                "category": "guide"
                            }
                        ]
                    },
                    {
                        "id": "create-partner-users",
                        "title": "Create Partner Users",
                        "description": "Enable contacts as partner users so they can log into the portal.",
                        "stepType": "normal",
                        "isConfigured": true,
                        "configuredBy": "Priya Sharma",
                        "configuredDate": "2025-06-10",
                        "tabApiName": "object:Contact",
                        "videoUrl": "",
                        "explainer": "Once you have a Partner Account, enable a Contact under that account as an External User. This gives them login credentials to access the partner portal.",
                        "ctaLabel": "Go to Contacts",
                        "resources": [
                            {
                                "label": "Enabling Partner Users",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.partner_portal_setup.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Partner Portal Quick Start",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-relationship-management",
                                "category": "trailhead"
                            }
                        ]
                    },
                    {
                        "id": "view-partner-experience",
                        "title": "View what your partner experience looks like",
                        "description": "Preview the portal experience by logging in as a partner user.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/SetupNetworks/home",
                        "videoUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                        "explainer": "Use \"Log in as\" on a partner user to see exactly what they see — navigation, branding, data access, and available features. This is the fastest way to validate your portal setup.",
                        "ctaLabel": "Login as Experience Cloud User",
                        "resources": [
                            {
                                "label": "Experience Cloud for Partners",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.networks_overview.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Build a Partner Portal",
                                "url": "https://trailhead.salesforce.com/content/learn/projects/build-a-community-with-knowledge-and-chat",
                                "category": "trailhead"
                            }
                        ]
                    },
                    {
                        "id": "assign-leads-opps",
                        "title": "Assign Leads, Opportunities and Accounts to Partners",
                        "description": "Distribute leads, opportunities and accounts to your partners so they can start working deals.",
                        "stepType": "normal",
                        "tabApiName": "object:Lead",
                        "videoUrl": "",
                        "explainer": "Lead and opportunity assignment lets you push qualified records directly to partner users. Partners see assigned records in their portal and can convert them.",
                        "ctaLabel": "Go to Leads",
                        "resources": [
                            {
                                "label": "Lead Distribution to Partners",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Lead Assignment Implementation",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "guide"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "deal-registration",
                "groupLabel": "Deal Registration",
                "steps": [
                    {
                        "id": "deal-reg-strategy",
                        "title": "Deal Registration Strategy",
                        "description": "Define your deal registration business process with approval and duplicate detection flows.",
                        "stepType": "dependency",
                        "isConfigured": true,
                        "configuredBy": "Jordan Lee",
                        "configuredDate": "2025-05-28",
                        "dependencyMessage": "This is an org-wide setup action. Work with your admin to configure approval flows and business processes.",
                        "tabApiName": "",
                        "videoUrl": "",
                        "explainer": "Set up the review and approval flows, duplicate detection rules, and business processes that govern how partners register deals in your org.",
                        "ctaLabel": "Go to Flow Builder",
                        "resources": [
                            {
                                "label": "Deal Registration Setup",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_deal_registration.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Deal Registration Implementation",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_deal_registration.htm&type=5",
                                "category": "guide"
                            }
                        ]
                    },
                    {
                        "id": "review-deal-reg",
                        "title": "Review Deal Registrations & Conflicts",
                        "description": "Review and approve registered deals, resolve conflicts between partners.",
                        "stepType": "normal",
                        "tabApiName": "object:DealRegistration",
                        "videoUrl": "",
                        "explainer": "As deals are registered by partners, review them for approval, check for conflicts with other partners or direct sales, and route them through your defined process.",
                        "ctaLabel": "Go to Deal Registrations",
                        "resources": [
                            {
                                "label": "Managing Deal Registrations",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_deal_registration.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "loyalty",
                "groupLabel": "Loyalty Programs",
                "steps": [
                    {
                        "id": "setup-loyalty-programme",
                        "title": "Set up Partner Loyalty Programme",
                        "description": "Configure loyalty tiers, requirements, and promotion criteria for your partner program.",
                        "stepType": "dependency",
                        "isConfigured": true,
                        "configuredBy": "Alex Torres",
                        "configuredDate": "2025-06-12",
                        "dependencyMessage": "This is an org-wide setup action. Configure tiers, points, and promotion rules before assigning partners.",
                        "tabApiName": "",
                        "videoUrl": "",
                        "explainer": "Define the loyalty tiers (e.g. Silver, Gold, Platinum), the criteria to qualify, and the benefits each tier unlocks. This creates the framework partners progress through.",
                        "ctaLabel": "Go to Loyalty Setup",
                        "resources": [
                            {
                                "label": "B2B Loyalty Management",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.loyalty_management.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Loyalty Management Basics",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/loyalty-management-basics",
                                "category": "trailhead"
                            }
                        ]
                    },
                    {
                        "id": "assign-loyalty-tiers",
                        "title": "Assign Partners to Loyalty Program Tiers",
                        "description": "Enroll partners into program tiers based on their level and performance.",
                        "stepType": "normal",
                        "tabApiName": "object:ChannelProgram",
                        "videoUrl": "",
                        "explainer": "Once your loyalty programme is configured, assign partners to their appropriate tiers. Each tier unlocks different benefits, incentives, and visibility in the portal.",
                        "ctaLabel": "Go to Channel Programs",
                        "resources": [
                            {
                                "label": "Channel Programs Setup",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_channel_programs.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Channel Programs Implementation",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_channel_programs.htm&type=5",
                                "category": "guide"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "enablement",
                "groupLabel": "Enablement",
                "steps": [
                    {
                        "id": "create-enablement-templates",
                        "title": "Create Partner Enablement Program Templates",
                        "description": "Build programme templates and learning courses for your partners.",
                        "stepType": "dependency",
                        "dependencyMessage": "This is an org-wide setup action. Create programme templates before assigning them to partners.",
                        "tabApiName": "",
                        "videoUrl": "",
                        "explainer": "Partner Tracks let you create guided learning paths and certification programs. Build templates that define the courses, milestones, and certifications partners need to complete.",
                        "ctaLabel": "Go to Partner Tracks",
                        "resources": [
                            {
                                "label": "Partner Enablement",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Enablement Program Setup",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "guide"
                            }
                        ]
                    },
                    {
                        "id": "assign-enablement-programmes",
                        "title": "Assign Partner Enablement Programmes to Partners",
                        "description": "Enroll partners in enablement programmes to help them ramp up.",
                        "stepType": "normal",
                        "tabApiName": "object:PartnerTrack",
                        "videoUrl": "",
                        "explainer": "Assign the enablement programmes you created to specific partners or partner tiers. Partners will see their assigned tracks in the portal and can progress through them.",
                        "ctaLabel": "Go to Partner Tracks",
                        "resources": [
                            {
                                "label": "Assigning Partner Tracks",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "joint-business-plans",
                "groupLabel": "Joint Business Plans",
                "steps": [
                    {
                        "id": "define-jbp-objectives",
                        "title": "Define Joint Business Plan Objectives",
                        "description": "Set up objective measure calculation definitions and requirements.",
                        "stepType": "dependency",
                        "dependencyMessage": "This is an org-wide setup action. Define objectives and measurement criteria before creating plans.",
                        "tabApiName": "",
                        "videoUrl": "",
                        "explainer": "Define the objectives, KPIs, and measurement calculations that will be used in Joint Business Plans. This creates the framework for collaborative goal-setting with partners.",
                        "ctaLabel": "Go to JBP Setup",
                        "resources": [
                            {
                                "label": "Joint Business Plans",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "JBP Implementation Guide",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "guide"
                            }
                        ]
                    },
                    {
                        "id": "create-first-jbp",
                        "title": "Create your first Joint Business Plan",
                        "description": "Build a collaborative business plan with mutual objectives for a partner.",
                        "stepType": "normal",
                        "tabApiName": "object:JointBusinessPlan",
                        "videoUrl": "",
                        "explainer": "Joint Business Plans align you and your partners on long-term business objectives and mutual commitments. Create your first plan to start collaborating on shared goals.",
                        "ctaLabel": "Go to Joint Business Plans",
                        "resources": [
                            {
                                "label": "Creating Joint Business Plans",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    },
                    {
                        "id": "share-jbp-with-partners",
                        "title": "Share the Joint Business Plan with Partners",
                        "description": "Share the plan with your partner so they can view objectives and contribute.",
                        "stepType": "normal",
                        "tabApiName": "object:JointBusinessPlan",
                        "videoUrl": "",
                        "explainer": "Once your JBP is ready, share it with the partner organization. They'll be able to see objectives, track progress, and collaborate on achieving mutual goals through the portal.",
                        "ctaLabel": "Go to Joint Business Plans",
                        "resources": [
                            {
                                "label": "Sharing Plans with Partners",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "dashboards",
                "groupLabel": "Dashboards",
                "steps": [
                    {
                        "id": "design-reports-dashboards",
                        "title": "Design Reports and Dashboards",
                        "description": "Build reports and dashboards to track partner performance and program health.",
                        "stepType": "dependency",
                        "dependencyMessage": "This is an org-wide setup action. Design reports that give visibility into partner pipeline, deal registration, and programme engagement.",
                        "tabApiName": "object:Report",
                        "videoUrl": "",
                        "explainer": "Create dashboards that surface partner performance metrics — pipeline by stage, deal registration status, MDF utilisation, loyalty tier distribution, and enablement completion rates.",
                        "ctaLabel": "Go to Reports",
                        "resources": [
                            {
                                "label": "Salesforce Reports & Dashboards",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.analytics_overview.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Reports & Dashboards for Lightning",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/lex_implementation_reports_702",
                                "category": "trailhead"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "agent",
                "groupLabel": "Agent",
                "steps": [
                    {
                        "id": "agent-placeholder",
                        "title": "Set up Agentforce for Partners",
                        "description": "Configure AI-powered agents to assist your partners with deal registration, status checks, and insights.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/AgentStudio/home",
                        "videoUrl": "",
                        "explainer": "Agentforce for Partners provides an AI-driven interface that assists partners by answering questions, registering deals, checking status, and surfacing insights — all from a conversation.",
                        "ctaLabel": "Go to Agent Studio",
                        "resources": [
                            {
                                "label": "Agentforce Setup",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.copilot_setup.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Agentforce Basics",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/copilot-fundamentals",
                                "category": "trailhead"
                            }
                        ]
                    }
                ]
            }
        ],
        "helpArticles": [
            {
                "label": "PRM Overview & Getting Started",
                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5"
            },
            {
                "label": "Deal Registration Setup",
                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_deal_registration.htm&type=5"
            },
            {
                "label": "B2B Loyalty Management",
                "url": "https://help.salesforce.com/s/articleView?id=sf.loyalty_management.htm&type=5"
            },
            {
                "label": "Partner Enablement & Tracks",
                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5"
            },
            {
                "label": "Agentforce for Partners",
                "url": "https://help.salesforce.com/s/articleView?id=sf.copilot_setup.htm&type=5"
            }
        ],
        "outcomeSubheading": "Unlock capabilities that help you and your partners sell more, faster.",
        "outcomeCards": [
            {
                "id": "agent",
                "icon": "standard:bot",
                "title": "Empower Partners to Register Deals on the Go",
                "description": "Partner Success Agent works on WhatsApp to register deals, check status, and surface insights — right from a conversation.",
                "cta": "Go to Partner Agents",
                "tabApiName": "setup:/lightning/setup/AgentStudio/home"
            },
            {
                "id": "collab",
                "icon": "standard:channel_programs",
                "title": "Co-sell with Partners in Real Time",
                "description": "Use shared opportunity workspaces and joint forecasting to align with partners on active deals without leaving Salesforce.",
                "cta": "Go to Collaboration",
                "tabApiName": "object:Opportunity"
            },
            {
                "id": "insights",
                "icon": "standard:insights",
                "title": "Predict Which Partners Will Hit Quota",
                "description": "AI-driven partner scoring uses engagement and pipeline signals to surface who needs attention and who is on track.",
                "cta": "Go to Insights",
                "tabApiName": "object:Report"
            },
            {
                "id": "releases",
                "icon": "standard:news",
                "title": "Know More About Partner Cloud Updates & Releases",
                "description": "Stay up to date with the latest features, enhancements, and fixes shipping in each Salesforce release.",
                "cta": "Go to Release Notes",
                "tabApiName": "setup:/lightning/setup/ReleaseUpdates/home"
            }
        ]
    },
    "day7": {
        "label": "Day 7",
        "abbr": "Day 7",
        "headline": "Activate your channel — get partners selling",
        "panelState": "tasks",
        "tacticalStepGroups": [
            {
                "groupId": "marketing-campaigns",
                "groupLabel": "Marketing & Campaigns",
                "steps": [
                    {
                        "id": "learn-co-marketing",
                        "title": "Co-Marketing with Partners",
                        "description": "Understand how campaign sharing and eligibility work together to target the right partners.",
                        "stepType": "education",
                        "educationArticles": [
                            {
                                "label": "Channel Sales for Partners (Trailhead)",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/channel-sales-for-partners"
                            },
                            {
                                "label": "Partner Marketing Best Practices",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5"
                            }
                        ]
                    },
                    {
                        "id": "share-campaign",
                        "title": "Share a Marketing Campaign with Partners",
                        "description": "Create a campaign and make it visible to partners so they can co-execute marketing plays.",
                        "stepType": "normal",
                        "tabApiName": "object:Campaign",
                        "videoUrl": "",
                        "explainer": "When Partner Marketing is enabled, you can share campaigns with partners so they can access pre-built assets, track performance, and co-execute marketing plays.",
                        "ctaLabel": "Go to Campaigns",
                        "resources": [
                            {
                                "label": "Channel Sales for Partners (Trailhead)",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/channel-sales-for-partners",
                                "category": "trailhead"
                            }
                        ]
                    },
                    {
                        "id": "set-eligibility",
                        "title": "Set Campaign Eligibility Criteria",
                        "description": "Control which partners can see and participate in specific campaigns based on tier or region.",
                        "stepType": "dependency",
                        "dependencyMessage": "Requires at least one shared campaign to be active. Create a campaign first, then configure eligibility rules.",
                        "tabApiName": "object:Campaign",
                        "videoUrl": "",
                        "explainer": "Eligibility criteria ensure the right partners access the right campaigns. This prevents campaign overload and targets resources where they'll have the most impact.",
                        "ctaLabel": "Go to Campaigns",
                        "resources": [
                            {
                                "label": "Channel Programs & Eligibility",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_channel_programs.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "enablement-incentives",
                "groupLabel": "Enablement & Incentives",
                "steps": [
                    {
                        "id": "build-enablement-track",
                        "title": "Build a Partner Enablement Track",
                        "description": "Create a learning path with modules partners must complete before they can sell.",
                        "stepType": "normal",
                        "tabApiName": "object:ChannelProgram",
                        "videoUrl": "",
                        "explainer": "Partner Tracks guide partners through onboarding and ongoing education. Combine required certifications, product training, and sales methodology into structured paths.",
                        "ctaLabel": "Go to Partner Tracks",
                        "resources": [
                            {
                                "label": "Partner Relationship Management (Trailhead)",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-relationship-management",
                                "category": "trailhead"
                            }
                        ]
                    },
                    {
                        "id": "configure-incentives",
                        "title": "Configure Incentive Compensation",
                        "description": "Set up commission rates and rebate structures for partner-sourced deals.",
                        "stepType": "dependency",
                        "dependencyMessage": "Requires Incentive Compensation (Spiff) to be enabled org-wide by your admin. Check Setup > Incentive Compensation.",
                        "tabApiName": "setup:/lightning/setup/ChannelRevenueManagement/home",
                        "videoUrl": "",
                        "explainer": "Incentive Compensation (Spiff) lets you define commission rules that automatically calculate partner payouts when deals close. Partners see their earnings in the portal.",
                        "ctaLabel": "Go to Incentives",
                        "resources": [
                            {
                                "label": "PRM Overview",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "planning-deals",
                "groupLabel": "Planning & Deal Management",
                "steps": [
                    {
                        "id": "create-joint-business-plan",
                        "title": "Create a Joint Business Plan",
                        "description": "Collaborate with a strategic partner on shared revenue targets and quarterly goals.",
                        "stepType": "normal",
                        "tabApiName": "object:Account",
                        "videoUrl": "",
                        "explainer": "Joint Business Plans align you and your top partners on revenue targets, marketing plays, and enablement goals. Track progress against shared KPIs each quarter.",
                        "ctaLabel": "Go to Account Plans",
                        "resources": [
                            {
                                "label": "PRM Partner Management",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    },
                    {
                        "id": "set-deal-approval-rules",
                        "title": "Refine Deal Approval Rules",
                        "description": "Define which deals auto-approve and which need manager review based on size or region.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/ApprovalProcesses/home",
                        "videoUrl": "",
                        "explainer": "Now that deals are flowing in, set rules to auto-approve smaller deals while routing larger ones for review. This reduces your workload without losing oversight.",
                        "ctaLabel": "Go to Approval Processes",
                        "resources": [
                            {
                                "label": "Deal Registration",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_deal_registration.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            }
        ],
        "helpArticles": [
            {
                "label": "Channel Sales for Partners",
                "url": "https://trailhead.salesforce.com/content/learn/modules/channel-sales-for-partners"
            },
            {
                "label": "Partner Relationship Management",
                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-relationship-management"
            },
            {
                "label": "Channel Programs Setup",
                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_channel_programs.htm&type=5"
            },
            {
                "label": "Deal Registration",
                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_deal_registration.htm&type=5"
            },
            {
                "label": "Channel Sales Strategy Guide",
                "url": "https://www.salesforce.com/sales/partner-relationship-management/channel-sales-guide/"
            }
        ],
        "outcomeSubheading": "Unlock capabilities that help you and your partners sell more, faster.",
        "outcomeCards": [
            {
                "id": "agent",
                "icon": "standard:bot",
                "title": "Empower Partners to Register Deals on the Go",
                "description": "Partner Success Agent works on WhatsApp to register deals, check status, and surface insights — right from a conversation.",
                "cta": "Go to Partner Agents",
                "tabApiName": "setup:/lightning/setup/AgentStudio/home"
            },
            {
                "id": "collab",
                "icon": "standard:channel_programs",
                "title": "Co-sell with Partners in Real Time",
                "description": "Use shared opportunity workspaces and joint forecasting to align with partners on active deals without leaving Salesforce.",
                "cta": "Go to Collaboration",
                "tabApiName": "object:Opportunity"
            },
            {
                "id": "insights",
                "icon": "standard:insights",
                "title": "Predict Which Partners Will Hit Quota",
                "description": "AI-driven partner scoring uses engagement and pipeline signals to surface who needs attention and who is on track.",
                "cta": "Go to Insights",
                "tabApiName": "object:Report"
            },
            {
                "id": "releases",
                "icon": "standard:news",
                "title": "Know More About Partner Cloud Updates & Releases",
                "description": "Stay up to date with the latest features, enhancements, and fixes shipping in each Salesforce release.",
                "cta": "Go to Release Notes",
                "tabApiName": "setup:/lightning/setup/ReleaseUpdates/home"
            }
        ]
    },
    "day30": {
        "label": "Day 30",
        "abbr": "Day 30",
        "headline": "Optimize and scale your partner program",
        "panelState": "tasks",
        "tacticalStepGroups": [
            {
                "groupId": "performance-loyalty",
                "groupLabel": "Performance & Loyalty",
                "steps": [
                    {
                        "id": "learn-scorecards",
                        "title": "Partner Scorecards & KPIs",
                        "description": "Learn how to measure partner performance beyond revenue — engagement, training, and deal velocity.",
                        "stepType": "education",
                        "educationArticles": [
                            {
                                "label": "Channel Sales Strategy",
                                "url": "https://www.salesforce.com/sales/partner-relationship-management/channel-sales-guide/"
                            },
                            {
                                "label": "PRM Overview",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5"
                            }
                        ]
                    },
                    {
                        "id": "setup-scorecard",
                        "title": "Define Partner Scorecard Metrics",
                        "description": "Choose KPIs to track on the Partner Scorecard — revenue, deal velocity, training, engagement.",
                        "stepType": "normal",
                        "tabApiName": "object:Report",
                        "videoUrl": "",
                        "explainer": "Scorecards give you a single view of each partner's performance. Define the metrics that matter to your program so you can identify who needs help and who deserves more investment.",
                        "ctaLabel": "Go to Reports",
                        "resources": [
                            {
                                "label": "PRM Overview",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Channel Sales Strategy",
                                "url": "https://www.salesforce.com/sales/partner-relationship-management/channel-sales-guide/",
                                "category": "guide"
                            }
                        ]
                    },
                    {
                        "id": "create-loyalty-program",
                        "title": "Create a B2B Loyalty Program",
                        "description": "Reward partners for engagement, certifications, and revenue milestones — not just closed deals.",
                        "stepType": "dependency",
                        "dependencyMessage": "Requires Loyalty Management to be provisioned in your org. Contact Salesforce support or check Setup > Loyalty Management.",
                        "tabApiName": "setup:/lightning/setup/LoyaltyManagement/home",
                        "videoUrl": "",
                        "explainer": "B2B Loyalty lets you reward partners for completing training, registering deals consistently, and driving adoption — building habits that compound over time.",
                        "ctaLabel": "Go to Loyalty Management",
                        "resources": [
                            {
                                "label": "Loyalty Management Basics (Trailhead)",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/loyalty-management-basics",
                                "category": "trailhead"
                            },
                            {
                                "label": "Loyalty Management",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.loyalty_management.htm&type=5",
                                "category": "help"
                            }
                        ]
                    },
                    {
                        "id": "define-program-tiers",
                        "title": "Refine Program Tiers & Benefits",
                        "description": "Adjust tier thresholds based on real partner performance data from the first month.",
                        "stepType": "normal",
                        "tabApiName": "object:ChannelProgram",
                        "videoUrl": "",
                        "explainer": "Now that you have data, refine what each tier earns (margins, leads, MDF access) and what partners need to achieve to level up. Make the progression visible and motivating.",
                        "ctaLabel": "Go to Channel Programs",
                        "resources": [
                            {
                                "label": "Channel Programs Setup",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_channel_programs.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "portal-analytics",
                "groupLabel": "Portal Personalization & Analytics",
                "steps": [
                    {
                        "id": "set-audience-rules",
                        "title": "Personalize Portal by Partner Tier",
                        "description": "Show different content and pages based on partner tier, region, or specialization.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/SetupNetworks/home",
                        "videoUrl": "",
                        "explainer": "Audience targeting lets you personalize the portal — Gold partners see different resources and CTAs than Silver. Target by profile, tier, record type, or custom criteria.",
                        "ctaLabel": "Go to Audiences",
                        "resources": [
                            {
                                "label": "Experience Cloud Basics (Trailhead)",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/community_cloud_basics",
                                "category": "trailhead"
                            },
                            {
                                "label": "Experience Cloud for Partners",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.networks_overview.htm&type=5",
                                "category": "help"
                            }
                        ]
                    },
                    {
                        "id": "setup-channel-analytics",
                        "title": "Build Channel Analytics Dashboards",
                        "description": "Create dashboards that show pipeline by partner, deal conversion rates, and fund utilization.",
                        "stepType": "normal",
                        "tabApiName": "object:Dashboard",
                        "videoUrl": "",
                        "explainer": "Now that deals and funds are flowing, build dashboards to track what's working. Focus on deal conversion by partner, fund ROI, and training completion rates.",
                        "ctaLabel": "Go to Dashboards",
                        "resources": [
                            {
                                "label": "PRM Partner Management",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "notifications",
                "groupLabel": "Partner Engagement",
                "steps": [
                    {
                        "id": "configure-notifications",
                        "title": "Set Up Partner Notifications & Alerts",
                        "description": "Configure email and in-app notifications so partners know when deals are approved, funds allocated, or tiers change.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/CustomNotifications/home",
                        "videoUrl": "",
                        "explainer": "Partners who get timely notifications are more engaged. Set up alerts for deal status changes, fund approvals, new campaigns, and tier upgrades.",
                        "ctaLabel": "Go to Notifications",
                        "resources": [
                            {
                                "label": "PRM Setup",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_setup_background.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            }
        ],
        "helpArticles": [
            {
                "label": "Loyalty Management Basics",
                "url": "https://trailhead.salesforce.com/content/learn/modules/loyalty-management-basics"
            },
            {
                "label": "Channel Programs Setup",
                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_channel_programs.htm&type=5"
            },
            {
                "label": "Experience Cloud Basics",
                "url": "https://trailhead.salesforce.com/content/learn/modules/community_cloud_basics"
            },
            {
                "label": "Channel Sales Strategy Guide",
                "url": "https://www.salesforce.com/sales/partner-relationship-management/channel-sales-guide/"
            },
            {
                "label": "Partner Ecosystem Management",
                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-ecosystem-management-quick-look"
            }
        ],
        "outcomeSubheading": "Unlock capabilities that help you and your partners sell more, faster.",
        "outcomeCards": [
            {
                "id": "agent",
                "icon": "standard:bot",
                "title": "Empower Partners to Register Deals on the Go",
                "description": "Partner Success Agent works on WhatsApp to register deals, check status, and surface insights — right from a conversation.",
                "cta": "Go to Partner Agents",
                "tabApiName": "setup:/lightning/setup/AgentStudio/home"
            },
            {
                "id": "collab",
                "icon": "standard:channel_programs",
                "title": "Co-sell with Partners in Real Time",
                "description": "Use shared opportunity workspaces and joint forecasting to align with partners on active deals without leaving Salesforce.",
                "cta": "Go to Collaboration",
                "tabApiName": "object:Opportunity"
            },
            {
                "id": "insights",
                "icon": "standard:insights",
                "title": "Predict Which Partners Will Hit Quota",
                "description": "AI-driven partner scoring uses engagement and pipeline signals to surface who needs attention and who is on track.",
                "cta": "Go to Insights",
                "tabApiName": "object:Report"
            },
            {
                "id": "releases",
                "icon": "standard:news",
                "title": "Know More About Partner Cloud Updates & Releases",
                "description": "Stay up to date with the latest features, enhancements, and fixes shipping in each Salesforce release.",
                "cta": "Go to Release Notes",
                "tabApiName": "setup:/lightning/setup/ReleaseUpdates/home"
            }
        ]
    },
    "complete": {
        "label": "Onboarding Over",
        "abbr": "Done",
        "headline": "Your partner program is live — keep growing",
        "panelState": "complete",
        "tacticalStepGroups": [
            {
                "groupId": "growth",
                "groupLabel": "Growth & Expansion",
                "steps": [
                    {
                        "id": "review-partner-performance",
                        "title": "Run Your First Partner Business Review",
                        "description": "Use scorecards and dashboards to conduct a structured review with your top partners.",
                        "stepType": "normal",
                        "tabApiName": "object:Report",
                        "videoUrl": "",
                        "explainer": "Quarterly business reviews are where partnerships level up. Use scorecards to show each partner their performance, celebrate wins, and set goals for the next quarter.",
                        "ctaLabel": "Go to Reports",
                        "resources": [
                            {
                                "label": "PRM Partner Management",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            },
                            {
                                "label": "Channel Sales Strategy",
                                "url": "https://www.salesforce.com/sales/partner-relationship-management/channel-sales-guide/",
                                "category": "guide"
                            }
                        ]
                    },
                    {
                        "id": "expand-partner-ecosystem",
                        "title": "Recruit New Partners",
                        "description": "Use Partner Connect and referral flows to grow your ecosystem with the right partners.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/PartnerConnect/home",
                        "videoUrl": "",
                        "explainer": "Now that your program is proven, recruit more partners. Use your success metrics to attract the right profile — partners who match the characteristics of your top performers.",
                        "ctaLabel": "Go to Partner Connect",
                        "resources": [
                            {
                                "label": "Partner Connect Setup",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_connect.htm&type=5",
                                "category": "help"
                            }
                        ]
                    },
                    {
                        "id": "launch-marketplace",
                        "title": "Launch a Partner Marketplace",
                        "description": "Give customers a branded directory to discover, compare, and engage certified partners.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/SetupNetworks/home",
                        "videoUrl": "",
                        "explainer": "A partner marketplace lets your customers self-serve — they find and engage partners directly, reducing your team's workload while growing partner pipeline.",
                        "ctaLabel": "Go to Marketplace",
                        "resources": [
                            {
                                "label": "PRM Overview",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "ai-automation",
                "groupLabel": "AI & Automation",
                "steps": [
                    {
                        "id": "learn-ai-partners",
                        "title": "AI for Partner Programs",
                        "description": "Understand how Einstein and Agentforce can automate partner management tasks.",
                        "stepType": "education",
                        "educationArticles": [
                            {
                                "label": "Partner Relationship Management (Trailhead)",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-relationship-management"
                            },
                            {
                                "label": "Partner Ecosystem Management",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-ecosystem-management-quick-look"
                            }
                        ]
                    },
                    {
                        "id": "enable-ai-scoring",
                        "title": "Enable AI Partner Scoring",
                        "description": "Use Einstein to predict which partners will hit quota and which need attention.",
                        "stepType": "dependency",
                        "dependencyMessage": "Requires Einstein to be enabled org-wide. Your admin needs to activate Einstein in Setup > Einstein > Einstein Platform.",
                        "tabApiName": "setup:/lightning/setup/EinsteinSearchAssistant/home",
                        "videoUrl": "",
                        "explainer": "AI-driven partner scoring analyzes engagement patterns, pipeline velocity, and training completion to give each partner a health score. Focus your time on partners who are at risk.",
                        "ctaLabel": "Go to Einstein",
                        "resources": [
                            {
                                "label": "Partner Relationship Management (Trailhead)",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-relationship-management",
                                "category": "trailhead"
                            }
                        ]
                    },
                    {
                        "id": "automate-with-agentforce",
                        "title": "Deploy Agentforce for Partners",
                        "description": "Let an AI agent handle routine partner inquiries — deal status, fund balance, training progress.",
                        "stepType": "normal",
                        "tabApiName": "setup:/lightning/setup/AgentStudio/home",
                        "videoUrl": "",
                        "explainer": "Agentforce for Partners gives your partners 24/7 support through conversational AI. Partners can register deals, check approvals, and get answers without waiting for your team.",
                        "ctaLabel": "Go to Agentforce",
                        "resources": [
                            {
                                "label": "PRM Overview",
                                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_relationship_mgmt.htm&type=5",
                                "category": "help"
                            }
                        ]
                    }
                ]
            },
            {
                "groupId": "revenue-management",
                "groupLabel": "Channel Revenue Management",
                "steps": [
                    {
                        "id": "setup-channel-revenue-mgmt",
                        "title": "Explore Channel Revenue Management",
                        "description": "Add rebate management, price protection, and ship & debit to your channel operations.",
                        "stepType": "dependency",
                        "dependencyMessage": "Channel Revenue Management is a separate add-on license. Verify your org has the ChRM license provisioned before configuring.",
                        "tabApiName": "setup:/lightning/setup/ChannelRevenueManagement/home",
                        "videoUrl": "",
                        "explainer": "Channel Revenue Management extends PRM with inventory tracking, rebate payouts, and price protection — the financial backbone of mature channel programs.",
                        "ctaLabel": "Learn About ChRM",
                        "resources": [
                            {
                                "label": "Channel Revenue Management",
                                "url": "https://www.salesforce.com/sales/channel-revenue-management/",
                                "category": "guide"
                            },
                            {
                                "label": "Partner Ecosystem Management",
                                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-ecosystem-management-quick-look",
                                "category": "trailhead"
                            }
                        ]
                    }
                ]
            }
        ],
        "helpArticles": [
            {
                "label": "Partner Ecosystem Management",
                "url": "https://trailhead.salesforce.com/content/learn/modules/partner-ecosystem-management-quick-look"
            },
            {
                "label": "Channel Revenue Management",
                "url": "https://www.salesforce.com/sales/channel-revenue-management/"
            },
            {
                "label": "Partner Connect Setup",
                "url": "https://help.salesforce.com/s/articleView?id=sf.prm_partner_connect.htm&type=5"
            },
            {
                "label": "Channel Sales Strategy Guide",
                "url": "https://www.salesforce.com/sales/partner-relationship-management/channel-sales-guide/"
            },
            {
                "label": "Trends in Partner Selling Report",
                "url": "https://www.salesforce.com/form/sales/trends-in-partner-selling/?d=pb"
            }
        ],
        "outcomeSubheading": "Unlock capabilities that help you and your partners sell more, faster.",
        "outcomeCards": [
            {
                "id": "agent",
                "icon": "standard:bot",
                "title": "Empower Partners to Register Deals on the Go",
                "description": "Partner Success Agent works on WhatsApp to register deals, check status, and surface insights — right from a conversation.",
                "cta": "Go to Partner Agents",
                "tabApiName": "setup:/lightning/setup/AgentStudio/home"
            },
            {
                "id": "collab",
                "icon": "standard:channel_programs",
                "title": "Co-sell with Partners in Real Time",
                "description": "Use shared opportunity workspaces and joint forecasting to align with partners on active deals without leaving Salesforce.",
                "cta": "Go to Collaboration",
                "tabApiName": "object:Opportunity"
            },
            {
                "id": "insights",
                "icon": "standard:insights",
                "title": "Predict Which Partners Will Hit Quota",
                "description": "AI-driven partner scoring uses engagement and pipeline signals to surface who needs attention and who is on track.",
                "cta": "Go to Insights",
                "tabApiName": "object:Report"
            },
            {
                "id": "releases",
                "icon": "standard:news",
                "title": "Know More About Partner Cloud Updates & Releases",
                "description": "Stay up to date with the latest features, enhancements, and fixes shipping in each Salesforce release.",
                "cta": "Go to Release Notes",
                "tabApiName": "setup:/lightning/setup/ReleaseUpdates/home"
            }
        ]
    }
};
