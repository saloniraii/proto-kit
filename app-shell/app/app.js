// ========== Clouds ==========
const CLOUDS = {
    'sales': {
        label: 'Sales Cloud',
        color: '#1B96FF',
        tagline: 'Pipeline, forecasting & revenue',
        icon: 'assets/icons/sales-cloud.svg',
        icon3d: 'assets/icons/3d-sales-cloud.png',
        description: 'We design the experiences that help sales teams close deals — from reps managing pipelines and engaging prospects, to managers coaching with real-time insights, to operations teams optimizing the revenue lifecycle.',
        personas: ['Sales Rep', 'Sales Manager', 'Sales Ops', 'Revenue Leader'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'service': {
        label: 'Service Cloud',
        color: '#E86DB0',
        tagline: 'Case management & customer support',
        icon: 'assets/icons/service.svg',
        icon3d: 'assets/icons/3d-service.png',
        description: 'We design the service experience across every channel — from agents resolving cases with AI-powered insights, to customers self-serving through knowledge bases and chatbots, to supervisors monitoring performance in real time.',
        personas: ['Service Agent', 'Supervisor', 'Customer', 'Service Admin'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'marketing': {
        label: 'Marketing Cloud',
        color: '#FF6D3B',
        tagline: 'Campaigns, journeys & engagement',
        icon: 'assets/icons/marketing-cloud.svg',
        icon3d: 'assets/icons/3d-marketing-cloud.png',
        description: 'We design the marketing experience end to end — from campaign managers orchestrating multi-channel journeys, to analysts measuring performance, to loyalty specialists crafting personalized engagement programs.',
        personas: ['Marketer', 'Campaign Manager', 'Analyst', 'Loyalty Manager'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'commerce': {
        label: 'Commerce Cloud',
        color: '#45C65A',
        tagline: 'Storefronts & order management',
        icon: 'assets/icons/commerce.svg',
        icon3d: 'assets/icons/3d-commerce.png',
        description: 'We design unified shopping experiences across digital storefronts, point-of-sale, and order management — from shoppers discovering products with AI-guided recommendations, to merchandisers curating catalogs, to store associates serving customers in person.',
        personas: ['Shopper', 'Merchandiser', 'eCommerce Manager', 'Store Associate'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'field-service':  {
        label: 'Field Service',
        color: '#E6507A',
        tagline: 'Scheduling, dispatch & mobile workforce',
        icon: 'assets/icons/field-service.svg',
        icon3d: 'assets/icons/3d-field-service.png',
        description: 'We design the end-to-end field service experience — from dispatchers scheduling jobs and optimizing routes, to mobile workers completing appointments in the field, to customers tracking service in real time.',
        personas: ['Dispatcher', 'Field Technician', 'Service Manager', 'Customer'],
        principles: [
            { name: 'Field Ready', desc: 'Built for the messy realities of real-world work' },
            { name: 'Guided', desc: 'Purposeful interactions with thoughtful defaults' },
            { name: 'Connected', desc: 'Seamless information across the C360 platform' },
            { name: 'Crafted', desc: 'Meticulous attention to detail in every interaction' }
        ],
        team: [
            { name: 'Adrian Rapp', country: 'US' },
            { name: 'Nati Asher', country: 'IL' },
            { name: 'Michal Angel', country: 'IL' },
            { name: 'Adi Berda', country: 'IL' },
            { name: 'Sapir Kron', country: 'IL' },
            { name: 'Itai Rosenbaum', country: 'IL' },
            { name: 'Sheila Christian', country: 'US' },
            { name: 'Ameya Nabar', country: 'IN' },
            { name: 'Stephen Coyner', country: 'US' },
            { name: 'Miranda Morgan', country: 'US' },
            { name: 'Kristen Muramoto', country: 'GB' },
            { name: 'John Vollmer', country: 'US' }
        ],
        links: [
            { label: 'Team Canvas', url: 'https://salesforce.enterprise.slack.com/docs/T024FM0NC/F08QSK5N5PT' },
            { label: 'Design Principles', url: 'https://docs.google.com/presentation/d/1sIohCbD1kBqmfQfqhgon4tnCuIAv_5_9s5GuRWBWIyE/edit?slide=id.g3776e9d8a00_0_886#slide=id.g3776e9d8a00_0_886' },
            { label: 'Adoption Metrics', url: 'https://prod-uswest-c.online.tableau.com/#/site/salesforce/views/DnA-FieldServiceExecView_17290857370470/ExecView?:iid=1' },
            { label: 'Slack Channel', url: 'https://salesforce.enterprise.slack.com/archives/G022HDD0Z7G' }
        ]
    },
    'industries': {
        label: 'Industries',
        color: '#8B5CF6',
        tagline: 'Vertical solutions & industry clouds',
        icon: 'assets/icons/industries.svg',
        icon3d: 'assets/icons/3d-industries.png',
        description: 'We design industry-specific experiences that go beyond generic CRM — tailoring workflows for financial services, healthcare, manufacturing, communications, energy, and more so domain experts can work the way their industry demands.',
        personas: ['Financial Advisor', 'Care Coordinator', 'Plant Manager', 'Underwriter'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'slack': {
        label: 'Slack',
        color: '#4A154B',
        tagline: 'Messaging, workflows & integrations',
        icon: 'assets/icons/slack.svg',
        icon3d: 'assets/icons/3d-slack.png',
        description: 'We design the conversational layer of work — from team members collaborating in channels and acting on CRM data without switching tools, to admins building custom workflows, to AI agents that automate routine tasks in context.',
        personas: ['Team Member', 'Admin', 'Developer', 'IT Leader'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'tableau': {
        label: 'Tableau',
        color: '#E8762D',
        tagline: 'Data visualization & analytics',
        icon: 'assets/icons/tableau.svg',
        icon3d: 'assets/icons/3d-tableau.png',
        description: 'We design the analytics experience that turns raw data into visual narratives — from analysts building interactive dashboards, to business users exploring insights with natural language, to governance teams ensuring trusted, secure access.',
        personas: ['Data Analyst', 'Business User', 'Data Scientist', 'IT Admin'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'platform': {
        label: 'Platform',
        color: '#032D60',
        tagline: 'Core platform & developer tools',
        icon: 'assets/icons/platform.svg',
        icon3d: 'assets/icons/3d-platform.png',
        description: 'We design the foundation every Salesforce experience is built on — from admins configuring apps and automations, to developers building with APIs and DevOps tools, to IT leaders governing security and architecture at scale.',
        personas: ['Admin', 'Developer', 'IT Leader', 'Business User'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    },
    'data': {
        label: 'Data Cloud',
        color: '#6366f1',
        tagline: 'Unified data & analytics',
        icon: 'assets/icons/data-cloud.svg',
        icon3d: 'assets/icons/3d-data-cloud.png',
        description: 'We design the data unification experience — from data professionals connecting sources and resolving identities, to marketers activating real-time segments, to operations teams triggering automated workflows grounded in trusted, harmonized customer data.',
        personas: ['Data Analyst', 'Marketer', 'Admin', 'Data Engineer'],
        links: [
            { label: 'Jobs to Be Done', url: '#' },
            { label: 'Product Adoption', url: '#' },
            { label: 'Vision Experiments', url: '#' },
            { label: 'Slack Channel', url: '#' }
        ]
    }
};

// Merge team data from teams-data.js (generated by refresh-teams.js)
if (typeof TEAMS_DATA !== 'undefined') {
    for (const [key, members] of Object.entries(TEAMS_DATA)) {
        if (CLOUDS[key]) {
            CLOUDS[key].team = members.map(m => ({
                name: m.name,
                email: m.email,
                slackId: m.slackId,
                country: m.country,
                city: m.city,
                timezone: m.timezone,
                title: m.title,
                role: m.role,
                photo: m.photo,
            }));
        }
    }
}

// ========== Helpers ==========
function slugify(title) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function getDesignClouds(d) {
    return d.clouds || (d.cloud ? [d.cloud] : []);
}

// ========== Seed Data ==========
const SEED_DATA = [
    {
        id: 1, title: 'New Dispatch Experience', author: 'Adi Berda, Sapir Kron, Michal Angel',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Dispatcher'],
        jtbd: ['Schedule & Dispatch Work', 'Optimize Resources'],
        tags: ['Scheduling', 'Web', 'Maps', 'Gantt', 'AI'],
        description: 'Modern, high-performance, and accessible dispatch interface enabling AI-driven capabilities. Includes map with multiple routes, Gantt & List, optimization actions, and setup & onboarding.',
        image: 'assets/designs/new-dispatch-experience.png',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XXL', status: 'GA', confidence: 'Refined',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/KqBV7zX8nCfvn1tEL89FJo/Dispatch-Console-262?node-id=24704-282279&t=xFS9bHdkdoiNO9jm-1' },
            { type: 'deck', url: 'https://docs.google.com/presentation/d/18aJ-9_M1_bAewbtLehOjbAIiUcIsRNCIFU80PMBWD54/edit?usp=sharing' },
            { type: 'prototype', url: 'https://www.figma.com/proto/KqBV7zX8nCfvn1tEL89FJo/Dispatch-Console-262' },
            { type: 'slack', url: 'https://salesforce-internal.slack.com/archives/C0123456789' }
        ],
        team: { pm: 'Yulia Libster', eng: 'Gila Anidjar, Nir Sharon', cx: 'Lani Zabari' },
        callouts: 'Color contrast & patterns: Are routes distinguishable for colorblind users? Performance: Testing map interactions (pan, zoom, hover) for fluidity. Route selection from the map will initially be available only through the Gantt.',
        validation: 'Pilot phase monitoring with real-world performance and stability. Weekly deep-dive meetings with key partner clients for qualitative feedback.',
        trust: ''
    },
    {
        id: 2, title: 'Unified Operations Console', author: 'Ameya Nabar',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Dispatcher', 'Service Manager'],
        jtbd: ['Schedule & Dispatch Work', 'Monitor Operations'],
        tags: ['Scheduling', 'Web', 'Gantt'],
        description: 'Purpose-built unified scheduling offering for onsite and infield appointment scheduling. Gantt visualization with aligned popovers, scheduling flows, and multi-resource events.',
        image: 'assets/designs/unified-operations-console.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XXL', status: 'In Progress', confidence: 'First Draft',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/OarLxBgdazVT2fVHBvAenk/262-Unified-Scheduling?node-id=1-56227&t=KhUTUT3UK0wIwYzq-1' }
        ],
        team: { pm: 'Sandeep Kotresh, Limor Rohald, Nishant Sharma, Neerja Rewal', eng: 'Ravi Shankar, Nir Sharon, Karthick Srinivasan', cx: 'Ashish Thomas' },
        callouts: 'Need to validate the new UX approach with a larger audience for approval on the different scenarios shown.',
        validation: 'PRD features: Validate w.r.t the Manager UI features mentioned in the PRD.',
        trust: ''
    },
    {
        id: 3, title: 'Unified Scheduling for In-Field', author: 'Ameya Nabar',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Admin', 'Field Technician'],
        jtbd: ['Configure & Set Up', 'Schedule & Dispatch Work'],
        tags: ['Scheduling', 'Setup'],
        description: 'Single unified setup and scheduling experiences for object-agnostic infield and onsite scheduling. Resolves conflicts at object, events, business logic, and UI layers.',
        image: 'assets/designs/unified-scheduling-infield.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XXL', status: 'In Progress', confidence: 'First Draft',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/OarLxBgdazVT2fVHBvAenk/262-Unified-Scheduling?node-id=131-120614&t=KhUTUT3UK0wIwYzq-1' }
        ],
        team: { pm: 'Sandeep Kotresh, Limor Rohald, Nishant Sharma, Neerja Rewal', eng: 'Ravi Shankar, Nir Sharon, Karthick Srinivasan', cx: 'Ashish Thomas' },
        callouts: 'New design allows multiple parameters like work types, filters, scheduling types to be added to operating hours. Engineering review pending. Shifts feature being redesigned with similar approach.',
        validation: 'SLDS Team: Office hours to validate UX approach (pattern) for an agreed solution.',
        trust: ''
    },
    {
        id: 4, title: 'Salesforce GO', author: 'Ameya Nabar',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Admin'],
        jtbd: ['Configure & Set Up', 'Get Started & Onboard'],
        tags: ['Setup', 'Onboarding'],
        description: 'Streamline admin experience and accelerate setup using solution bundles. Guided experience for in-field and on-site setup needs with pre-configured solution bundles.',
        image: 'assets/designs/salesforce-go.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XXL', status: 'In Progress', confidence: 'First Draft',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/OarLxBgdazVT2fVHBvAenk/262-Unified-Scheduling?node-id=131-138403&t=KhUTUT3UK0wIwYzq-1' }
        ],
        team: { pm: 'Nishant Sharma', eng: 'Ravi Shankar, Nir Sharon, Karthick Srinivasan', cx: 'Ashish Thomas' },
        callouts: 'Engineering UI review ongoing.',
        validation: 'GO Team: Validation with the GO team (UX & PM) for patterns.',
        trust: ''
    },
    {
        id: 5, title: 'Support for Generic Visits', author: 'Ameya Nabar',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Dispatcher', 'Field Technician'],
        jtbd: ['Schedule & Dispatch Work', 'Complete Work in the Field'],
        tags: ['Scheduling', 'Visits'],
        description: 'Visit-specific scheduling flows mapping Visit objects to Work Orders and Service Appointments. Enables HHS use cases for case workers scheduling and managing visits.',
        image: 'assets/designs/generic-visits.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XXL', status: 'In Progress', confidence: 'First Draft',
        links: [],
        team: { pm: 'Neerja Rewal', eng: 'Ravi Shankar, Nir Sharon, Karthick Srinivasan', cx: 'Ashish Thomas' },
        callouts: 'UX review ongoing.',
        validation: 'Design reviews: PM, UX, Eng validation and reviews ongoing.',
        trust: ''
    },
    {
        id: 6, title: 'S&O Agentforce', author: 'Itai Rosenbaum',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Dispatcher', 'Customer'],
        jtbd: ['Get AI Assistance', 'Schedule & Dispatch Work'],
        tags: ['AI/Agents', 'Voice', 'WhatsApp'],
        description: 'Dispatcher Employee Agent and Scheduling Agent. Supports guest users, scheduling through employee agent, voice integration, and agent setup through Salesforce Go.',
        image: 'assets/designs/sno-agentforce.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XL', status: 'In Progress', confidence: 'First Draft',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/gB2TQD2DXs1nJ83R7HfeAG/Agentforce-Scheduling-Agent--262--?node-id=106-3773&t=kvqCIVbiy2EbbKsN-1' }
        ],
        team: { pm: 'Niv Garber, Sigal Shapira', eng: 'Tohar Rabinovich', cx: 'Betty Jacobs' },
        callouts: 'Multiple upcoming AI Platform initiatives will significantly affect future agentic processes (Agent Scripts, Next-Gen Authoring). Not possible to create a new agent outside of Agent Builder.',
        validation: 'Ongoing design validation and alignment calls with customers and partners.',
        trust: 'Agent unpredictability — LLM responses can be very unpredictable, leading to difficulty mapping conversation flow. Agent setup complexity — technical limitations prevent a single agent from handling multiple aspects.'
    },
    {
        id: 7, title: 'Native GIS', author: 'Kristen Muramoto',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Field Technician'],
        jtbd: ['Complete Work in the Field', 'Capture & Record Data'],
        tags: ['Mobile', 'Maps', 'Offline'],
        description: 'Precision geospatial drawing capabilities for mobile workers. Create new records and perform actions through geometry drawing tools with automatic map updates.',
        image: 'assets/designs/native-gis.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XL', status: 'In Progress', confidence: 'Fully Defined',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/ULYtlrFPlcMJ9lmwSrM8xF/-262--SFS-Native-GIS---Maps?node-id=1-1284&t=GeVbMhFUuw4qMYU1-11' },
            { type: 'prototype', url: 'https://www.figma.com/proto/ULYtlrFPlcMJ9lmwSrM8xF/262-SFS-Native-GIS-Maps?node-id=1-1091&p=f&viewport=480%2C-2072%2C0.29&t=GeVbMhFUuw4qMYU1-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=2271%3A210807&show-proto-sidebar=1' }
        ],
        team: { pm: 'Sharon Adler', eng: 'Leah Vogel', cx: '' },
        callouts: 'Only one offline map supported at a time. Maps are not included in Data Sync / Priming. Customers must use the Salesforce Connector to use geospatial drawing tools.',
        validation: 'Working with design partners and their Salesforce architect counterparts to validate use cases. Closely following design partners while they test 260 and 262 releases.',
        trust: 'Exclusion from data sync creates inconsistent priming/error experience. No global map tab harms usability. No support for automatically primed maps.'
    },
    {
        id: 8, title: 'Conversational Pre-Work Brief', author: 'Stephen Coyner',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Field Technician'],
        jtbd: ['Get AI Assistance', 'Complete Work in the Field'],
        tags: ['Mobile', 'AI/Agents'],
        description: 'Integrates Pre-Work Brief with Agentforce for follow-up questions. Adds "Ask a Follow Up" button and moves brief into push-in screen from modal.',
        image: 'assets/designs/conversational-prework-brief.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'M', status: 'GA', confidence: 'Refined',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/fJe8L5Ssnv3p87WFS8Q5es/Agentforce-Actions-for-SFS-Mobile--Pre-Post-Work-?node-id=2804-33761&t=ET8Q99d1MXV68tvL-1' },
            { type: 'prototype', url: 'https://www.figma.com/proto/fJe8L5Ssnv3p87WFS8Q5es/Agentforce-Actions-for-SFS-Mobile-Pre-Post-Work?node-id=2547-7402&p=f&viewport=-9313%2C50%2C0.57&t=ET8Q99d1MXV68tvL-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=2978%3A67693&show-proto-sidebar=1' }
        ],
        team: { pm: 'Nitasha Walia', eng: 'Paul Chan', cx: '' },
        callouts: 'Not changing anything within the Agentforce SDK in 262, so there will be no signifier that the user entered Agentforce from the brief.',
        validation: 'Work closely with design partners to capture and implement feedback.',
        trust: 'Add a visual indicator within Agentforce to show that the user came from the pre-work brief. Add suggested follow-up questions to prompt engagement.'
    },
    {
        id: 9, title: 'AGX Mobile Beta', author: 'Stephen Coyner, Kristen Muramoto',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Field Technician'],
        jtbd: ['Complete Work in the Field', 'Capture & Record Data'],
        tags: ['Mobile', 'Inspections', 'iOS'],
        description: 'Bringing AGX to beta on iOS with design partner Valmet. Focused on a simple inspection use case with 7 cards needed, expandable to more customers.',
        image: 'assets/designs/agx-mobile-beta.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'M', status: 'Beta', confidence: 'Fully Defined',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/FqVq28BVuRp9cyPhn5IF2f/AGX-Mobile-Specs?node-id=1078-44171&t=P8gHgMFeHYyB2AGL-1' },
            { type: 'prototype', url: 'https://www.figma.com/proto/tyT4jX6CRpIC7LTI4wHvtl/AGX-Design-Partners?node-id=635-18630&p=f&viewport=43%2C310%2C0.11&t=DzID1tX1IcY7cHEc-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=2138%3A104048&show-proto-sidebar=1' },
            { type: 'deck', url: 'https://docs.google.com/presentation/d/1X-NLzg-qJQDTI7D38y13flFPvbv1lHE3iVzEsF1WJUk/edit#slide=id.g2f897670cdc_0_0' }
        ],
        team: { pm: 'Will', eng: 'Ajay, Eldar Khalyknazarov', cx: '' },
        callouts: '262 beta is iOS only & Valmet only.',
        validation: 'Work hand-in-hand with Valmet to ensure success and capture story. Line up customers for larger beta in 264.',
        trust: 'The LWC card currently doesn\'t track progress, so it always looks the same. Plans to address this in 262.'
    },
    {
        id: 10, title: 'AGX Setup Beta', author: 'Kristen Muramoto, Stephen Coyner',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Admin'],
        jtbd: ['Configure & Set Up'],
        tags: ['Setup', 'Flow Builder'],
        description: 'Delivers required Flow process types to enable AGX configuration. Includes setup research on AGX concepts and beta feature set.',
        image: 'assets/designs/agx-setup-beta.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'M', status: 'Beta', confidence: 'Gathering Info',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/RHAhbOnCV0dCWOlnFOVH0k/-AGX--Agentic-Experience-Config--258---Vision-?node-id=222-142710&t=xrGpyii1MZDFB4Zc-11' },
            { type: 'prototype', url: 'https://www.figma.com/proto/RHAhbOnCV0dCWOlnFOVH0k/AGX-Agentic-Experience-Config-258-Vision?node-id=69-47993&p=f&viewport=1022%2C5419%2C0.12&t=xrGpyii1MZDFB4Zc-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=2833%3A67060' },
            { type: 'deck', url: 'https://docs.google.com/presentation/d/1KTvD8wHOvOWs5NTbUjg49hEcwykoBO93ZKGtuZlqiRE/edit?usp=sharing' }
        ],
        team: { pm: 'Will', eng: 'Ajay, David', cx: '' },
        callouts: 'Delivering against Valmet\'s simple inspection use case. Cards will not have previews in Flow Builder. QR code mobile screen testing not available until 264+.',
        validation: 'Late-Feb full research study to evaluate AGX concepts and new flow builder processes.',
        trust: ''
    },
    {
        id: 11, title: 'Liquid Glass', author: 'Stephen Coyner',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Field Technician'],
        jtbd: ['Complete Work in the Field'],
        tags: ['Mobile', 'iOS'],
        description: 'iOS toolbar button migration to Liquid Glass. Engineering-focused release laying groundwork for future improvements with SwiftUI migration.',
        image: 'assets/designs/liquid-glass.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'XL', status: 'In Progress', confidence: 'Gathering Info',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/VF8zNwwUYiwVkyIxGCQi5B/Field-Service-Liquid-Glass?node-id=4-41&t=nSCq5raqjdHcktU0-1' }
        ],
        team: { pm: '', eng: 'Thomas', cx: '' },
        callouts: '262 is an engineering-focused release to lay the groundwork for future improvements. The tab bar glass buttons are a temporary stepping stone, not an ideal end state.',
        validation: 'N/A for 262 release. Looking for design partners for larger 264 changes.',
        trust: 'Apple system apps have moved away from colorful top navbars like our app currently has. Will explore options for introducing branding in other ways in 264.'
    },
    {
        id: 12, title: 'FSI: Mobile Insights', author: 'Miranda Morgan',
        cloud: 'field-service', category: 'release', subcategory: '262',
        personas: ['Admin', 'Service Manager'],
        jtbd: ['Monitor Operations', 'Analyze & Report'],
        tags: ['Mobile', 'Analytics', 'Dashboard'],
        description: 'Customer-facing mobile telemetry dashboard for Field Service admins. Real-time app performance, usage, and error insights for self-service troubleshooting.',
        image: 'assets/designs/fsi-mobile-insights.jpg',
        date: '2026-04-01T00:00:00.000Z',
        size: 'M', status: 'Beta', confidence: 'Fully Defined',
        links: [
            { type: 'figma', url: 'https://www.figma.com/design/4plEAamX6WINmfxjLC4iNt/-260--Field-Service-Intelligence--S-O--Mobile--CSI-Action--Agent-?node-id=2080-142122&t=vRAO2eAgqREEVQLL-1' },
            { type: 'prototype', url: 'https://www.figma.com/proto/4plEAamX6WINmfxjLC4iNt/-260--Field-Service-Intelligence--S-O--Mobile--CSI-Action--Agent-?node-id=3877-27199&p=f&t=plzjkoOXNzJnxZac-1&scaling=min-zoom&content-scaling=fixed&page-id=2080%3A142122&starting-point-node-id=3877%3A27199' },
            { type: 'deck', url: 'https://docs.google.com/presentation/d/1hzHCiQUOM2clw-xxQ60EGOeKT2x-ThnZRxZV7aQqn2I/edit?slide=id.g36225524a4e_0_71#slide=id.g36225524a4e_0_71' }
        ],
        team: { pm: 'Tushar Sharma', eng: 'Vinay Bayya, Nafeez Salma Chittoor Khader', cx: 'Courtney Evans' },
        callouts: 'Beta in 262. Partnering with Monitoring Cloud.',
        validation: 'Key customers identified for potential design partners. Partner with R&I lead Wendi Chiong for EMEA PAC candidates. Internal feedback from SE team.',
        trust: ''
    },
    {
        id: 13, title: 'Unified Appointment Booking', author: 'Ameya Nabar, Jordan Lee',
        cloud: 'field-service', clouds: ['field-service', 'service'],
        category: 'release', subcategory: '262',
        personas: ['Dispatcher', 'Service Agent'],
        jtbd: ['Schedule & Dispatch Work', 'Manage Cases'],
        tags: ['Scheduling', 'Web', 'Cross-Cloud'],
        description: 'Joint appointment booking flow that bridges Field Service scheduling with Service Cloud case management. Agents can book field appointments directly from case context.',
        image: 'assets/designs/unified-operations-console.jpg',
        date: '2026-04-15T00:00:00.000Z',
        size: 'XL', status: 'In Progress', confidence: 'First Draft',
        links: [],
        team: { pm: 'Sandeep Kotresh', eng: 'Ravi Shankar', cx: '' },
        callouts: 'Cross-cloud data model alignment in progress.',
        validation: 'Joint design review with Service Cloud UX team.',
        trust: ''
    },
    {
        id: 14, title: 'Customer 360 Insights Dashboard', author: 'Jun Park, Maya Chen',
        cloud: 'sales', clouds: ['sales', 'service', 'data', 'tableau'],
        category: 'vision',
        personas: ['Sales Rep', 'Service Agent', 'Data Analyst'],
        jtbd: ['Analyze & Report', 'Monitor Operations'],
        tags: ['Analytics', 'Dashboard', 'AI/Agents', 'Cross-Cloud'],
        description: 'Unified customer insights dashboard pulling data from Sales, Service, Data Cloud, and Tableau into a single contextual view for frontline teams.',
        image: 'assets/designs/fsi-mobile-insights.jpg',
        date: '2026-05-01T00:00:00.000Z',
        size: 'XXL', status: 'In Progress', confidence: 'Gathering Info',
        links: [],
        team: { pm: 'Alex Rivera', eng: 'Sam Patel', cx: '' },
        callouts: 'Vision concept — exploring feasibility across four cloud boundaries.',
        validation: 'Early stakeholder alignment across cloud UX leads.',
        trust: ''
    }
];

const CONFIDENCE_LEVELS = ['Gathering Info', 'First Draft', 'Fully Defined', 'Refined', 'Final'];

// ========== Tag Keywords ==========
const TAG_KEYWORDS = [
    { terms: ['mobile worker', 'mobile app', 'field service mobile', 'sfs mobile'], tag: 'Mobile' },
    { terms: ['ios', 'iphone', 'ipad', 'swiftui', 'liquid glass'], tag: 'iOS' },
    { terms: ['gantt', 'dispatch'], tag: 'Dispatch' },
    { terms: ['schedul', 'appointment', 'booking'], tag: 'Scheduling' },
    { terms: ['agentforce', 'agent ', 'agentic', 'llm', 'ai-driven', 'ai driven'], tag: 'AI/Agents' },
    { terms: ['whatsapp'], tag: 'WhatsApp' },
    { terms: ['setup', 'config', 'onboard', 'solution bundle'], tag: 'Setup' },
    { terms: ['\\bmap\\b', 'gis', 'geospatial', 'geocod'], tag: 'Maps' },
    { terms: ['inspect', 'checklist'], tag: 'Inspections' },
    { terms: ['dashboard', 'telemetry', 'insights', 'analytics', 'metrics'], tag: 'Analytics' },
    { terms: ['flow builder', 'flow process'], tag: 'Flow Builder' },
    { terms: ['offline', 'data sync'], tag: 'Offline' },
    { terms: ['voice', 'speech'], tag: 'Voice' },
    { terms: ['visit', 'hhs', 'case worker'], tag: 'Visits' },
    { terms: ['console', 'desktop'], tag: 'Web' },
    { terms: ['prototype', 'proto'], tag: 'Prototyping' }
];

function suggestTags(title, description) {
    const text = (title + ' ' + description).toLowerCase();
    const suggestions = [];
    for (const entry of TAG_KEYWORDS) {
        for (const term of entry.terms) {
            if (term.startsWith('\\b')) {
                const regex = new RegExp(term, 'i');
                if (regex.test(text)) { suggestions.push(entry.tag); break; }
            } else if (text.includes(term.toLowerCase())) {
                suggestions.push(entry.tag);
                break;
            }
        }
    }
    return suggestions;
}

function updateTagSuggestions() {
    const container = document.getElementById('tagSuggestions');
    if (!container) return;
    const title = document.getElementById('designTitle').value;
    const desc = document.getElementById('designDescription').value;
    const currentTags = document.getElementById('designTags').value
        .split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    const suggestions = suggestTags(title, desc)
        .filter(tag => !currentTags.includes(tag.toLowerCase()));

    container.replaceChildren();
    if (suggestions.length === 0) return;

    container.appendChild(document.createTextNode('Suggested: '));
    suggestions.forEach(tag => {
        const pill = createElement('button', {
            className: 'tag-suggestion',
            textContent: tag
        });
        pill.type = 'button';
        pill.addEventListener('click', () => {
            const input = document.getElementById('designTags');
            const current = input.value.trim();
            input.value = current ? current + ', ' + tag : tag;
            updateTagSuggestions();
        });
        container.appendChild(pill);
    });
}

// ========== State ==========
const STORAGE_KEY = 'fs-ux-gallery';
const MIGRATION_KEY = 'fs-ux-migrated';

function loadDesigns() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
}
function saveDesigns(list) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
        alert('Unable to save — storage is full. Try removing large images or videos from your designs.');
        throw e;
    }
}

function migrateData() {
    if (localStorage.getItem(MIGRATION_KEY) === '1') return;
    try {
        const existing = loadDesigns();
        const deletedIds = (function() {
            try { return JSON.parse(localStorage.getItem('fs-ux-deleted')) || []; }
            catch { return []; }
        })();
        const activeSeed = SEED_DATA.filter(d => !deletedIds.includes(d.id));
        const existingIds = new Set(existing.map(d => d.id));
        const newSeed = activeSeed.filter(d => !existingIds.has(d.id));
        const allDesigns = [...existing, ...newSeed];
        saveDesigns(allDesigns);
        localStorage.setItem(MIGRATION_KEY, '1');
        localStorage.removeItem('fs-ux-deleted');
    } catch (e) {
        // Migration failed — will retry on next load
    }
}

function getDesigns() {
    var seedMap = {};
    SEED_DATA.forEach(function(s) { seedMap[s.id] = s; });
    return loadDesigns().map(function(d) {
        if (seedMap[d.id] && !d._userEdited) {
            var s = seedMap[d.id];
            for (var k in s) { if (s.hasOwnProperty(k) && k !== 'id') d[k] = s[k]; }
        }
        if (!d.groupId) d.groupId = slugify(d.title);
        if (!d.versionLabel) d.versionLabel = d.subcategory ? 'Release ' + d.subcategory : '';
        return d;
    });
}

function getVersions(groupId) {
    return getDesigns().filter(function(d) { return d.groupId === groupId; })
        .sort(function(a, b) { return new Date(a.date || 0) - new Date(b.date || 0); });
}

const RELEASES = ['264', '262', '260', '258', '256', '254', '252', '250'];
const COUNTRY_FLAGS = { US: '\u{1F1FA}\u{1F1F8}', IL: '\u{1F1EE}\u{1F1F1}', IN: '\u{1F1EE}\u{1F1F3}', GB: '\u{1F1EC}\u{1F1E7}', AU: '\u{1F1E6}\u{1F1FA}', DE: '\u{1F1E9}\u{1F1EA}', FR: '\u{1F1EB}\u{1F1F7}', CA: '\u{1F1E8}\u{1F1E6}', JP: '\u{1F1EF}\u{1F1F5}', BR: '\u{1F1E7}\u{1F1F7}', NL: '\u{1F1F3}\u{1F1F1}', AR: '\u{1F1E6}\u{1F1F7}', IE: '\u{1F1EE}\u{1F1EA}', SG: '\u{1F1F8}\u{1F1EC}', ES: '\u{1F1EA}\u{1F1F8}', SE: '\u{1F1F8}\u{1F1EA}', PL: '\u{1F1F5}\u{1F1F1}', MX: '\u{1F1F2}\u{1F1FD}', NZ: '\u{1F1F3}\u{1F1FF}', KR: '\u{1F1F0}\u{1F1F7}', CN: '\u{1F1E8}\u{1F1F3}' };

migrateData();
let designs = getDesigns();

// Read filters from URL params first, fall back to localStorage
function readFiltersFromURL() {
    const params = new URLSearchParams(window.location.search);
    return {
        filter: params.get('filter') || null,
        cloud: params.get('cloud') || null,
        subcategory: params.get('release') || null,
        personas: params.get('persona') ? params.get('persona').split(',') : null,
        jtbds: params.get('jtbd') ? params.get('jtbd').split(',') : null,
        tag: params.get('tag') || null,
        sort: params.get('sort') || null
    };
}
const urlFilters = readFiltersFromURL();

let activeFilter = urlFilters.filter || localStorage.getItem('gallery-filter') || 'all';
let activeCloud = urlFilters.cloud || localStorage.getItem('gallery-cloud') || 'all';
let activeSubcategory = urlFilters.subcategory || localStorage.getItem('gallery-subcategory') || null;
if (activeSubcategory === '') activeSubcategory = null;

// Multi-select: personas and jtbds are now arrays
let activePersonas = urlFilters.personas || (function() {
    var stored = localStorage.getItem('gallery-personas');
    if (stored) try { return JSON.parse(stored); } catch(e) {}
    var single = localStorage.getItem('gallery-persona');
    return single ? [single] : [];
})();
let activeJtbds = urlFilters.jtbds || (function() {
    var stored = localStorage.getItem('gallery-jtbds');
    if (stored) try { return JSON.parse(stored); } catch(e) {}
    var single = localStorage.getItem('gallery-jtbd');
    return single ? [single] : [];
})();

let activeTag = urlFilters.tag || localStorage.getItem('gallery-tag') || null;
if (activeTag === '') activeTag = null;

let activeSort = urlFilters.sort || localStorage.getItem('gallery-sort') || 'newest';

// ========== DOM References ==========
const galleryView = document.getElementById('galleryView');
const detailView = document.getElementById('detailView');
const galleryGrid = document.getElementById('galleryGrid');
const emptyState = document.getElementById('emptyState');
const modalOverlay = document.getElementById('modalOverlay');
const uploadForm = document.getElementById('uploadForm');
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const imageThumbs = document.getElementById('imageThumbs');
const searchInput = document.getElementById('searchInput');
const topbarBreadcrumb = document.getElementById('topbarBreadcrumb');
const breadcrumbCloud = document.getElementById('breadcrumbCloud');

let pendingImages = [];
let editingDesignId = null;

function updateBreadcrumb() {
    if (activeCloud === 'all') {
        topbarBreadcrumb.hidden = true;
    } else {
        const info = CLOUDS[activeCloud];
        breadcrumbCloud.textContent = info ? info.label : '';
        breadcrumbCloud.dataset.cloud = activeCloud;
        topbarBreadcrumb.hidden = false;
    }
}

breadcrumbCloud.addEventListener('click', function() {
    const cloud = breadcrumbCloud.dataset.cloud;
    if (cloud) {
        navigateTo(null);
        setCloudFilter(cloud);
    }
});

function persistFilters() {
    localStorage.setItem('gallery-filter', activeFilter);
    localStorage.setItem('gallery-cloud', activeCloud);
    localStorage.setItem('gallery-subcategory', activeSubcategory || '');
    localStorage.setItem('gallery-personas', JSON.stringify(activePersonas));
    localStorage.setItem('gallery-jtbds', JSON.stringify(activeJtbds));
    localStorage.setItem('gallery-tag', activeTag || '');
    localStorage.setItem('gallery-sort', activeSort);
    syncFiltersToURL();
}

function syncFiltersToURL() {
    const params = new URLSearchParams();
    if (activeFilter !== 'all') params.set('filter', activeFilter);
    if (activeCloud !== 'all') params.set('cloud', activeCloud);
    if (activeSubcategory) params.set('release', activeSubcategory);
    if (activePersonas.length) params.set('persona', activePersonas.join(','));
    if (activeJtbds.length) params.set('jtbd', activeJtbds.join(','));
    if (activeTag) params.set('tag', activeTag);
    if (activeSort !== 'newest') params.set('sort', activeSort);
    var qs = params.toString();
    var newUrl = window.location.pathname + (qs ? '?' + qs : '');
    if (newUrl !== window.location.pathname + window.location.search) {
        history.replaceState(null, '', newUrl);
    }
}

// ========== Helpers ==========
function createElement(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (key === 'textContent') el.textContent = value;
        else if (key === 'innerHTML') el.innerHTML = value;
        else if (key === 'className') el.className = value;
        else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), value);
        else el.setAttribute(key, value);
    }
    for (const child of children) {
        if (typeof child === 'string') el.appendChild(document.createTextNode(child));
        else if (child) el.appendChild(child);
    }
    return el;
}

// ========== Link Types ==========
const LINK_TYPES = {
    v2mom:     { label: 'V2MOM',    icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 2h12v12H2z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 6h6M5 8.5h6M5 11h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' },
    prd:       { label: 'PRD',       icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M9 1H4a1 1 0 00-1 1v12a1 1 0 001 1h8a1 1 0 001-1V5L9 1z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 1v4h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    deck:      { label: 'Deck',      icon: '<svg width="14" height="14" viewBox="0 0 48 48" fill="none"><path d="M42 2H6a2 2 0 0 0-2 2v40a2 2 0 0 0 2 2h36a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" fill="#F4B400"/><path d="M42 2H6a2 2 0 0 0-2 2v3h40V4a2 2 0 0 0-2-2z" fill="#F09800"/><path d="M4 7h40v37a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" fill="#F4B400"/><path d="M8 7h32v33H8V7z" fill="#fff"/><path d="M24 16l8 12H16l8-12z" fill="#F4B400"/></svg>' },
    prototype: { label: 'Prototype', icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M6 2L2 8l4 6M10 2l4 6-4 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    video:     { label: 'Video',     icon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="1" y="3" width="10" height="10" rx="1" stroke="currentColor" stroke-width="1.5"/><path d="M11 6l4-2v8l-4-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    figma:     { label: 'Figma',     icon: '<svg width="14" height="14" viewBox="0 0 38 57" fill="none"><path fill="#F24E1E" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path fill="#FF7262" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path fill="#A259FF" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path fill="#1ABCFE" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path fill="#0ACF83" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>' },
    slack:     { label: 'Feedback',  icon: 'slack' }
};

function buildLinksFromForm() {
    const links = [];
    const fields = { prd: 'designPrd', figma: 'designFigma', prototype: 'designPrototype', deck: 'designDeck', video: 'designVideo', v2mom: 'designV2mom', slack: 'designSlack' };
    for (const [type, id] of Object.entries(fields)) {
        const url = document.getElementById(id).value.trim();
        if (url) links.push({ type, url });
    }
    return links;
}

// ========== Related Projects ==========
function findRelatedDesigns(design, allDesigns, maxResults) {
    maxResults = maxResults || 4;
    const myTags = new Set((design.tags || []).map(function(t) { return t.toLowerCase(); }));
    const myPersonas = new Set((design.personas || []).map(function(p) { return p.toLowerCase(); }));
    const myJtbd = new Set((design.jtbd || []).map(function(j) { return j.toLowerCase(); }));
    const myGroupId = design.groupId || slugify(design.title);

    var scored = [];
    for (var i = 0; i < allDesigns.length; i++) {
        var other = allDesigns[i];
        if (other.id === design.id) continue;
        var otherGroupId = other.groupId || slugify(other.title);
        if (otherGroupId === myGroupId) continue;

        var score = 0;
        var reasons = [];

        (other.jtbd || []).forEach(function(j) {
            if (myJtbd.has(j.toLowerCase())) { score += 3; reasons.push(j); }
        });
        (other.personas || []).forEach(function(p) {
            if (myPersonas.has(p.toLowerCase())) score += 2;
        });
        (other.tags || []).forEach(function(t) {
            if (myTags.has(t.toLowerCase())) score += 1;
        });

        if (!getDesignClouds(other).some(c => getDesignClouds(design).includes(c))) score += 1;

        if (score > 0) scored.push({ design: other, score: score, reasons: reasons });
    }

    scored.sort(function(a, b) { return b.score - a.score; });
    return scored.slice(0, maxResults);
}

// ========== Gallery Card (simple) ==========
function buildCard(design, versionCount) {
    var allClouds = getDesignClouds(design);
    if (activeCloud !== 'all' && allClouds.includes(activeCloud) && allClouds[0] !== activeCloud) {
        allClouds = [activeCloud].concat(allClouds.filter(function(c) { return c !== activeCloud; }));
    }
    const primaryCloud = CLOUDS[allClouds[0]];

    const cardImage = createElement('div', { className: 'card-image' });
    if (primaryCloud) {
        cardImage.style.backgroundColor = primaryCloud.color + '18';
        cardImage.style.setProperty('--cloud-color', primaryCloud.color);
    }
    if (allClouds.length <= 1) {
        if (primaryCloud && primaryCloud.icon) {
            cardImage.appendChild(createElement('img', { className: 'card-cloud-icon', src: primaryCloud.icon, alt: primaryCloud.label }));
        }
    } else {
        const iconStack = createElement('div', { className: 'card-cloud-icons' });
        const maxIcons = 3;
        allClouds.slice(0, maxIcons).forEach(cid => {
            const ci = CLOUDS[cid];
            if (ci && ci.icon) {
                iconStack.appendChild(createElement('img', { className: 'card-cloud-icon-stacked', src: ci.icon, alt: ci.label }));
            }
        });
        if (allClouds.length > maxIcons) {
            const overflow = createElement('span', { className: 'card-cloud-icon-overflow', textContent: '+' + (allClouds.length - maxIcons) });
            iconStack.appendChild(overflow);
        }
        cardImage.appendChild(iconStack);
    }
    const coverImg = (design.images && design.images.length) ? design.images[0] : design.image;
    cardImage.appendChild(createElement('img', { src: coverImg, alt: design.title, loading: 'lazy' }));
    if (versionCount && versionCount > 1) {
        cardImage.appendChild(createElement('span', { className: 'card-version-badge', textContent: versionCount + ' versions' }));
    }

    const cardTitle = createElement('div', { className: 'card-title', textContent: design.title });

    // Tag pills: clouds (max 3 + overflow) + release/category
    // If a cloud filter is active, put that cloud first so it gets the primary style
    const tags = createElement('div', { className: 'card-tags' });
    const maxPills = 3;
    var orderedClouds = allClouds;
    if (activeCloud !== 'all' && allClouds.includes(activeCloud) && allClouds[0] !== activeCloud) {
        orderedClouds = [activeCloud].concat(allClouds.filter(function(c) { return c !== activeCloud; }));
    }
    orderedClouds.slice(0, maxPills).forEach((cid, i) => {
        const ci = CLOUDS[cid];
        if (ci) {
            const isPrimary = i === 0;
            const pill = createElement('span', { className: 'card-tag' + (isPrimary ? ' card-tag-primary' : ' card-tag-secondary'), textContent: ci.label });
            pill.style.background = ci.color + (isPrimary ? '22' : '1A');
            pill.style.color = ci.color;
            tags.appendChild(pill);
        }
    });
    if (allClouds.length > maxPills) {
        tags.appendChild(createElement('span', { className: 'card-tag card-tag-overflow', textContent: '+' + (allClouds.length - maxPills) }));
    }
    if (design.subcategory) tags.appendChild(createElement('span', { className: 'card-tag', textContent: 'Release ' + design.subcategory }));
    else if (design.category === 'vision') tags.appendChild(createElement('span', { className: 'card-tag', textContent: 'Vision' }));

    const authors = design.author.split(',').map(function(n) { return n.trim(); });
    const avatarStack = createElement('div', { className: 'avatar-stack' });
    authors.forEach(function(name, i) {
        // Prefer a teams-data.js photo (keyed by full name), fall back to the
        // curated PROFILE_PHOTOS map, then fall back to initials.
        const photoUrl = rosterPhotoByName(name) || PROFILE_PHOTOS[name];
        const initials = name.split(' ').map(function(n) { return n[0]; }).join('').toUpperCase().slice(0, 2);
        const av = photoUrl
            ? createElement('img', { className: 'avatar avatar-photo', src: photoUrl, alt: name })
            : createElement('span', { className: 'avatar', textContent: initials });
        av.style.zIndex = authors.length - i;
        avatarStack.appendChild(av);
    });
    const authorText = authors.length === 1 ? authors[0] : authors.map(function(n) { return n.split(' ')[0]; }).join(', ');

    const cardMeta = createElement('div', { className: 'card-meta' });
    cardMeta.appendChild(tags);

    // Topic tags
    let cardTopics = null;
    if (design.tags && design.tags.length) {
        cardTopics = createElement('div', { className: 'card-topics' });
        const maxShow = 3;
        design.tags.slice(0, maxShow).forEach(tag => {
            const pill = createElement('button', { className: 'card-topic' + (activeTag === tag ? ' active' : ''), textContent: tag });
            pill.addEventListener('click', (e) => {
                e.stopPropagation();
                activeTag = activeTag === tag ? null : tag;
                updateActiveTagPill();
                render();
            });
            cardTopics.appendChild(pill);
        });
        if (design.tags.length > maxShow) {
            cardTopics.appendChild(createElement('span', { className: 'card-topic-more', textContent: '+' + (design.tags.length - maxShow) }));
        }
    }

    const cardFooter = createElement('div', { className: 'card-footer' });
    cardFooter.appendChild(createElement('div', { className: 'card-author' }, [avatarStack, document.createTextNode(authorText)]));

    const bodyChildren = [cardTitle, cardMeta];
    if (cardTopics) bodyChildren.push(cardTopics);
    bodyChildren.push(cardFooter);
    const cardBody = createElement('div', { className: 'card-body' }, bodyChildren);

    const card = createElement('div', { className: 'card' }, [cardImage, cardBody]);
    card.addEventListener('click', () => navigateTo(design.id));

    return card;
}

// ========== Detail Page ==========
function deleteDesign(designId) {
    const allDesigns = getDesigns();
    const design = allDesigns.find(d => d.id === designId);
    if (!design) return;

    const groupId = design.groupId || slugify(design.title);
    const versions = getVersions(groupId);
    let msg = 'Are you sure you want to delete this design? This cannot be undone.';
    if (versions.length > 1) {
        const others = versions.length - 1;
        msg = 'This will delete this version only. ' + others + ' other version' + (others > 1 ? 's' : '') + ' will remain.\n\nContinue?';
    }

    if (!confirm(msg)) return;
    const remaining = allDesigns.filter(d => d.id !== designId);
    saveDesigns(remaining);
    navigateTo(null);
    render();
}

function renderDetail(design) {
    detailView.replaceChildren();

    const confidenceIdx = CONFIDENCE_LEVELS.indexOf(design.confidence);
    const images = design.images || [design.image];
    const allClouds = getDesignClouds(design);
    const cloudInfo = CLOUDS[allClouds[0]];

    // ---- Centered header: breadcrumb + title ----
    const header = createElement('div', { className: 'detail-header' });
    const breadcrumb = createElement('div', { className: 'detail-breadcrumb' });
    if (allClouds.length) {
        allClouds.forEach(function(cid, idx) {
            const ci = CLOUDS[cid];
            if (!ci) return;
            if (idx > 0) breadcrumb.appendChild(document.createTextNode(' \u00B7 '));
            const cloudLink = createElement('a', { className: 'cloud-accent breadcrumb-link', textContent: ci.label.toUpperCase(), href: '#' });
            cloudLink.style.color = ci.color;
            cloudLink.addEventListener('click', function(e) {
                e.preventDefault();
                setCloudFilter(cid);
                navigateTo(null);
            });
            breadcrumb.appendChild(cloudLink);
        });
        if (design.category) {
            breadcrumb.appendChild(document.createTextNode(' \u00B7 '));
            const catLabel = design.subcategory
                ? design.category.toUpperCase() + ' ' + design.subcategory
                : design.category.toUpperCase();
            const catLink = createElement('a', { className: 'breadcrumb-link', textContent: catLabel, href: '#' });
            catLink.addEventListener('click', function(e) {
                e.preventDefault();
                setCategoryFilter(design.category);
                if (design.subcategory) {
                    activeSubcategory = design.subcategory;
                    updateReleaseLabel();
                    updateSubfilterBar();
                }
                navigateTo(null);
            });
            breadcrumb.appendChild(catLink);
        }
    } else if (design.category) {
        const catLabel = design.category.toUpperCase() + (design.subcategory ? ' ' + design.subcategory : '');
        const catLink = createElement('a', { className: 'breadcrumb-link', textContent: catLabel, href: '#' });
        catLink.addEventListener('click', function(e) {
            e.preventDefault();
            setCategoryFilter(design.category);
            if (design.subcategory) {
                activeSubcategory = design.subcategory;
                updateReleaseLabel();
                updateSubfilterBar();
            }
            navigateTo(null);
        });
        breadcrumb.appendChild(catLink);
    }
    header.appendChild(breadcrumb);

    // Title row with inline edit menu
    const titleRow = createElement('div', { className: 'detail-title-row' });
    titleRow.appendChild(createElement('h1', { className: 'detail-title', textContent: design.title }));

    const menuWrap = createElement('div', { className: 'detail-menu' });
    const menuBtn = createElement('button', { className: 'detail-menu-btn', ariaLabel: 'Edit options' });
    menuBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M11.5 1.5l3 3L5 14H2v-3L11.5 1.5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const menuDropdown = createElement('div', { className: 'detail-menu-dropdown' });
    const editOption = createElement('button', { className: 'detail-menu-option' });
    editOption.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M11.5 1.5l3 3L5 14H2v-3L11.5 1.5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg> Edit';
    editOption.addEventListener('click', () => { menuDropdown.classList.remove('open'); openModalForEdit(design.id); });
    const deleteOption = createElement('button', { className: 'detail-menu-option detail-menu-option-danger' });
    deleteOption.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8l1-10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg> Delete';
    deleteOption.addEventListener('click', () => { menuDropdown.classList.remove('open'); deleteDesign(design.id); });
    menuDropdown.appendChild(editOption);
    menuDropdown.appendChild(deleteOption);
    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        menuDropdown.classList.toggle('open');
    });
    menuWrap.appendChild(menuBtn);
    menuWrap.appendChild(menuDropdown);
    titleRow.appendChild(menuWrap);
    header.appendChild(titleRow);

    // Placeholder for pills — will be inserted here after pills are built
    const headerPillsSlot = createElement('div', { className: 'detail-header-pills-slot' });
    header.appendChild(headerPillsSlot);

    // Close menu on outside click
    const closeMenu = (e) => { if (!menuWrap.contains(e.target)) menuDropdown.classList.remove('open'); };
    document.addEventListener('click', closeMenu);
    // Cleanup when detail view is torn down (next navigation)
    const origNavigate = window._detailCleanup;
    if (origNavigate) document.removeEventListener('click', origNavigate);
    window._detailCleanup = closeMenu;

    // ---- Hero carousel with blurred background ----
    const videoExts = ['.mp4', '.webm', '.mov', '.ogg'];
    function isVideo(src) { return videoExts.some(function(ext) { return src.toLowerCase().endsWith(ext); }); }

    const heroBg = createElement('div', { className: 'detail-hero-bg' });
    if (!isVideo(images[0])) heroBg.style.backgroundImage = 'url(' + images[0] + ')';

    const track = createElement('div', { className: 'detail-carousel-track' });
    for (const src of images) {
        if (isVideo(src)) {
            const video = createElement('video', { className: 'detail-slide', src: src, controls: true, playsInline: true, loop: true, muted: true });
            track.appendChild(video);
        } else {
            track.appendChild(createElement('img', { className: 'detail-slide', src, alt: design.title }));
        }
    }
    const carousel = createElement('div', { className: 'detail-carousel' }, [track]);

    const prevBtn = createElement('button', { className: 'carousel-btn carousel-prev' + (images.length <= 1 ? ' hidden' : ''), textContent: '\u2039' });
    const nextBtn = createElement('button', { className: 'carousel-btn carousel-next' + (images.length <= 1 ? ' hidden' : ''), textContent: '\u203A' });
    carousel.appendChild(prevBtn);
    carousel.appendChild(nextBtn);

    const heroWrap = createElement('div', { className: 'detail-hero-wrap' }, [heroBg, carousel]);

    // Hero click → lightbox
    var heroClickOverlay = createElement('div', { className: 'hero-click-overlay' });
    heroClickOverlay.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 3h5M3 3v5M17 17h-5M17 17v-5M17 3h-5M17 3v5M3 17h5M3 17v-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    heroClickOverlay.addEventListener('click', function(e) {
        if (e.target.closest('.carousel-btn')) return;
        openHeroLightbox(design, cloudInfo);
    });
    heroWrap.appendChild(heroClickOverlay);

    // Dots (inside hero as overlay)
    const dots = createElement('div', { className: 'carousel-dots' + (images.length <= 1 ? ' single' : '') });
    for (let i = 0; i < images.length; i++) {
        const dot = createElement('button', { className: 'carousel-dot' + (i === 0 ? ' active' : '') });
        dot.addEventListener('click', () => goToSlide(i));
        dots.appendChild(dot);
    }

    // Carousel logic
    let currentSlide = 0;
    function goToSlide(idx) {
        // Pause any playing videos
        track.querySelectorAll('video').forEach(function(v) { v.pause(); });
        currentSlide = idx;
        track.style.transform = 'translateX(-' + (idx * 100) + '%)';
        if (!isVideo(images[idx])) {
            heroBg.style.backgroundImage = 'url(' + images[idx] + ')';
        } else {
            heroBg.style.backgroundImage = 'none';
        }
        dots.querySelectorAll('.carousel-dot').forEach(function(d, i) { d.classList.toggle('active', i === idx); });
    }
    prevBtn.addEventListener('click', function() { goToSlide((currentSlide - 1 + images.length) % images.length); });
    nextBtn.addEventListener('click', function() { goToSlide((currentSlide + 1) % images.length); });

    // Touch swipe support
    if (images.length > 1) {
        var touchStartX = 0;
        var touchStartY = 0;
        var isSwiping = false;
        carousel.addEventListener('touchstart', function(e) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            isSwiping = false;
        }, { passive: true });
        carousel.addEventListener('touchmove', function(e) {
            var dx = e.touches[0].clientX - touchStartX;
            var dy = e.touches[0].clientY - touchStartY;
            if (!isSwiping && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
                isSwiping = true;
            }
            if (isSwiping) e.preventDefault();
        }, { passive: false });
        carousel.addEventListener('touchend', function(e) {
            var dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 50) {
                if (dx < 0) goToSlide((currentSlide + 1) % images.length);
                else goToSlide((currentSlide - 1 + images.length) % images.length);
            }
        }, { passive: true });
    }

    heroWrap.appendChild(dots);

    // ---- Tappable topic pills (above hero, in header) ----
    const topicPills = createElement('div', { className: 'detail-pills' });
    if (design.personas && design.personas.length) {
        design.personas.forEach(function(persona) {
            const pill = createElement('span', { className: 'detail-pill detail-pill-tag', textContent: persona });
            pill.addEventListener('click', function() {
                activePersonas = [persona];
                buildPersonaDropdown();
                navigateTo(null);
                render();
            });
            topicPills.appendChild(pill);
        });
    }
    if (design.tags && design.tags.length) {
        design.tags.forEach(function(tag) {
            const tagPill = createElement('span', { className: 'detail-pill detail-pill-tag', textContent: tag });
            tagPill.addEventListener('click', function() {
                activeTag = tag;
                updateActiveTagPill();
                navigateTo(null);
                render();
            });
            topicPills.appendChild(tagPill);
        });
    }
    headerPillsSlot.appendChild(topicPills);

    // ---- Status pills (below hero, non-interactive) ----
    const statusPills = createElement('div', { className: 'detail-pills' });
    if (design.size) statusPills.appendChild(createElement('span', { className: 'detail-pill', textContent: design.size }));
    if (design.subcategory) statusPills.appendChild(createElement('span', { className: 'detail-pill', textContent: design.subcategory }));
    if (confidenceIdx !== -1) {
        var CONFIDENCE_DESCRIPTIONS = [
            'Exploring the problem space and gathering requirements from stakeholders.',
            'Initial design explorations are complete. Core flows are defined but not yet validated.',
            'Design is fully specified with flows, edge cases, and component details documented.',
            'Design is validated with stakeholders and implementation-ready. Final polish remains.',
            'Design is complete, approved, and handed off for production.'
        ];
        const confPill = createElement('span', { className: 'detail-pill detail-pill-confidence' });
        const confDots = createElement('span', { className: 'detail-confidence-dots' });
        for (let ci = 0; ci < CONFIDENCE_LEVELS.length; ci++) {
            const cDot = createElement('span', { className: 'detail-confidence-dot' + (ci <= confidenceIdx ? ' filled' : '') });
            if (ci <= confidenceIdx && cloudInfo) cDot.style.background = cloudInfo.color;
            confDots.appendChild(cDot);
        }
        confPill.appendChild(confDots);
        confPill.appendChild(document.createTextNode(CONFIDENCE_LEVELS[confidenceIdx]));

        // Tooltip
        const tooltip = createElement('div', { className: 'confidence-tooltip' });
        const tooltipTrack = createElement('div', { className: 'confidence-tooltip-track' });
        for (let ti = 0; ti < CONFIDENCE_LEVELS.length; ti++) {
            const step = createElement('div', { className: 'confidence-tooltip-step' + (ti <= confidenceIdx ? ' filled' : '') + (ti === confidenceIdx ? ' current' : '') });
            const seg = createElement('div', { className: 'confidence-tooltip-seg' + (ti <= confidenceIdx ? ' filled' : '') });
            if (ti <= confidenceIdx && cloudInfo) seg.style.background = cloudInfo.color;
            step.appendChild(seg);
            step.appendChild(createElement('div', { className: 'confidence-tooltip-label', textContent: CONFIDENCE_LEVELS[ti] }));
            tooltipTrack.appendChild(step);
        }
        tooltip.appendChild(tooltipTrack);
        tooltip.appendChild(createElement('hr', { className: 'confidence-tooltip-divider' }));
        const defEl = createElement('div', { className: 'confidence-tooltip-def' });
        defEl.appendChild(createElement('strong', { textContent: CONFIDENCE_LEVELS[confidenceIdx] }));
        defEl.appendChild(document.createTextNode(' — ' + CONFIDENCE_DESCRIPTIONS[confidenceIdx]));
        tooltip.appendChild(defEl);
        confPill.appendChild(tooltip);

        confPill.addEventListener('click', function(e) {
            e.stopPropagation();
            var isOpen = tooltip.style.opacity === '1';
            tooltip.style.opacity = isOpen ? '' : '1';
            tooltip.style.pointerEvents = isOpen ? '' : 'auto';
            tooltip.style.transform = isOpen ? '' : 'translateX(-50%) translateY(0)';
            if (!isOpen) {
                var dismiss = function(ev) {
                    if (!confPill.contains(ev.target)) {
                        tooltip.style.opacity = '';
                        tooltip.style.pointerEvents = '';
                        tooltip.style.transform = '';
                        document.removeEventListener('click', dismiss);
                    }
                };
                setTimeout(function() { document.addEventListener('click', dismiss); }, 0);
            }
        });

        statusPills.appendChild(confPill);
    }
    if (design.date) {
        const d = new Date(design.date);
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        statusPills.appendChild(createElement('span', { className: 'detail-pill detail-pill-date', textContent: 'Updated ' + dateStr }));
    }

    // Description
    const desc = createElement('p', { className: 'detail-desc', textContent: design.description || '' });

    // Description row: description left, prototype CTA + feedback right
    const designLinks = design.links || [];
    const protoMatch = designLinks.find(function(l) { return l.type === 'prototype'; });
    const slackMatch = designLinks.find(function(l) { return l.type === 'slack'; });
    var descRow;
    if (protoMatch || slackMatch) {
        descRow = createElement('div', { className: 'detail-desc-row' });
        descRow.appendChild(desc);
        const actionsCol = createElement('div', { className: 'detail-desc-actions' });
        if (protoMatch) {
            const protoInfo = LINK_TYPES.prototype;
            const protoBtn = createElement('a', {
                className: 'detail-link-cta',
                href: protoMatch.url,
                target: '_blank',
                rel: 'noopener noreferrer'
            });
            if (cloudInfo) protoBtn.style.setProperty('--cloud-color', cloudInfo.color);
            protoBtn.innerHTML = protoInfo.icon;
            protoBtn.appendChild(document.createTextNode(' ' + protoInfo.label));
            actionsCol.appendChild(protoBtn);
        }
        if (slackMatch) {
            const feedbackLink = createElement('a', {
                className: 'detail-feedback-link',
                href: slackMatch.url,
                target: '_blank',
                rel: 'noopener noreferrer'
            });
            feedbackLink.appendChild(buildSlackSvg());
            feedbackLink.appendChild(document.createTextNode(' Share feedback'));
            actionsCol.appendChild(feedbackLink);
        }
        descRow.appendChild(actionsCol);
    } else {
        descRow = desc;
    }

    // ---- Jobs to Be Done ----
    let jtbdSection = null;
    if (design.jtbd && design.jtbd.length) {
        jtbdSection = createElement('div', { className: 'detail-jtbd' });
        jtbdSection.appendChild(createElement('span', { className: 'detail-jtbd-label', textContent: 'Jobs to Be Done' }));
        const jtbdPills = createElement('div', { className: 'detail-jtbd-pills' });
        design.jtbd.forEach(function(job) {
            const pill = createElement('button', { className: 'detail-jtbd-pill', textContent: job });
            pill.addEventListener('click', function() {
                activeJtbds = [job];
                buildJtbdDropdown();
                navigateTo(null);
                render();
            });
            jtbdPills.appendChild(pill);
        });
        var cloudLabel = cloudInfo ? cloudInfo.label : 'all';
        var viewAll = createElement('button', { className: 'detail-jtbd-pill detail-jtbd-viewall', textContent: 'All ' + cloudLabel + ' JTBD →' });
        viewAll.addEventListener('click', function() {
            if (allClouds.length) setCloudFilter(allClouds[0]);
            navigateTo(null);
            render();
            setTimeout(function() {
                var btn = document.getElementById('filterPopoverTrigger');
                if (btn) btn.click();
            }, 100);
        });
        jtbdPills.appendChild(viewAll);
        jtbdSection.appendChild(jtbdPills);
    }

    // Secondary links (excluding prototype and slack)
    const linksRow = createElement('div', { className: 'detail-links' });
    for (const [type, info] of Object.entries(LINK_TYPES)) {
        if (type === 'prototype' || type === 'slack') continue;
        const match = designLinks.find(function(l) { return l.type === type; });
        if (match) {
            const a = createElement('a', {
                className: 'detail-link',
                href: match.url,
                target: '_blank',
                rel: 'noopener noreferrer'
            });
            a.innerHTML = info.icon;
            a.appendChild(document.createTextNode(' ' + info.label));
            linksRow.appendChild(a);
        } else {
            const span = createElement('span', { className: 'detail-link detail-link-empty' });
            span.innerHTML = info.icon;
            span.appendChild(document.createTextNode(' ' + info.label));
            linksRow.appendChild(span);
        }
    }

    // Divider
    const divider = createElement('hr', { className: 'detail-divider' });

    // ---- Design Confidence (full-width) ----
    let confidenceSection = null;
    if (confidenceIdx !== -1) {
        confidenceSection = createElement('div', { className: 'detail-section' });
        confidenceSection.appendChild(createElement('div', { className: 'detail-meta-label', textContent: 'Design Status' }));
        const confTrack = createElement('div', { className: 'confidence-track' });
        if (cloudInfo) confTrack.style.setProperty('--cloud-color', cloudInfo.color);
        for (let i = 0; i < CONFIDENCE_LEVELS.length; i++) {
            const seg = createElement('div', { className: 'confidence-seg' + (i <= confidenceIdx ? ' filled' : '') });
            const label = createElement('span', { className: 'confidence-seg-label', textContent: CONFIDENCE_LEVELS[i] });
            const wrapper = createElement('div', { className: 'confidence-step' + (i === confidenceIdx ? ' current' : '') }, [seg, label]);
            confTrack.appendChild(wrapper);
        }
        confidenceSection.appendChild(confTrack);
    }

    // ---- Two-column meta grid ----
    const meta = createElement('div', { className: 'detail-meta' });

    const questionsItem = createElement('div', { className: 'detail-meta-item' });
    questionsItem.appendChild(createElement('div', { className: 'detail-meta-label', textContent: 'Open Items' }));
    questionsItem.appendChild(createElement('div', { className: 'detail-meta-value', textContent: design.callouts || '\u2014' }));
    meta.appendChild(questionsItem);

    const validationItem = createElement('div', { className: 'detail-meta-item' });
    validationItem.appendChild(createElement('div', { className: 'detail-meta-label', textContent: 'Validation Status' }));
    validationItem.appendChild(createElement('div', { className: 'detail-meta-value', textContent: design.validation || '\u2014' }));
    meta.appendChild(validationItem);

    // UX Trust callout
    let trustEl = null;
    if (design.trust) {
        trustEl = createElement('div', { className: 'detail-trust' });
        trustEl.appendChild(createElement('div', { className: 'detail-meta-label', textContent: 'UX Trust' }));
        trustEl.appendChild(createElement('div', { className: 'detail-meta-value', textContent: design.trust }));
    }

    // ---- Contributors section ----
    let teamSection = null;
    if (design.team) {
        teamSection = createElement('div', { className: 'detail-team-grid' });
        const roles = [
            { label: 'Design', names: design.team.design || design.author },
            { label: 'PM', names: design.team.pm },
            { label: 'Engineering', names: design.team.eng },
            { label: 'CX', names: design.team.cx },
            { label: 'Research', names: design.team.research },
            { label: 'Content', names: design.team.content }
        ];
        for (const role of roles) {
            if (!role.names) continue;
            role.names.split(',').map(function(n) { return n.trim(); }).forEach(function(name) {
                if (name) teamSection.appendChild(buildTeamMember(name, role.label));
            });
        }
    }

    // ---- Version Timeline (segmented control with overflow) ----
    let versionTimeline = null;
    const groupId = design.groupId || slugify(design.title);
    const versions = getVersions(groupId);
    const VERSION_MAX_VISIBLE = 3;
    if (versions.length > 1) {
        var currentVersionIdx = versions.findIndex(function(v) { return v.id === design.id; });
        if (currentVersionIdx < 0) currentVersionIdx = versions.length - 1;

        var total = versions.length;
        var winStart, winEnd;
        if (total <= VERSION_MAX_VISIBLE) {
            winStart = 0; winEnd = total;
        } else {
            winStart = currentVersionIdx - (VERSION_MAX_VISIBLE - 1);
            if (winStart < 0) winStart = 0;
            winEnd = winStart + VERSION_MAX_VISIBLE;
            if (winEnd > total) { winEnd = total; winStart = winEnd - VERSION_MAX_VISIBLE; }
        }

        versionTimeline = createElement('div', { className: 'version-timeline' });
        const timelineItems = createElement('div', { className: 'version-timeline-items' });

        function makeVersionItem(v, idx, isCurrent) {
            var item = createElement('button', {
                className: 'version-timeline-item' + (isCurrent ? ' current' : ''),
            });
            var label = v.subcategory ? 'Release ' + v.subcategory : (v.versionLabel || 'Version ' + (idx + 1));
            item.appendChild(createElement('span', { className: 'version-item-label', textContent: label }));
            if (v.date) {
                var d = new Date(v.date);
                var dateStr = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                item.appendChild(createElement('span', { className: 'version-item-date', textContent: dateStr }));
            }
            if (!isCurrent) {
                item.addEventListener('click', function() { navigateTo(v.id); });
            }
            return item;
        }

        if (winStart > 0) {
            var olderWrap = createElement('div', { className: 'version-overflow-wrap' });
            var olderCap = createElement('button', { className: 'version-overflow-cap' });
            olderCap.appendChild(createElement('span', { className: 'version-overflow-chevron', textContent: '‹' }));
            olderCap.appendChild(document.createTextNode(' +' + winStart));
            var olderPop = createElement('div', { className: 'version-overflow-popover align-left' });
            for (var oi = 0; oi < winStart; oi++) {
                (function(idx) {
                    olderPop.appendChild(makeVersionItem(versions[idx], idx, false));
                })(oi);
            }
            olderCap.addEventListener('click', function(e) {
                e.stopPropagation();
                document.querySelectorAll('.version-overflow-popover.open').forEach(function(p) { p.classList.remove('open'); });
                olderPop.classList.toggle('open');
            });
            olderWrap.appendChild(olderCap);
            olderWrap.appendChild(olderPop);
            timelineItems.appendChild(olderWrap);
        }

        for (var vi = winStart; vi < winEnd; vi++) {
            timelineItems.appendChild(makeVersionItem(versions[vi], vi, vi === currentVersionIdx));
        }

        if (winEnd < total) {
            var newerWrap = createElement('div', { className: 'version-overflow-wrap' });
            var newerCap = createElement('button', { className: 'version-overflow-cap' });
            var newerCount = total - winEnd;
            newerCap.appendChild(document.createTextNode('+' + newerCount + ' '));
            newerCap.appendChild(createElement('span', { className: 'version-overflow-chevron', textContent: '›' }));
            var newerPop = createElement('div', { className: 'version-overflow-popover align-right' });
            for (var ni = winEnd; ni < total; ni++) {
                (function(idx) {
                    newerPop.appendChild(makeVersionItem(versions[idx], idx, false));
                })(ni);
            }
            newerCap.addEventListener('click', function(e) {
                e.stopPropagation();
                document.querySelectorAll('.version-overflow-popover.open').forEach(function(p) { p.classList.remove('open'); });
                newerPop.classList.toggle('open');
            });
            newerWrap.appendChild(newerCap);
            newerWrap.appendChild(newerPop);
            timelineItems.appendChild(newerWrap);
        }

        versionTimeline.appendChild(timelineItems);

        document.addEventListener('click', function(e) {
            if (!e.target.closest('.version-overflow-wrap')) {
                document.querySelectorAll('.version-overflow-popover.open').forEach(function(p) { p.classList.remove('open'); });
            }
        });
    }

    // ---- Related Projects ----
    let relatedSection = null;
    const related = findRelatedDesigns(design, getDesigns());
    if (related.length > 0) {
        relatedSection = createElement('div', { className: 'related-section' });
        relatedSection.appendChild(createElement('p', { className: 'related-subheading', textContent: 'Projects with shared goals' }));

        const grid = createElement('div', { className: 'related-grid' });
        related.forEach(function(r) {
            var d = r.design;
            var cloudInfo = CLOUDS[getDesignClouds(d)[0]];
            var card = createElement('div', { className: 'related-card' });

            var thumb = createElement('div', { className: 'related-thumb' });
            if (cloudInfo) thumb.style.backgroundColor = cloudInfo.color + '18';
            var coverImg = (d.images && d.images.length) ? d.images[0] : d.image;
            if (coverImg) thumb.appendChild(createElement('img', { src: coverImg, alt: d.title, loading: 'lazy' }));

            var body = createElement('div', { className: 'related-body' });
            body.appendChild(createElement('div', { className: 'related-title', textContent: d.title }));

            var meta = createElement('div', { className: 'related-meta' });
            if (cloudInfo) {
                var dot = createElement('span', { className: 'related-cloud-dot' });
                dot.style.background = cloudInfo.color;
                meta.appendChild(dot);
                meta.appendChild(document.createTextNode(cloudInfo.label));
            }
            if (d.author) {
                var names = d.author.split(',').map(function(n) { return n.trim().split(' ')[0]; }).join(', ');
                if (cloudInfo) meta.appendChild(document.createTextNode(' · '));
                meta.appendChild(document.createTextNode(names));
            }
            body.appendChild(meta);

            // Per-card match reason (JTBD)
            if (r.reasons && r.reasons.length > 0) {
                var reasonRow = createElement('div', { className: 'related-tags' });
                r.reasons.slice(0, 2).forEach(function(reason) {
                    reasonRow.appendChild(createElement('span', { className: 'related-tag related-tag-reason', textContent: reason }));
                });
                body.appendChild(reasonRow);
            } else {
                var sharedTags = (d.tags || []).filter(function(t) {
                    return (design.tags || []).some(function(mt) { return mt.toLowerCase() === t.toLowerCase(); });
                });
                if (sharedTags.length > 0) {
                    var tagRow = createElement('div', { className: 'related-tags' });
                    sharedTags.slice(0, 3).forEach(function(t) {
                        tagRow.appendChild(createElement('span', { className: 'related-tag', textContent: t }));
                    });
                    body.appendChild(tagRow);
                }
            }

            card.appendChild(thumb);
            card.appendChild(body);
            card.addEventListener('click', function() { navigateTo(d.id); });
            grid.appendChild(card);
        });
        relatedSection.appendChild(grid);
    }

    // Assemble
    const children = [header, versionTimeline, heroWrap, statusPills, descRow].filter(Boolean);
    if (jtbdSection) children.push(jtbdSection);
    children.push(linksRow);
    children.push(createElement('hr', { className: 'detail-divider' }));
    children.push(meta);
    if (trustEl) children.push(trustEl);
    if (teamSection) {
        children.push(createElement('hr', { className: 'detail-divider' }));
        children.push(teamSection);
    }
    if (relatedSection) {
        children.push(createElement('hr', { className: 'detail-divider' }));
        children.push(relatedSection);
    }
    const container = createElement('div', { className: 'detail-container' }, children);
    detailView.appendChild(container);
}

// ========== Detail Scroll Nav ==========
function applyScrollNav() {
    var container = detailView.querySelector('.detail-container');
    if (!container) return;

    // Clean up from previous detail view
    container.querySelectorAll('.detail-v10-section-heading').forEach(function(el) { el.remove(); });
    var parentEl = container.parentNode;
    if (parentEl) parentEl.querySelectorAll('.detail-v10-nav').forEach(function(el) { el.remove(); });
    if (window._v10ScrollCleanup) { window._v10ScrollCleanup(); window._v10ScrollCleanup = null; }

    container.classList.add('detail-v10');

    var sections = [
        { label: 'Overview', classes: ['detail-desc-row', 'detail-desc', 'detail-jtbd', 'detail-section', 'detail-links'] },
        { label: 'Details', classes: ['detail-meta', 'detail-trust'] },
        { label: 'Contributors', classes: ['detail-team-grid'] },
        { label: 'Related', classes: ['related-section'] }
    ];

    var heroWrap = container.querySelector('.detail-hero-wrap');

    var navBar = createElement('div', { className: 'detail-v10-nav' });
    var navHighlight = createElement('div', { className: 'detail-v10-nav-highlight' });
    navBar.appendChild(navHighlight);
    var navBtns = [];

    var topBtn = createElement('button', {
        className: 'detail-v10-nav-btn active',
        textContent: 'At a Glance'
    });
    topBtn.style.setProperty('--i', 0);
    navBar.appendChild(topBtn);
    navBar.appendChild(createElement('div', { className: 'detail-v10-nav-divider' }));

    var children = [];
    Array.from(container.children).forEach(function(child) {
        if (child === heroWrap || child.classList.contains('detail-header') ||
            child.classList.contains('detail-pills') || child.classList.contains('carousel-dots') ||
            child.classList.contains('version-timeline')) return;
        children.push(child);
    });

    var sectionEls = [];
    sections.forEach(function(sec, i) {
        var heading = createElement('div', {
            className: 'detail-v10-section-heading',
            textContent: sec.label,
            id: 'v10-section-' + i
        });
        sectionEls.push(heading);

        var btn = createElement('button', {
            className: 'detail-v10-nav-btn',
            textContent: sec.label
        });
        btn.style.setProperty('--i', i + 1);
        btn.addEventListener('click', function() {
            navClickScrollTo(btn, heading);
        });
        navBar.appendChild(btn);
        navBtns.push(btn);
    });

    container.parentNode.insertBefore(navBar, container.nextSibling);

    var assigned = new Set();
    sections.forEach(function(sec, i) {
        var sectionChildren = [];
        children.forEach(function(child) {
            if (assigned.has(child)) return;
            if (sec.classes.some(function(cls) { return child.classList.contains(cls); })) {
                sectionChildren.push(child); assigned.add(child);
            }
        });
        if (sectionChildren.length > 0) {
            container.appendChild(sectionEls[i]);
            sectionChildren.forEach(function(child) { container.appendChild(child); });
        }
    });
    children.forEach(function(child) {
        if (!assigned.has(child)) container.appendChild(child);
    });

    var detailHeader = container.querySelector('.detail-header');
    var headings = sectionEls.filter(function(h) { return h.parentNode === container; });
    var allBtns = [topBtn].concat(navBtns);

    function moveHighlight(btn) {
        var btnRect = btn.getBoundingClientRect();
        var navRect = navBar.getBoundingClientRect();
        if (navRect.width === 0) return;
        navHighlight.style.top = (btnRect.top - navRect.top) + 'px';
        navHighlight.style.height = btnRect.height + 'px';
    }

    var _activeNavBtn = topBtn;
    var _scrollLocked = false;

    function setActiveNav(btn) {
        if (_activeNavBtn === btn) return;
        allBtns.forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        _activeNavBtn = btn;
        moveHighlight(btn);
    }

    // Lock observer updates during programmatic scroll, unlock when scroll settles
    var _scrollLockTimer = null;
    function navClickScrollTo(btn, target) {
        _scrollLocked = true;
        setActiveNav(btn);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        clearTimeout(_scrollLockTimer);
        _scrollLockTimer = setTimeout(function() { _scrollLocked = false; }, 1000);
    }

    topBtn.addEventListener('click', function() { navClickScrollTo(topBtn, null); });

    // Re-sync highlight position on scroll
    var _highlightRaf = null;
    function syncHighlight() {
        if (_highlightRaf) return;
        _highlightRaf = requestAnimationFrame(function() {
            _highlightRaf = null;
            if (_activeNavBtn) moveHighlight(_activeNavBtn);
        });
    }
    window.addEventListener('scroll', syncHighlight);

    // Position highlight once nav is laid out
    setTimeout(function() { moveHighlight(topBtn); }, 50);

    var sectionObserver = new IntersectionObserver(function(entries) {
        if (_scrollLocked) return;
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                if (entry.target === detailHeader) {
                    setActiveNav(topBtn);
                } else {
                    var idx = headings.indexOf(entry.target);
                    if (idx !== -1) setActiveNav(navBtns[idx]);
                }
            }
        });
    }, { rootMargin: '-24px 0px -70% 0px', threshold: 0 });
    sectionObserver.observe(detailHeader);
    headings.forEach(function(h) { sectionObserver.observe(h); });

    // Scroll-reveal: tag content blocks, reveal on enter
    var revealTargets = container.querySelectorAll(
        '.detail-v10-section-heading, .detail-desc-row, .detail-jtbd, .detail-section, ' +
        '.detail-links, .detail-meta, .detail-trust, .detail-team-grid, .related-section'
    );
    revealTargets.forEach(function(el) { el.classList.add('scroll-reveal'); });

    // Immediately reveal elements already in the viewport
    revealTargets.forEach(function(el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            el.classList.add('revealed');
        }
    });

    var revealObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.01 });
    revealTargets.forEach(function(el) {
        if (!el.classList.contains('revealed')) revealObserver.observe(el);
    });

    window._v10ScrollCleanup = function() {
        sectionObserver.disconnect();
        revealObserver.disconnect();
        window.removeEventListener('scroll', syncHighlight);
        clearTimeout(_scrollLockTimer);
    };
}

function buildSlackSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 127 127');
    const paths = [
        { d: 'M27.2 80c0 7.3-5.9 13.2-13.2 13.2S.8 87.3.8 80s5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2s-13.2-5.9-13.2-13.2V80z', fill: '#E01E5A' },
        { d: 'M47 27c-7.3 0-13.2-5.9-13.2-13.2S39.7.6 47 .6s13.2 5.9 13.2 13.2V27H47zm0 6.7c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2H13.9C6.6 60.1.7 54.2.7 46.9s5.9-13.2 13.2-13.2H47z', fill: '#36C5F0' },
        { d: 'M99.9 46.9c0-7.3 5.9-13.2 13.2-13.2s13.2 5.9 13.2 13.2-5.9 13.2-13.2 13.2H99.9V46.9zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2S67 54.2 67 46.9V13.8C67 6.5 72.9.6 80.2.6s13.1 5.9 13.1 13.2v33.1z', fill: '#2EB67D' },
        { d: 'M80.1 99.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2S67 120.3 67 113V99.8h13.1zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2s5.9-13.2 13.2-13.2h33.1c7.3 0 13.2 5.9 13.2 13.2s-5.9 13.2-13.2 13.2H80.1z', fill: '#ECB22E' }
    ];
    for (const p of paths) {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', p.d);
        path.setAttribute('fill', p.fill);
        svg.appendChild(path);
    }
    return svg;
}

// ========== Hero Lightbox ==========
function openHeroLightbox(design, cloudInfo) {
    var images = design.images || (design.image ? [design.image] : []);
    if (!images.length) return;

    var overlay = createElement('div', { className: 'lightbox-overlay' });
    var currentIdx = 0;

    // Close button
    var closeBtn = createElement('button', { className: 'lightbox-close' });
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', function() { overlay.remove(); });
    overlay.appendChild(closeBtn);

    // Image container
    var imgWrap = createElement('div', { className: 'lightbox-img-wrap' });
    var img = createElement('img', { className: 'lightbox-img', src: images[0] });
    imgWrap.appendChild(img);
    overlay.appendChild(imgWrap);

    // Nav arrows
    if (images.length > 1) {
        var prevBtn = createElement('button', { className: 'lightbox-arrow lightbox-prev', textContent: '‹' });
        var nextBtn = createElement('button', { className: 'lightbox-arrow lightbox-next', textContent: '›' });
        prevBtn.addEventListener('click', function() { goTo(currentIdx - 1); });
        nextBtn.addEventListener('click', function() { goTo(currentIdx + 1); });
        overlay.appendChild(prevBtn);
        overlay.appendChild(nextBtn);

        // Dots
        var dots = createElement('div', { className: 'lightbox-dots' });
        for (var i = 0; i < images.length; i++) {
            (function(idx) {
                var dot = createElement('button', { className: 'lightbox-dot' + (idx === 0 ? ' active' : '') });
                dot.addEventListener('click', function() { goTo(idx); });
                dots.appendChild(dot);
            })(i);
        }
        overlay.appendChild(dots);
    }

    function goTo(idx) {
        if (idx < 0) idx = images.length - 1;
        if (idx >= images.length) idx = 0;
        currentIdx = idx;
        img.src = images[idx];
        if (dots) dots.querySelectorAll('.lightbox-dot').forEach(function(d, i) {
            d.classList.toggle('active', i === idx);
        });
    }

    // Touch swipe support for lightbox
    if (images.length > 1) {
        var lbTouchStartX = 0;
        overlay.addEventListener('touchstart', function(e) {
            lbTouchStartX = e.touches[0].clientX;
        }, { passive: true });
        overlay.addEventListener('touchend', function(e) {
            var dx = e.changedTouches[0].clientX - lbTouchStartX;
            if (Math.abs(dx) > 50) {
                if (dx < 0) goTo(currentIdx + 1);
                else goTo(currentIdx - 1);
            }
        }, { passive: true });
    }

    // Action buttons
    var actions = createElement('div', { className: 'lightbox-actions' });
    var designLinks = design.links || [];
    var protoMatch = designLinks.find(function(l) { return l.type === 'prototype'; });
    var slackMatch = designLinks.find(function(l) { return l.type === 'slack'; });
    if (protoMatch) {
        var protoBtn = createElement('a', {
            className: 'lightbox-btn lightbox-btn-proto',
            href: protoMatch.url, target: '_blank', rel: 'noopener noreferrer'
        });
        if (cloudInfo) protoBtn.style.setProperty('--cloud-color', cloudInfo.color);
        protoBtn.appendChild(document.createTextNode('Launch Prototype'));
        actions.appendChild(protoBtn);
    }
    if (slackMatch) {
        var fbBtn = createElement('a', {
            className: 'lightbox-btn lightbox-btn-feedback',
            href: slackMatch.url, target: '_blank', rel: 'noopener noreferrer'
        });
        fbBtn.appendChild(buildSlackSvg());
        fbBtn.appendChild(document.createTextNode(' Share feedback'));
        actions.appendChild(fbBtn);
    }
    if (protoMatch || slackMatch) overlay.appendChild(actions);

    // Close on backdrop click
    overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.remove(); });
    // Close on Escape
    function onKey(e) {
        if (e.key === 'Escape') { e.stopImmediatePropagation(); overlay.remove(); document.removeEventListener('keydown', onKey); }
        if (e.key === 'ArrowLeft') goTo(currentIdx - 1);
        if (e.key === 'ArrowRight') goTo(currentIdx + 1);
    }
    document.addEventListener('keydown', onKey);

    document.body.appendChild(overlay);
}

// Lazy-built name → photo index from TEAMS_DATA (populated by refresh-teams.js
// + populate-avatars.js). Falls through to the hand-curated PROFILE_PHOTOS
// map below when the name isn't in any roster.
let _rosterPhotoIndex = null;
function rosterPhotoByName(name) {
    if (_rosterPhotoIndex === null) {
        _rosterPhotoIndex = {};
        if (typeof TEAMS_DATA !== 'undefined' && TEAMS_DATA) {
            for (const cloud in TEAMS_DATA) {
                (TEAMS_DATA[cloud] || []).forEach(function (p) {
                    if (p && p.photo && p.name) _rosterPhotoIndex[p.name] = p.photo;
                });
            }
        }
    }
    return _rosterPhotoIndex[name] || null;
}

// Profile photos: name → image path
const PROFILE_PHOTOS = {
    'Nati': 'assets/avatars/nati-asher.jpg',
    'Nati Asher': 'assets/avatars/nati-asher.jpg',
    'Itai': 'assets/avatars/itai-rosenbaum.jpg',
    'Itai Rosenbaum': 'assets/avatars/itai-rosenbaum.jpg',
    'Stephen': 'assets/avatars/stephen-coyner.jpg',
    'Stephen Coyner': 'assets/avatars/stephen-coyner.jpg',
    'Sheila': 'assets/avatars/sheila-christian.jpg',
    'Sheila Christian': 'assets/avatars/sheila-christian.jpg',
    'Gila Anidjar': 'assets/avatars/gila-anidjar.jpg',
    'Nir Sharon': 'assets/avatars/nir-sharon.jpg',
    'Lani Zabari': 'assets/avatars/lani-zabari.jpg',
    'Karthick Srinivasan': 'assets/avatars/karthick-srinivasan.jpg',
    'Ashish Thomas': 'assets/avatars/ashish-thomas.jpg',
    'Nishant Sharma': 'assets/avatars/nishant-sharma.jpg',
    'Nafeez Salma Chittoor Khader': 'assets/avatars/nafeez-salma.jpg',
    'Ravi Shankar': 'assets/avatars/ravi-shankar.jpg',
    'Sigal Shapira': 'assets/avatars/sigal-shapira.jpg',
    'Tohar Rabinovich': 'assets/avatars/tohar-rabinovich.jpg',
    'Betty Jacobs': 'assets/avatars/betty-jacobs.jpg',
    'Leah Vogel': 'assets/avatars/leah-vogel.jpg',
    'Paul Chan': 'assets/avatars/paul-chan.jpg',
    'Eldar': 'assets/avatars/eldar.jpg',
    'Eldar Khalyknazarov': 'assets/avatars/eldar.jpg',
    'Tushar Sharma': 'assets/avatars/tushar-sharma.jpg',
    'Vinay Bayya': 'assets/avatars/vinay-bayya.jpg',
    'Courtney Evans': 'assets/avatars/courtney-evans.jpg',
    'Yulia Libster': 'assets/avatars/yulia-libster.jpg',
    'Adrian Rapp': 'assets/avatars/adrian-rapp.jpg',
    'Sapir Kron': 'assets/avatars/sapir-kron.jpg',
    'Michal Angel': 'assets/avatars/michal-angel.jpg',
    'Kristen Muramoto': 'assets/avatars/kristen-muramoto.jpg',
    'Miranda Morgan': 'assets/avatars/miranda-morgan.jpg',
};

// Slack profile lookup: name → user ID
const SLACK_PROFILES = {
    'Nati': 'U026Q77PNFP',
    'Nati Asher': 'U026Q77PNFP',
    'Ameya': 'U06GMF1CUDD',
    'Ameya Nabar': 'U06GMF1CUDD',
    'Itai': 'WS9G1N7L0',
    'Itai Rosenbaum': 'WS9G1N7L0',
    'Adrian Rapp': 'WB3EQS4JZ',
    'Adi Berda': 'U06DFJDQCRE',
    'Sapir Kron': 'WSACQEKV3',
    'Michal Angel': 'WQXPF76AV',
    'Kristen Muramoto': 'WF9FLP771',
    'Miranda Morgan': 'WJTJRMUJD',
    'Stephen': 'U02JWC7RTG8',
    'Stephen Coyner': 'U02JWC7RTG8',
    'Sheila': 'WHLSE7UQK',
    'Sheila Christian': 'WHLSE7UQK',
    'Yulia Libster': 'U01G183852A',
    'Gila Anidjar': 'WU3L2P04S',
    'Nir Sharon': 'WSBUKM0FJ',
    'Lani Zabari': 'WS0BFPTG9',
    'Sandeep Kotresh': 'U039H7AK5T2',
    'Limor Rohald': 'WUEB7MDGU',
    'Nishant Sharma': 'U097JC7FE3U',
    'Neerja Rewal': 'U06FGHWB4HE',
    'Ravi Shankar': 'WMZ86NPEZ',
    'Karthick Srinivasan': 'WB568RVF1',
    'Ashish Thomas': 'U01TLCV5Y6Q',
    'Niv Garber': 'WTJHTG1L2',
    'Sigal Shapira': 'U01G240UVL6',
    'John Vollmer': 'WHYBT4SAC',
    'Tohar Rabinovich': 'W010RSCKY6P',
    'Betty Jacobs': 'W015CUHKSE6',
    'Sharon Adler': 'W0112RYDJ2Y',
    'Leah Vogel': 'U08B1PZQN2G',
    'Nitasha': 'U08SW4RR612',
    'Nitasha Walia': 'U08SW4RR612',
    'Paul Chan': 'WHU86N064',
    'Eldar': 'WAQRMDK97',
    'Eldar Khalyknazarov': 'WAQRMDK97',
    'Tushar Sharma': 'U03C56XRYU8',
    'Vinay Bayya': 'WEGPZREGM',
    'Nafeez Salma Chittoor Khader': 'WHS27LUPK',
    'Courtney Evans': 'U0202DLF5MH'
};

function buildTeamMember(name, role) {
    const initials = name.split(' ').map(function(n) { return n[0]; }).join('').toUpperCase().slice(0, 2);
    const photoUrl = rosterPhotoByName(name) || PROFILE_PHOTOS[name];
    let avatar;
    if (photoUrl) {
        avatar = createElement('img', { className: 'avatar avatar-photo', src: photoUrl, alt: name });
        avatar.addEventListener('error', function () {
            const fallback = createElement('span', { className: 'avatar', textContent: initials });
            avatar.replaceWith(fallback);
        });
    } else {
        avatar = createElement('span', { className: 'avatar', textContent: initials });
    }
    const infoWrap = createElement('div', { className: 'team-member-info' });
    const nameEl = createElement('span', { className: 'team-member-name' });
    const slackId = SLACK_PROFILES[name];
    if (slackId) {
        const link = createElement('a', {
            href: 'https://salesforce.enterprise.slack.com/team/' + slackId,
            target: '_blank',
            rel: 'noopener noreferrer'
        });
        link.appendChild(document.createTextNode(name));
        const icon = createElement('span', { className: 'slack-icon' });
        icon.appendChild(buildSlackSvg());
        link.appendChild(icon);
        nameEl.appendChild(link);
    } else {
        nameEl.textContent = name;
    }
    infoWrap.appendChild(nameEl);
    if (role) {
        var roleClass = 'team-role-badge team-role-' + role.toLowerCase().replace(/\s+/g, '');
        infoWrap.appendChild(createElement('span', { className: roleClass, textContent: role }));
    }
    return createElement('div', { className: 'team-member' }, [avatar, infoWrap]);
}

// ========== Routing ==========
function navigateTo(id) {
    if (id === null) {
        history.pushState(null, '', window.location.pathname);
        showGallery();
    } else {
        history.pushState(null, '', '#project-' + id);
        showDetail(id);
    }
}

function showGallery() {
    galleryView.hidden = false;
    detailView.hidden = true;
    document.querySelector('.topbar').classList.remove('topbar-detail');
    var bs = document.getElementById('browseStrip');
    if (bs) bs.hidden = false;
    updateBreadcrumb();
    var savedMode = localStorage.getItem('gallery-view-mode');
    var dh = document.getElementById('discoveryHero');
    var ph = document.getElementById('personaHero');
    var th = document.getElementById('taskHero');
    var sh = document.getElementById('surfaceHero');
    // Hide everything first, then show the active hero
    if (dh) dh.hidden = true;
    if (ph) ph.hidden = true;
    if (th) th.hidden = true;
    if (sh) sh.hidden = true;
    cloudBanner.hidden = true;
    if (savedMode === 'discover') {
        if (dh) dh.hidden = false;
    } else if (savedMode === 'persona') {
        if (ph) ph.hidden = false;
    } else if (savedMode === 'task') {
        if (th) th.hidden = false;
    } else if (savedMode === 'surface') {
        if (sh) sh.hidden = false;
    } else {
        updateCloudBanner();
    }
    updateSubfilterBar();
    if (window._v10ScrollCleanup) { window._v10ScrollCleanup(); window._v10ScrollCleanup = null; }
    document.querySelectorAll('.detail-v10-nav').forEach(function(el) { el.remove(); });
    window.scrollTo(0, 0);
    updateTopbarScroll();
}

function showDetail(id) {
    designs = getDesigns();
    const design = designs.find(d => d.id === id);
    if (!design) { showGallery(); return; }

    galleryView.hidden = true;
    detailView.hidden = false;
    cloudBanner.hidden = true;
    lastRenderedCloud = null;
    var dh = document.getElementById('discoveryHero');
    if (dh) dh.hidden = true;
    var ph = document.getElementById('personaHero');
    if (ph) ph.hidden = true;
    var th = document.getElementById('taskHero');
    if (th) th.hidden = true;
    var sh = document.getElementById('surfaceHero');
    if (sh) sh.hidden = true;
    var bs = document.getElementById('browseStrip');
    if (bs) bs.hidden = true;
    document.querySelector('.topbar').classList.add('topbar-detail');
    document.getElementById('filterSecondaryBar').hidden = true;
    renderDetail(design);
    applyScrollNav();
    window.scrollTo(0, 0);
    updateTopbarScroll();
}

function handleRoute() {
    const hash = window.location.hash;
    if (hash.startsWith('#project-')) {
        const id = parseInt(hash.replace('#project-', ''), 10);
        if (id) { showDetail(id); return; }
    }
    showGallery();
}

window.addEventListener('popstate', handleRoute);

// ========== Topbar scroll effect ==========
var _topbar = document.querySelector('.topbar');
function updateTopbarScroll() {
    var banner = document.querySelector('.cloud-banner');
    var discoveryHeroEl = document.getElementById('discoveryHero');
    var facetHeros = document.querySelectorAll('.facet-hero');
    var hasDarkHero = (banner && !banner.hidden) || (discoveryHeroEl && !discoveryHeroEl.hidden);
    if (!hasDarkHero) {
        facetHeros.forEach(function(fh) { if (!fh.hidden) hasDarkHero = true; });
    }
    if (!hasDarkHero) {
        _topbar.classList.add('topbar-scrolled');
        return;
    }
    if (window.scrollY > 20) {
        _topbar.classList.add('topbar-scrolled');
    } else {
        _topbar.classList.remove('topbar-scrolled');
    }
}
window.addEventListener('scroll', updateTopbarScroll, { passive: true });
updateTopbarScroll();

// ========== Aurora Background ==========
function createAurora(container, color1, color2, color3) {
    const canvas = createElement('div', { className: 'aurora-canvas' });
    var orb1 = createElement('div', { className: 'aurora-orb' });
    orb1.style.background = 'radial-gradient(circle, ' + color1 + ' 0%, transparent 70%)';
    var orb2 = createElement('div', { className: 'aurora-orb' });
    orb2.style.background = 'radial-gradient(circle, ' + color2 + ' 0%, transparent 70%)';
    var orb3 = createElement('div', { className: 'aurora-orb' });
    orb3.style.background = 'radial-gradient(circle, ' + color3 + ' 0%, transparent 70%)';
    canvas.appendChild(orb1);
    canvas.appendChild(orb2);
    canvas.appendChild(orb3);
    container.appendChild(canvas);
}

// ========== Particle System ==========
var particleCanvas = null;
var particleCtx = null;
var particles = [];
var mousePos = { x: -1000, y: -1000, active: false };
var particleRAF = null;
var particleColor = 'rgba(255,255,255,';

function initParticles(container, color) {
    // Skip particle system on mobile for performance
    if (window.innerWidth < 768) return;

    // Clean up previous
    if (particleRAF) cancelAnimationFrame(particleRAF);
    if (particleCanvas && particleCanvas.parentNode) particleCanvas.parentNode.removeChild(particleCanvas);

    particleColor = color || 'rgba(255,255,255,';
    particleCanvas = document.createElement('canvas');
    particleCanvas.className = 'particle-canvas';
    container.appendChild(particleCanvas);
    particleCtx = particleCanvas.getContext('2d');

    function resize() {
        var dpr = window.devicePixelRatio || 1;
        var rect = container.getBoundingClientRect();
        particleCanvas.width = rect.width * dpr;
        particleCanvas.height = rect.height * dpr;
        particleCanvas.style.width = rect.width + 'px';
        particleCanvas.style.height = rect.height + 'px';
        particleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var spacing = 10;
    var glowRadius = 150;

    function setup() {
        resize();
        var w = container.getBoundingClientRect().width;
        var h = container.getBoundingClientRect().height;
        if (w === 0 || h === 0) { requestAnimationFrame(setup); return; }

        particles = [];
        for (var y = spacing / 2; y < h; y += spacing) {
            for (var x = spacing / 2; x < w; x += spacing) {
                particles.push({ x: x, y: y, glow: 0 });
            }
        }
        draw();
    }

    function draw() {
        var rect = container.getBoundingClientRect();
        var cw = rect.width;
        var ch = rect.height;
        particleCtx.clearRect(0, 0, cw, ch);

        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            var target = 0;

            if (mousePos.active) {
                var dx = mousePos.x - p.x;
                var dy = mousePos.y - p.y;
                var dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < glowRadius) {
                    var t = 1 - dist / glowRadius;
                    target = t * t;
                }
            }

            // Ease toward target — slow rise, slower fade
            if (target > p.glow) {
                p.glow += (target - p.glow) * 0.005;
            } else {
                p.glow += (target - p.glow) * 0.02;
            }

            var alpha = 0.015 + p.glow * 0.7;

            particleCtx.beginPath();
            particleCtx.arc(p.x, p.y, 1, 0, Math.PI * 2);
            particleCtx.fillStyle = particleColor + alpha + ')';
            particleCtx.fill();
        }

        particleRAF = requestAnimationFrame(draw);
    }
    // Defer setup until container has layout dimensions
    requestAnimationFrame(function() { requestAnimationFrame(setup); });

    window.addEventListener('resize', resize);
}

// Global mouse tracking for aurora + particles
document.addEventListener('mousemove', function(e) {
    var targets = [document.getElementById('cloudBanner'), document.getElementById('discoveryHero')];
    var banner = null;
    for (var i = 0; i < targets.length; i++) {
        if (targets[i] && !targets[i].hidden) { banner = targets[i]; break; }
    }
    if (!banner) return;
    var rect = banner.getBoundingClientRect();
    var inside = e.clientY >= rect.top && e.clientY <= rect.bottom && e.clientX >= rect.left && e.clientX <= rect.right;

    // Aurora
    var auroraEl = banner.querySelector('.aurora-canvas');
    if (auroraEl) {
        if (inside) {
            var x = ((e.clientX - rect.left) / rect.width - 0.5) * 50;
            var y = ((e.clientY - rect.top) / rect.height - 0.5) * 35;
            auroraEl.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
        } else {
            auroraEl.style.transform = '';
        }
    }

    // Particles
    if (inside) {
        mousePos.x = e.clientX - rect.left;
        mousePos.y = e.clientY - rect.top;
        mousePos.active = true;
    } else {
        mousePos.active = false;
    }
});
document.addEventListener('mouseleave', function() {
    mousePos.active = false;
});

// ========== Cloud Banner ==========
const cloudBanner = document.getElementById('cloudBanner');

function renderAllCloudsHero() {
    cloudBanner.replaceChildren();
    cloudBanner.hidden = false;
    cloudBanner.className = 'cloud-banner all-clouds-hero';
    if (!isTransitioning) cloudBanner.style.background = '';

    createAurora(cloudBanner, '#1B96FF', '#8B5CF6', '#00A1E0');
    initParticles(cloudBanner);

    const inner = createElement('div', { className: 'hero-inner' });

    // Headline
    const text = createElement('div', { className: 'hero-text' });
    text.appendChild(createElement('h1', { className: 'hero-title', textContent: 'Salesforce Experience Gallery' }));
    text.appendChild(createElement('p', { className: 'hero-subtitle', textContent: 'A living portfolio of design work across every Salesforce cloud — explore what our teams are shipping, envisioning, and crafting.' }));
    inner.appendChild(text);

    // Cloud icon row
    const iconRow = createElement('div', { className: 'hero-clouds' });
    var cloudIdx = 0;
    for (const [key, cloud] of Object.entries(CLOUDS)) {
        if (!cloud.icon) continue;
        const btn = createElement('button', { className: 'hero-cloud-btn', title: cloud.label });
        btn.style.setProperty('--i', cloudIdx++);
        btn.appendChild(createElement('img', { src: cloud.icon3d || cloud.icon, alt: cloud.label, className: 'hero-cloud-icon' }));
        btn.appendChild(createElement('span', { className: 'hero-cloud-label', textContent: cloud.label }));
        btn.addEventListener('click', function(e) {
            transitionToCloud(key, this);
        });
        iconRow.appendChild(btn);
    }
    inner.appendChild(iconRow);

    cloudBanner.appendChild(inner);

    // Stagger entrance for home hero
    var heroTitle = inner.querySelector('.hero-title');
    var heroSub = inner.querySelector('.hero-subtitle');
    if (heroTitle) {
        heroTitle.classList.add('banner-stagger');
        heroTitle.style.animationDelay = '0s';
    }
    if (heroSub) {
        heroSub.classList.add('banner-stagger');
        heroSub.style.animationDelay = '0.08s';
    }
}

function updateCloudBanner() {
    lastRenderedCloud = activeCloud;
    if (activeCloud === 'all') {
        renderAllCloudsHero();
        return;
    }
    const cloud = CLOUDS[activeCloud];
    if (!cloud) { cloudBanner.hidden = true; return; }

    // Gather contributors for this cloud
    // Use defined team roster if available, otherwise derive from design authors
    let memberNames;
    let countryCounts = null;
    if (cloud.team && cloud.team.length) {
        memberNames = cloud.team.map(m => typeof m === 'string' ? m : m.name);
        // Build country counts
        const countryMap = {};
        cloud.team.forEach(m => {
            const c = (typeof m === 'string') ? null : m.country;
            if (c) countryMap[c] = (countryMap[c] || 0) + 1;
        });
        if (Object.keys(countryMap).length) countryCounts = countryMap;
    } else {
        const allDesigns = getDesigns();
        const cloudDesigns = allDesigns.filter(d => getDesignClouds(d).includes(activeCloud));
        const authorSet = new Set();
        cloudDesigns.forEach(d => {
            d.author.split(',').forEach(n => authorSet.add(n.trim()));
        });
        memberNames = [...authorSet];
    }

    cloudBanner.hidden = false;
    cloudBanner.className = 'cloud-banner';
    if (!isTransitioning) cloudBanner.style.background = '';
    cloudBanner.replaceChildren();

    // Gradient background
    const bg = createElement('div', { className: 'cloud-banner-bg' });
    bg.style.background = 'linear-gradient(135deg, color-mix(in srgb, ' + cloud.color + ' 85%, #000) 0%, color-mix(in srgb, ' + cloud.color + ' 40%, #111) 100%)';
    cloudBanner.appendChild(bg);

    createAurora(cloudBanner, cloud.color, 'color-mix(in srgb, ' + cloud.color + ' 60%, #fff)', 'color-mix(in srgb, ' + cloud.color + ' 40%, #6366f1)');
    initParticles(cloudBanner);

    const inner = createElement('div', { className: 'cloud-banner-inner' });

    // ---- Top row: icon + title/tagline + stats/avatars ----
    const topRow = createElement('div', { className: 'cloud-banner-top' });

    const textCol = createElement('div', { className: 'cloud-banner-text' });
    if (cloud.icon3d || cloud.icon) {
        textCol.appendChild(createElement('img', { className: 'cloud-banner-icon', src: cloud.icon3d || cloud.icon, alt: cloud.label }));
    } else {
        const accent = createElement('div', { className: 'cloud-banner-accent' });
        accent.style.background = cloud.color;
        textCol.appendChild(accent);
    }
    const textWrap = createElement('div');
    textWrap.appendChild(createElement('h2', { className: 'cloud-banner-title', textContent: cloud.label }));
    textWrap.appendChild(createElement('p', { className: 'cloud-banner-tagline', textContent: cloud.tagline }));
    textCol.appendChild(textWrap);
    topRow.appendChild(textCol);

    const meta = createElement('div', { className: 'cloud-banner-meta' });
    const avatarStack = createElement('div', { className: 'cloud-banner-avatars' });
    const maxShow = 10;
    memberNames.slice(0, maxShow).forEach((name, i) => {
        const photo = rosterPhotoByName(name) || PROFILE_PHOTOS[name];
        if (photo) {
            const img = createElement('img', { className: 'cloud-banner-avatar', src: photo, alt: name });
            img.style.zIndex = memberNames.length - i;
            // Fallback to initials if the image fails to load.
            img.addEventListener('error', () => {
                const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2);
                const span = createElement('span', { className: 'cloud-banner-avatar cloud-banner-avatar-initials', textContent: initials });
                span.style.zIndex = memberNames.length - i;
                img.replaceWith(span);
            });
            avatarStack.appendChild(img);
        } else {
            const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2);
            const span = createElement('span', { className: 'cloud-banner-avatar cloud-banner-avatar-initials', textContent: initials });
            span.style.zIndex = memberNames.length - i;
            avatarStack.appendChild(span);
        }
    });
    if (memberNames.length > maxShow) {
        const more = createElement('span', { className: 'cloud-banner-avatar cloud-banner-avatar-initials', textContent: '+' + (memberNames.length - maxShow) });
        avatarStack.appendChild(more);
    }
    meta.appendChild(avatarStack);

    // Team count + country breakdown
    if (countryCounts) {
        const teamInfo = createElement('div', { className: 'cloud-banner-team-info' });
        const mgrCount = (cloud.team || []).filter(m => m.role === 'manager').length;
        const icCount = memberNames.length - mgrCount;
        const countText = mgrCount + ' mgr, ' + icCount + ' IC';
        teamInfo.appendChild(createElement('span', { className: 'cloud-banner-team-count', textContent: countText }));
        const sorted = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]);
        sorted.forEach(([code, count]) => {
            const region = createElement('span', { className: 'cloud-banner-team-region' });
            const flagImg = createElement('img', { className: 'cloud-banner-flag', src: 'https://flagcdn.com/w40/' + code.toLowerCase() + '.png', alt: code });
            region.appendChild(flagImg);
            region.appendChild(document.createTextNode(' ' + count));
            teamInfo.appendChild(region);
        });
        // "View Team" inline with stats
        const viewLink = createElement('button', { className: 'cloud-banner-view-team', textContent: 'View Team' });
        viewLink.addEventListener('click', () => showTeamRoster(cloud));
        teamInfo.appendChild(viewLink);

        meta.appendChild(teamInfo);
    } else if (cloud.team && cloud.team.length) {
        // No country data but still has team — show view link standalone
        const teamInfo = createElement('div', { className: 'cloud-banner-team-info' });
        const viewLink = createElement('button', { className: 'cloud-banner-view-team', textContent: 'View Team' });
        viewLink.addEventListener('click', () => showTeamRoster(cloud));
        teamInfo.appendChild(viewLink);
        meta.appendChild(teamInfo);
    }

    topRow.appendChild(meta);
    inner.appendChild(topRow);

    // ---- Body: description, principles, personas, links ----
    const hasBody = cloud.description || cloud.personas || cloud.links || cloud.principles;
    if (hasBody) {
        const body = createElement('div', { className: 'cloud-banner-body' });

        // Description
        if (cloud.description) {
            body.appendChild(createElement('p', { className: 'cloud-banner-desc', textContent: cloud.description }));
        }

        // Bottom row: personas + links
        const bottomRow = createElement('div', { className: 'cloud-banner-bottom' });

        if (cloud.personas && cloud.personas.length) {
            const personaWrap = createElement('div', { className: 'cloud-banner-personas' });
            personaWrap.appendChild(createElement('span', { className: 'cloud-banner-label', textContent: 'Personas' }));
            const pills = createElement('div', { className: 'cloud-banner-pills' });
            cloud.personas.forEach(p => {
                pills.appendChild(createElement('span', { className: 'cloud-banner-pill', textContent: p }));
            });
            personaWrap.appendChild(pills);
            bottomRow.appendChild(personaWrap);
        }

        if (cloud.links && cloud.links.length) {
            const linkWrap = createElement('div', { className: 'cloud-banner-links' });
            cloud.links.forEach(link => {
                const a = createElement('a', { className: 'cloud-banner-link', href: link.url, target: '_blank' });
                if (link.label === 'Slack Channel') {
                    a.appendChild(buildSlackSvg());
                }
                a.appendChild(document.createTextNode(link.label));
                linkWrap.appendChild(a);
            });
            body.appendChild(linkWrap);
        }

        body.appendChild(bottomRow);
        inner.appendChild(body);
    }

    cloudBanner.appendChild(inner);

    // Stagger entrance animations
    var staggerIdx = 0;
    var staggerEls = inner.querySelectorAll(
        '.cloud-banner-icon, .cloud-banner-accent, .cloud-banner-title, .cloud-banner-tagline, ' +
        '.cloud-banner-avatars, .cloud-banner-team-info, ' +
        '.cloud-banner-desc, .cloud-banner-personas, .cloud-banner-links, .cloud-banner-bottom'
    );
    staggerEls.forEach(function(el) {
        el.classList.add('banner-stagger');
        el.style.animationDelay = (staggerIdx * 0.07) + 's';
        staggerIdx++;
    });

    // Ripple avatars individually
    var avatars = inner.querySelectorAll('.cloud-banner-avatar');
    avatars.forEach(function(av, i) {
        av.classList.add('avatar-pop');
        av.style.animationDelay = (0.3 + i * 0.04) + 's';
    });
}

// ========== Team Roster Overlay ==========
var COUNTRY_TIMEZONES = {
    'US': 'America/Los_Angeles', 'IL': 'Asia/Jerusalem', 'IN': 'Asia/Kolkata',
    'GB': 'Europe/London', 'AU': 'Australia/Sydney', 'DE': 'Europe/Berlin',
    'FR': 'Europe/Paris', 'CA': 'America/Toronto', 'JP': 'Asia/Tokyo',
    'BR': 'America/Sao_Paulo', 'IE': 'Europe/Dublin', 'NL': 'Europe/Amsterdam',
    'SG': 'Asia/Singapore', 'ES': 'Europe/Madrid', 'IT': 'Europe/Rome',
    'PL': 'Europe/Warsaw', 'AR': 'America/Argentina/Buenos_Aires',
    'MX': 'America/Mexico_City', 'SE': 'Europe/Stockholm', 'NO': 'Europe/Oslo',
    'DK': 'Europe/Copenhagen', 'FI': 'Europe/Helsinki', 'NZ': 'Pacific/Auckland',
    'KR': 'Asia/Seoul', 'CN': 'Asia/Shanghai', 'PT': 'Europe/Lisbon',
    'BE': 'Europe/Brussels', 'CZ': 'Europe/Prague', 'AT': 'Europe/Vienna',
    'CH': 'Europe/Zurich', 'RO': 'Europe/Bucharest', 'BG': 'Europe/Sofia',
    'CO': 'America/Bogota', 'CR': 'America/Costa_Rica', 'PH': 'Asia/Manila'
};

function getLocalTime(countryCode) {
    var tz = COUNTRY_TIMEZONES[countryCode];
    if (!tz) return null;
    try {
        return new Date().toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true });
    } catch (e) { return null; }
}

function buildRosterRow(m) {
    const row = createElement('div', { className: 'roster-row' });

    const avatarWrap = createElement('div', { className: 'roster-avatar-wrap' });
    // Prefer per-person photo baked into teams-data.js; fall back to the
    // hand-curated PROFILE_PHOTOS map; finally fall back to initials.
    const photo = m.photo || PROFILE_PHOTOS[m.name];
    if (photo) {
        const img = createElement('img', { className: 'roster-avatar', src: photo, alt: m.name });
        // If the avatar file is missing (e.g., user not found in Slack), hide
        // the broken image and show initials instead.
        img.addEventListener('error', () => {
            img.remove();
            const initials = m.name.split(' ').map(w => w[0]).join('').slice(0, 2);
            avatarWrap.insertBefore(
                createElement('span', { className: 'roster-avatar roster-avatar-initials', textContent: initials }),
                avatarWrap.firstChild
            );
        });
        avatarWrap.appendChild(img);
    } else {
        const initials = m.name.split(' ').map(w => w[0]).join('').slice(0, 2);
        avatarWrap.appendChild(createElement('span', { className: 'roster-avatar roster-avatar-initials', textContent: initials }));
    }
    if (m.country) {
        avatarWrap.appendChild(createElement('img', { className: 'roster-flag-badge', src: 'https://flagcdn.com/w40/' + m.country.toLowerCase() + '.png', alt: m.country }));
    }
    row.appendChild(avatarWrap);

    const info = createElement('div', { className: 'roster-info' });
    info.appendChild(createElement('span', { className: 'roster-name', textContent: m.name }));
    if (m.title) {
        info.appendChild(createElement('span', { className: 'roster-role', textContent: m.title }));
    }
    row.appendChild(info);

    if (m.city || m.country) {
        var loc = createElement('span', { className: 'roster-location' });
        if (m.city) loc.appendChild(document.createTextNode(m.city));
        var localTime = m.country ? getLocalTime(m.country) : null;
        if (localTime) {
            if (m.city) loc.appendChild(document.createTextNode(' · '));
            loc.appendChild(createElement('span', { className: 'roster-time', textContent: localTime }));
        }
        row.appendChild(loc);
    }

    // Prefer a direct /team/<slackId> link when we have the Slack user ID
    // (populated by populate-slack-ids.js). Otherwise fall back to searching
    // Slack by email — emails are unique so this still lands cleanly.
    var slackUrl;
    var slackTitle;
    if (m.slackId) {
        slackUrl = 'https://salesforce.enterprise.slack.com/team/' + m.slackId;
        slackTitle = 'View ' + m.name + ' on Slack';
    } else if (m.email) {
        slackUrl = 'https://salesforce.enterprise.slack.com/search/people?query=' + encodeURIComponent(m.email);
        slackTitle = 'Find ' + m.name + ' on Slack';
    } else {
        slackUrl = 'https://salesforce.enterprise.slack.com/search/people?query=' + encodeURIComponent(m.name);
        slackTitle = 'Find on Slack';
    }
    var slackLink = createElement('a', { className: 'roster-slack', href: slackUrl, target: '_blank', rel: 'noopener noreferrer', title: slackTitle });
    slackLink.innerHTML = '<svg class="slack-mono" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.27 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.163 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.163 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.163 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.27a2.527 2.527 0 0 1-2.52-2.523 2.527 2.527 0 0 1 2.52-2.52h6.315A2.528 2.528 0 0 1 24 15.163a2.528 2.528 0 0 1-2.522 2.523h-6.315z" fill="currentColor"/></svg>'
        + '<svg class="slack-color" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" fill="#E01E5A"/><path d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" fill="#36C5F0"/><path d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.27 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.163 0a2.528 2.528 0 0 1 2.523 2.522v6.312z" fill="#2EB67D"/><path d="M15.163 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.163 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.27a2.527 2.527 0 0 1-2.52-2.523 2.527 2.527 0 0 1 2.52-2.52h6.315A2.528 2.528 0 0 1 24 15.163a2.528 2.528 0 0 1-2.522 2.523h-6.315z" fill="#ECB22E"/></svg>';
    row.appendChild(slackLink);

    return row;
}

function titleLevel(title) {
    if (!title) return 99;
    const t = title.toLowerCase();
    if (t.includes('vp')) return 1;
    if (t.includes('senior director')) return 2;
    if (t.includes('director')) return 3;
    if (t.includes('architect')) return 4;
    if (t.includes('principal')) return 5;
    if (t.includes('lead')) return 6;
    if (t.includes('senior')) return 7;
    return 8;
}

function sortByLevel(a, b) {
    const diff = titleLevel(a.title) - titleLevel(b.title);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
}

function showTeamRoster(cloud) {
    const overlay = createElement('div', { className: 'roster-overlay' });
    const panel = createElement('div', { className: 'roster-panel' });

    const members = cloud.team || [];
    const managers = members.filter(m => m.role === 'manager').sort(sortByLevel);
    const ics = members.filter(m => m.role !== 'manager').sort(sortByLevel);

    // Header
    const header = createElement('div', { className: 'roster-header' });
    const headerTop = createElement('div', { className: 'roster-header-top' });
    var titleWrap = createElement('h2', { className: 'roster-title' });
    titleWrap.appendChild(document.createTextNode(cloud.label + ' Design Team'));
    titleWrap.appendChild(createElement('span', { className: 'roster-headcount', textContent: members.length }));
    headerTop.appendChild(titleWrap);
    const closeBtn = createElement('button', { className: 'roster-close', innerHTML: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' });
    closeBtn.addEventListener('click', () => overlay.remove());
    headerTop.appendChild(closeBtn);
    header.appendChild(headerTop);

    const headerMeta = createElement('div', { className: 'roster-header-meta' });

    // Country rollup inline
    var countryCounts = {};
    members.forEach(function(m) {
        if (m.country) countryCounts[m.country] = (countryCounts[m.country] || 0) + 1;
    });
    if (Object.keys(countryCounts).length) {
        Object.entries(countryCounts).sort(function(a, b) { return b[1] - a[1]; }).forEach(function(entry) {
            var code = entry[0], count = entry[1];
            var chip = createElement('span', { className: 'roster-country-chip' });
            chip.appendChild(createElement('img', { className: 'roster-country-flag', src: 'https://flagcdn.com/w40/' + code.toLowerCase() + '.png', alt: code }));
            chip.appendChild(document.createTextNode(count));
            headerMeta.appendChild(chip);
        });
    }
    header.appendChild(headerMeta);
    panel.appendChild(header);

    // Team list
    const list = createElement('div', { className: 'roster-list' });

    if (managers.length) {
        list.appendChild(createElement('div', { className: 'roster-section-label', textContent: 'Leadership (' + managers.length + ')' }));
        managers.forEach(m => list.appendChild(buildRosterRow(m)));
    }

    if (ics.length) {
        list.appendChild(createElement('div', { className: 'roster-section-label', textContent: 'Individual Contributors (' + ics.length + ')' }));
        ics.forEach(m => list.appendChild(buildRosterRow(m)));
    }

    panel.appendChild(list);

    overlay.appendChild(panel);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
}

// ========== Filter Popover ==========
function getAllPersonas() {
    const set = new Set();
    getDesigns().forEach(d => { if (d.personas) d.personas.forEach(p => set.add(p)); });
    return [...set].sort();
}

function getAllJtbd() {
    const set = new Set();
    getDesigns().forEach(d => { if (d.jtbd) d.jtbd.forEach(j => set.add(j)); });
    return [...set].sort();
}

function getBaseFilteredForPersona() {
    let filtered = getDesigns();
    if (activeCloud !== 'all') filtered = filtered.filter(d => getDesignClouds(d).includes(activeCloud));
    if (activeFilter !== 'all') filtered = filtered.filter(d => d.category === activeFilter);
    if (activeSubcategory) filtered = filtered.filter(d => d.subcategory === activeSubcategory);
    if (activeJtbds.length) filtered = filtered.filter(d => d.jtbd && activeJtbds.some(j => d.jtbd.includes(j)));
    if (activeTag) filtered = filtered.filter(d => d.tags && d.tags.includes(activeTag));
    return filtered;
}

function getBaseFilteredForJtbd() {
    let filtered = getDesigns();
    if (activeCloud !== 'all') filtered = filtered.filter(d => getDesignClouds(d).includes(activeCloud));
    if (activeFilter !== 'all') filtered = filtered.filter(d => d.category === activeFilter);
    if (activeSubcategory) filtered = filtered.filter(d => d.subcategory === activeSubcategory);
    if (activePersonas.length) filtered = filtered.filter(d => d.personas && activePersonas.some(p => d.personas.includes(p)));
    if (activeTag) filtered = filtered.filter(d => d.tags && d.tags.includes(activeTag));
    return filtered;
}

function getFilterCount() {
    var count = activePersonas.length + activeJtbds.length;
    if (activeTag) count++;
    if (activeFilter !== 'all') count++;
    if (activeSubcategory) count++;
    return count;
}

function updateFilterBadge() {
    var trigger = document.getElementById('filterPopoverTrigger');
    var badge = document.getElementById('filterPopoverBadge');
    if (!trigger || !badge) return;
    var count = getFilterCount();
    if (count) {
        trigger.classList.add('has-selection');
        badge.textContent = count;
        badge.classList.add('visible');
    } else {
        trigger.classList.remove('has-selection');
        badge.classList.remove('visible');
    }
}

function buildFilterPopover() {
    var trigger = document.getElementById('filterPopoverTrigger');
    var popover = document.getElementById('filterPopover');
    if (!trigger || !popover) return;

    updateFilterBadge();

    // Build category buttons
    var catBtns = document.getElementById('popoverCategoryBtns');
    if (catBtns) {
        catBtns.querySelectorAll('.filter-popover-cat-btn').forEach(function(btn) {
            btn.classList.toggle('active', btn.dataset.filter === activeFilter);
        });
    }

    // Build release sub-options
    var releaseRow = document.getElementById('popoverReleaseRow');
    var releaseBtns = document.getElementById('popoverReleaseBtns');
    if (releaseRow && releaseBtns) {
        if (activeFilter === 'release') {
            releaseRow.hidden = false;
            releaseBtns.replaceChildren();
            var allBtn = createElement('button', { className: 'filter-popover-release-btn' + (!activeSubcategory ? ' active' : ''), textContent: 'All' });
            allBtn.addEventListener('click', function() {
                activeSubcategory = null;
                updateReleaseLabel();
                buildFilterPopover();
                render();
            });
            releaseBtns.appendChild(allBtn);
            RELEASES.forEach(function(rel) {
                var btn = createElement('button', { className: 'filter-popover-release-btn' + (activeSubcategory === rel ? ' active' : ''), textContent: rel });
                btn.addEventListener('click', function() {
                    activeSubcategory = rel;
                    updateReleaseLabel();
                    buildFilterPopover();
                    render();
                });
                releaseBtns.appendChild(btn);
            });
        } else {
            releaseRow.hidden = true;
        }
    }

    // Build persona column
    renderPopoverColumn(
        document.getElementById('personaSearchWrap'),
        document.getElementById('personaListWrap'),
        'Search personas...',
        getAllPersonas(),
        activePersonas,
        function() {
            var baseFiltered = getBaseFilteredForPersona();
            var counts = {};
            getAllPersonas().forEach(function(p) { counts[p] = 0; });
            baseFiltered.forEach(function(d) {
                if (d.personas) d.personas.forEach(function(p) { counts[p] = (counts[p] || 0) + 1; });
            });
            return counts;
        },
        function(persona, isActive) {
            if (isActive) {
                activePersonas = activePersonas.filter(function(p) { return p !== persona; });
            } else {
                activePersonas = activePersonas.concat([persona]);
            }
            buildFilterPopover();
            render();
        }
    );

    // Build JTBD column
    renderPopoverColumn(
        document.getElementById('jtbdSearchWrap'),
        document.getElementById('jtbdListWrap'),
        'Search jobs...',
        getAllJtbd(),
        activeJtbds,
        function() {
            var baseFiltered = getBaseFilteredForJtbd();
            var counts = {};
            getAllJtbd().forEach(function(j) { counts[j] = 0; });
            baseFiltered.forEach(function(d) {
                if (d.jtbd) d.jtbd.forEach(function(j) { counts[j] = (counts[j] || 0) + 1; });
            });
            return counts;
        },
        function(jtbd, isActive) {
            if (isActive) {
                activeJtbds = activeJtbds.filter(function(j) { return j !== jtbd; });
            } else {
                activeJtbds = activeJtbds.concat([jtbd]);
            }
            buildFilterPopover();
            render();
        }
    );
}

function renderPopoverColumn(searchContainer, listContainer, placeholder, allItems, activeItems, getCountsFn, onToggle) {
    searchContainer.replaceChildren();
    var searchInp = createElement('input', { placeholder: placeholder, type: 'text' });
    searchContainer.appendChild(searchInp);

    function renderList(filter) {
        listContainer.replaceChildren();
        var counts = getCountsFn();
        var items = allItems.filter(function(item) {
            return !filter || item.toLowerCase().includes(filter.toLowerCase());
        });

        items.forEach(function(item) {
            var isActive = activeItems.includes(item);
            var count = counts[item] || 0;
            var opt = createElement('button', { className: 'filter-popover-option' + (isActive ? ' active' : '') + (count === 0 ? ' disabled' : '') });
            var check = createElement('span', { className: 'filter-popover-option-check' });
            opt.appendChild(check);
            var label = createElement('span', { className: 'filter-popover-option-label', textContent: item });
            opt.appendChild(label);
            var countSpan = createElement('span', { className: 'filter-popover-option-count', textContent: String(count) });
            opt.appendChild(countSpan);
            opt.addEventListener('click', function() { onToggle(item, isActive); });
            listContainer.appendChild(opt);
        });
    }

    renderList('');
    searchInp.addEventListener('input', function() { renderList(searchInp.value); });
}

// Aliases for compatibility with clearAllFilters
function buildPersonaDropdown() { buildFilterPopover(); }
function buildJtbdDropdown() { buildFilterPopover(); }

// Popover open/close
(function() {
    var trigger = document.getElementById('filterPopoverTrigger');
    var popover = document.getElementById('filterPopover');
    if (!trigger || !popover) return;

    // Mobile sheet header (visible only at ≤768px via CSS)
    var mobileHeader = createElement('div', { className: 'filter-popover-mobile-header' });
    mobileHeader.innerHTML = '<span class="filter-popover-mobile-title">Filters</span><button class="filter-popover-mobile-close">×</button>';
    popover.insertBefore(mobileHeader, popover.firstChild);
    mobileHeader.querySelector('.filter-popover-mobile-close').addEventListener('click', function() {
        popover.classList.remove('open');
    });

    trigger.addEventListener('click', function(e) {
        e.stopPropagation();
        document.getElementById('sortDropdown').classList.remove('open');
        popover.classList.toggle('open');
        if (popover.classList.contains('open')) {
            buildFilterPopover();
        }
    });

    // Prevent clicks inside the popover from bubbling to the document close handler
    popover.addEventListener('click', function(e) {
        e.stopPropagation();
    });

    // Category button clicks
    document.querySelectorAll('.filter-popover-cat-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            activeFilter = btn.dataset.filter;
            if (activeFilter !== 'release') activeSubcategory = null;
            updateReleaseLabel();
            updateSubfilterBar();
            buildFilterPopover();
            render();
        });
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('#filterPopoverWrap')) {
            popover.classList.remove('open');
        }
    });
})();

// ========== Active Tag Pill ==========
function updateActiveTagPill() {
    const container = document.getElementById('activeTagFilter');
    if (!container) return;
    container.replaceChildren();
}

// ========== Render Gallery ==========
var lastRenderedCloud = null;
function render() {
    designs = getDesigns();
    persistFilters();
    updateBreadcrumb();
    updateActiveFiltersBar();
    updateActiveTagPill();
    updateFilterBadge();
    var viewMode = localStorage.getItem('gallery-view-mode');
    if (activeCloud !== lastRenderedCloud && viewMode !== 'discover' && viewMode !== 'persona' && viewMode !== 'task' && viewMode !== 'surface') {
        updateCloudBanner();
        lastRenderedCloud = activeCloud;
    }
    let filtered = designs;
    if (activeCloud !== 'all') filtered = filtered.filter(d => getDesignClouds(d).includes(activeCloud));
    if (activeFilter !== 'all') filtered = filtered.filter(d => d.category === activeFilter);
    if (activeSubcategory) filtered = filtered.filter(d => d.subcategory === activeSubcategory);
    if (activePersonas.length) filtered = filtered.filter(d => d.personas && activePersonas.some(p => d.personas.includes(p)));
    if (activeJtbds.length) filtered = filtered.filter(d => d.jtbd && activeJtbds.some(j => d.jtbd.includes(j)));
    if (activeTag) filtered = filtered.filter(d => d.tags && d.tags.includes(activeTag));

    const query = searchInput.value.trim().toLowerCase();
    if (query) {
        filtered = filtered.filter(d =>
            d.title.toLowerCase().includes(query) ||
            d.author.toLowerCase().includes(query) ||
            (d.description && d.description.toLowerCase().includes(query)) ||
            (d.tags && d.tags.some(t => t.toLowerCase().includes(query)))
        );
    }

    // Deduplicate: show only the latest version per groupId
    const groupLatest = {};
    filtered.forEach(function(d) {
        const gid = d.groupId || slugify(d.title);
        if (!groupLatest[gid] || new Date(d.date || 0) > new Date(groupLatest[gid].date || 0)) {
            groupLatest[gid] = d;
        }
    });
    const groupCounts = {};
    filtered.forEach(function(d) {
        const gid = d.groupId || slugify(d.title);
        groupCounts[gid] = (groupCounts[gid] || 0) + 1;
    });
    let deduped = Object.values(groupLatest);

    // Sort
    if (activeSort === 'az') {
        deduped.sort((a, b) => a.title.localeCompare(b.title));
    } else {
        deduped.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    }


    galleryGrid.replaceChildren();
    if (deduped.length === 0) {
        emptyState.classList.remove('hidden');
        updateEmptyState();
        return;
    }
    emptyState.classList.add('hidden');

    var cols = getComputedStyle(galleryGrid).gridTemplateColumns.split(' ').length || 3;
    const fragment = document.createDocumentFragment();
    deduped.forEach(function(design, i) {
        const versionCount = groupCounts[design.groupId || slugify(design.title)] || 1;
        const card = buildCard(design, versionCount);
        var col = i % cols;
        var row = Math.floor(i / cols);
        var delay = col * 0.1 + row * 0.05;
        card.style.animation = 'cardEnter 0.5s cubic-bezier(.16, 1, .3, 1) ' + delay + 's both';
        fragment.appendChild(card);
    });
    galleryGrid.appendChild(fragment);
}

// ========== Active Filters Bar ==========
function hasActiveFilters() {
    return activeFilter !== 'all' || activeSubcategory || activePersonas.length || activeJtbds.length || activeTag;
}

function updateActiveFiltersBar() {
    var chips = document.getElementById('activeFiltersChips');
    if (!chips) return;
    chips.replaceChildren();

    activePersonas.forEach(function(p) {
        chips.appendChild(makeFilterChip(p, function() {
            activePersonas = activePersonas.filter(function(x) { return x !== p; });
            buildPersonaDropdown();
            render();
        }));
    });
    activeJtbds.forEach(function(j) {
        chips.appendChild(makeFilterChip(j, function() {
            activeJtbds = activeJtbds.filter(function(x) { return x !== j; });
            buildJtbdDropdown();
            render();
        }));
    });
    if (activeTag) {
        var surfaceNames = { 'web': 'Desktop', 'mobile': 'Mobile', 'tablet': 'Tablet', 'slack': 'Slack' };
        var tagLabel = surfaceNames[activeTag.toLowerCase()] || activeTag;
        chips.appendChild(makeFilterChip(tagLabel, function() {
            activeTag = null;
            updateActiveTagPill();
            render();
        }));
    }

    updateSecondaryBar();
}

function makeFilterChip(value, onRemove) {
    var chip = createElement('span', { className: 'filter-chip' });
    chip.appendChild(document.createTextNode(value));
    var dismiss = createElement('button', { className: 'filter-chip-dismiss', innerHTML: '&times;' });
    dismiss.addEventListener('click', onRemove);
    chip.appendChild(dismiss);
    return chip;
}

function clearAllFilters() {
    activeCloud = 'all';
    activeFilter = 'all';
    activeSubcategory = null;
    activePersonas = [];
    activeJtbds = [];
    activeTag = null;
    searchInput.value = '';
    updateReleaseLabel();
    updateSubfilterBar();
    buildFilterPopover();
    updateActiveTagPill();
    render();
}

// ========== Enhanced Empty State ==========
function updateEmptyState() {
    var title = document.getElementById('emptyStateTitle');
    var msg = document.getElementById('emptyStateMsg');
    var clearBtn = document.getElementById('emptyStateClear');
    var addBtn = document.getElementById('emptyStateAdd');
    if (!title || !msg || !clearBtn) return;

    var hasFilters = hasActiveFilters() || searchInput.value.trim();
    if (hasFilters) {
        title.textContent = 'No designs match your current filters';
        msg.innerHTML = 'Try removing some filters or broadening your search.';
        clearBtn.hidden = false;
        if (addBtn) addBtn.hidden = true;
    } else {
        title.textContent = 'No designs yet';
        msg.innerHTML = 'Add your team\'s first design to the gallery.';
        clearBtn.hidden = true;
        if (addBtn) addBtn.hidden = false;
    }
}

// ========== Modal ==========
function openModal() {
    editingDesignId = null;
    document.querySelector('.modal-header h2').textContent = 'New Gallery Item';
    document.querySelector('#uploadForm .btn-primary').textContent = 'Add to Gallery';
    modalOverlay.classList.add('open');
    document.getElementById('designTitle').focus();
}

function closeModal() {
    modalOverlay.classList.remove('open');
    uploadForm.reset();
    pendingImages = [];
    renderImageThumbs();
    dropZone.style.display = '';
    editingDesignId = null;
    document.querySelector('.modal-header h2').textContent = 'New Gallery Item';
    document.querySelector('#uploadForm .btn-primary').textContent = 'Add to Gallery';
    // Reset visibility toggle to Private
    document.querySelectorAll('.vis-btn').forEach(function(b) { b.classList.toggle('active', b.dataset.value === 'public'); });
    const sug = document.getElementById('tagSuggestions');
    if (sug) sug.replaceChildren();
    // Reset cloud chips
    selectedClouds = [];
    renderCloudChips();
    renderCloudDropdown();
}

function openModalForEdit(designId) {
    const design = getDesigns().find(d => d.id === designId);
    if (!design) return;

    editingDesignId = designId;
    document.querySelector('.modal-header h2').textContent = 'Edit Details';
    document.querySelector('#uploadForm .btn-primary').textContent = 'Save Changes';

    // Pre-fill text fields
    document.getElementById('designTitle').value = design.title || '';
    document.getElementById('designAuthor').value = design.author || '';
    document.getElementById('designSubcategory').value = design.subcategory || '';
    document.getElementById('designDescription').value = design.description || '';
    document.getElementById('designTags').value = (design.tags || []).join(', ');

    // Pre-fill cloud chips
    selectedClouds = [...getDesignClouds(design)];
    renderCloudChips();
    renderCloudDropdown();
    document.getElementById('designCategory').value = design.category || 'release';
    document.getElementById('designSize').value = design.size || '';

    // Pre-fill design health
    document.getElementById('designConfidence').value = design.confidence || '';
    document.getElementById('designCallouts').value = design.callouts || '';
    document.getElementById('designValidation').value = design.validation || '';

    // Pre-fill contributors
    document.getElementById('designTeamDesign').value = (design.team && design.team.design) || '';
    document.getElementById('designTeamPm').value = (design.team && design.team.pm) || '';
    document.getElementById('designTeamEng').value = (design.team && design.team.eng) || '';
    document.getElementById('designTeamCx').value = (design.team && design.team.cx) || '';
    document.getElementById('designTeamResearch').value = (design.team && design.team.research) || '';
    document.getElementById('designTeamContent').value = (design.team && design.team.content) || '';

    // Pre-fill visibility
    var vis = design.visibility || 'private';
    document.querySelectorAll('.vis-btn').forEach(function(b) { b.classList.toggle('active', b.dataset.value === vis); });

    // Pre-fill links
    const linkMap = { prd: 'designPrd', figma: 'designFigma', prototype: 'designPrototype', deck: 'designDeck', video: 'designVideo', v2mom: 'designV2mom', slack: 'designSlack' };
    for (const [type, inputId] of Object.entries(linkMap)) {
        const match = (design.links || []).find(l => l.type === type);
        document.getElementById(inputId).value = match ? match.url : '';
    }

    // Pre-fill images
    const existingImages = design.images || (design.image ? [design.image] : []);
    pendingImages = [...existingImages];
    renderImageThumbs();

    modalOverlay.classList.add('open');
    document.getElementById('designTitle').focus();
    updateTagSuggestions();
}

// Visibility toggle
document.getElementById('visibilityToggle').addEventListener('click', function(e) {
    var btn = e.target.closest('.vis-btn');
    if (!btn) return;
    this.querySelectorAll('.vis-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
});

document.getElementById('uploadBtn').addEventListener('click', openModal);
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (document.querySelector('.lightbox-overlay')) return;
        var roster = document.querySelector('.roster-overlay');
        if (roster) { roster.remove(); return; }
        if (modalOverlay.classList.contains('open')) { closeModal(); return; }
        if (!detailView.hidden) { navigateTo(null); return; }
        if (activeCloud !== 'all') { transitionToHome(); return; }
    }
    if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var tag = document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (!modalOverlay.classList.contains('open')) {
            e.preventDefault();
            openModal();
        }
    }
});

// ========== Image Upload (multi) ==========
function isVideoSrc(src) {
    if (src.startsWith('data:video/')) return true;
    var videoExts = ['.mp4', '.webm', '.mov', '.ogg'];
    return videoExts.some(function(ext) { return src.toLowerCase().endsWith(ext); });
}

function renderImageThumbs() {
    imageThumbs.replaceChildren();
    pendingImages.forEach((src, i) => {
        const thumb = createElement('div', { className: 'image-thumb' });
        thumb.setAttribute('draggable', 'true');
        thumb.dataset.idx = i;

        thumb.addEventListener('dragstart', function(e) {
            thumb.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(i));
        });
        thumb.addEventListener('dragend', function() {
            thumb.classList.remove('dragging');
            imageThumbs.querySelectorAll('.image-thumb').forEach(function(t) { t.classList.remove('drag-over-left', 'drag-over-right'); });
        });
        thumb.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            var rect = thumb.getBoundingClientRect();
            var mid = rect.left + rect.width / 2;
            thumb.classList.toggle('drag-over-left', e.clientX < mid);
            thumb.classList.toggle('drag-over-right', e.clientX >= mid);
        });
        thumb.addEventListener('dragleave', function() {
            thumb.classList.remove('drag-over-left', 'drag-over-right');
        });
        thumb.addEventListener('drop', function(e) {
            e.preventDefault();
            thumb.classList.remove('drag-over-left', 'drag-over-right');
            var fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
            var toIdx = parseInt(thumb.dataset.idx, 10);
            if (fromIdx === toIdx) return;
            var rect = thumb.getBoundingClientRect();
            var mid = rect.left + rect.width / 2;
            if (e.clientX >= mid && toIdx < pendingImages.length - 1) toIdx++;
            var item = pendingImages.splice(fromIdx, 1)[0];
            if (fromIdx < toIdx) toIdx--;
            pendingImages.splice(toIdx, 0, item);
            renderImageThumbs();
        });

        if (isVideoSrc(src)) {
            const vid = createElement('video', { src, muted: true });
            vid.addEventListener('loadeddata', function() { vid.currentTime = 1; });
            thumb.appendChild(vid);
            thumb.appendChild(createElement('span', { className: 'image-thumb-badge', textContent: 'Video' }));
        } else {
            thumb.appendChild(createElement('img', { src, alt: 'Image ' + (i + 1) }));
            if (i === 0 && pendingImages.length > 1) {
                thumb.appendChild(createElement('span', { className: 'image-thumb-badge', textContent: 'Cover' }));
            }
        }
        const removeBtn = createElement('button', { className: 'image-thumb-remove', type: 'button', innerHTML: '&times;' });
        removeBtn.addEventListener('click', () => { pendingImages.splice(i, 1); renderImageThumbs(); });
        thumb.appendChild(removeBtn);
        imageThumbs.appendChild(thumb);
    });
}

function handleFiles(files) {
    for (const file of files) {
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) continue;
        if (file.size > 4 * 1024 * 1024) {
            alert('File "' + file.name + '" is too large (' + Math.round(file.size / 1024 / 1024) + ' MB). Max size is 4 MB for local storage. Use a link field instead for large videos.');
            continue;
        }
        const reader = new FileReader();
        reader.onload = (e) => { pendingImages.push(e.target.result); renderImageThumbs(); };
        reader.readAsDataURL(file);
    }
}

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', () => { dropZone.classList.remove('drag-over'); });
dropZone.addEventListener('drop', (e) => {
    e.preventDefault(); dropZone.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
});
fileInput.addEventListener('change', () => { handleFiles(fileInput.files); fileInput.value = ''; });

// ========== Form Submit ==========
uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!pendingImages.length) { dropZone.style.borderColor = '#ef4444'; setTimeout(() => dropZone.style.borderColor = '', 1500); return; }

    const formData = {
        title: document.getElementById('designTitle').value.trim(),
        author: document.getElementById('designAuthor').value.trim(),
        cloud: selectedClouds[0] || 'field-service',
        clouds: selectedClouds.length > 1 ? [...selectedClouds] : undefined,
        category: document.getElementById('designCategory').value,
        subcategory: document.getElementById('designSubcategory').value.trim(),
        description: document.getElementById('designDescription').value.trim(),
        image: pendingImages[0],
        images: [...pendingImages],
        size: document.getElementById('designSize').value || null,
        visibility: document.querySelector('.vis-btn.active') ? document.querySelector('.vis-btn.active').dataset.value : 'private',
        links: buildLinksFromForm(),
        tags: document.getElementById('designTags').value.trim()
            ? document.getElementById('designTags').value.split(',').map(t => t.trim()).filter(Boolean)
            : [],
        confidence: document.getElementById('designConfidence').value || null,
        callouts: document.getElementById('designCallouts').value.trim(),
        validation: document.getElementById('designValidation').value.trim(),
        team: (document.getElementById('designTeamDesign').value.trim() || document.getElementById('designTeamPm').value.trim() || document.getElementById('designTeamEng').value.trim() || document.getElementById('designTeamCx').value.trim() || document.getElementById('designTeamResearch').value.trim() || document.getElementById('designTeamContent').value.trim())
            ? { design: document.getElementById('designTeamDesign').value.trim(), pm: document.getElementById('designTeamPm').value.trim(), eng: document.getElementById('designTeamEng').value.trim(), cx: document.getElementById('designTeamCx').value.trim(), research: document.getElementById('designTeamResearch').value.trim(), content: document.getElementById('designTeamContent').value.trim() }
            : null
    };

    const allDesigns = getDesigns();

    if (editingDesignId !== null) {
        const idx = allDesigns.findIndex(d => d.id === editingDesignId);
        if (idx !== -1) {
            allDesigns[idx] = { ...allDesigns[idx], ...formData, date: new Date().toISOString(), _userEdited: true };
        }
        saveDesigns(allDesigns);
        const savedId = editingDesignId;
        closeModal();
        showDetail(savedId);
    } else {
        // Check for duplicate title
        const existing = allDesigns.find(function(d) {
            return d.title.toLowerCase() === formData.title.toLowerCase();
        });

        if (existing) {
            showDuplicatePrompt(existing, formData, allDesigns);
        } else {
            const design = {
                id: Date.now(),
                ...formData,
                groupId: slugify(formData.title),
                versionLabel: formData.subcategory ? 'Release ' + formData.subcategory : '',
                date: new Date().toISOString(),
                personas: [],
                jtbd: [],
                confidence: null, team: null, callouts: '', validation: '', trust: ''
            };
            allDesigns.unshift(design);
            saveDesigns(allDesigns);
            closeModal(); render();
        }
    }
});

function showDuplicatePrompt(existing, formData, allDesigns) {
    const overlay = createElement('div', { className: 'duplicate-overlay' });
    const dialog = createElement('div', { className: 'duplicate-dialog' });

    var iconWrap = createElement('div', { className: 'duplicate-icon' });
    iconWrap.innerHTML = '<svg width="48" height="48" viewBox="0 0 48 48" fill="none">'
        + '<rect x="8" y="12" width="24" height="28" rx="4" fill="#FFF3CD" stroke="#F59E0B" stroke-width="2"/>'
        + '<rect x="16" y="8" width="24" height="28" rx="4" fill="#FEF9C3" stroke="#F59E0B" stroke-width="2"/>'
        + '<path d="M24 18v6M24 28v0" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/>'
        + '<circle cx="24" cy="28" r="1.25" fill="#D97706"/>'
        + '</svg>';
    dialog.appendChild(iconWrap);
    dialog.appendChild(createElement('h3', { className: 'duplicate-title', textContent: 'A design with this title already exists' }));
    dialog.appendChild(createElement('p', { className: 'duplicate-desc', textContent: '"' + existing.title + '" — ' + (existing.versionLabel || existing.subcategory || 'no version') }));

    const actions = createElement('div', { className: 'duplicate-actions' });

    const versionBtn = createElement('button', { className: 'duplicate-btn duplicate-btn-primary' });
    versionBtn.innerHTML = '<strong>Add as new version</strong><span>Links to the existing design as a new release</span>';
    versionBtn.addEventListener('click', function() {
        const versionLabel = formData.subcategory ? 'Release ' + formData.subcategory : 'Version ' + (getVersions(existing.groupId || slugify(existing.title)).length + 1);
        const design = {
            id: Date.now(),
            ...formData,
            groupId: existing.groupId || slugify(existing.title),
            versionLabel: versionLabel,
            date: new Date().toISOString(),
            personas: existing.personas || [],
            jtbd: existing.jtbd || [],
            confidence: null, team: null, callouts: '', validation: '', trust: ''
        };
        // Ensure existing also has groupId
        const existIdx = allDesigns.findIndex(function(d) { return d.id === existing.id; });
        if (existIdx !== -1 && !allDesigns[existIdx].groupId) {
            allDesigns[existIdx].groupId = slugify(existing.title);
            if (!allDesigns[existIdx].versionLabel) {
                allDesigns[existIdx].versionLabel = allDesigns[existIdx].subcategory ? 'Release ' + allDesigns[existIdx].subcategory : 'Version 1';
            }
        }
        allDesigns.unshift(design);
        saveDesigns(allDesigns);
        overlay.remove();
        closeModal(); showDetail(design.id);
    });

    const updateBtn = createElement('button', { className: 'duplicate-btn' });
    updateBtn.innerHTML = '<strong>Update existing</strong><span>Opens the existing entry for editing</span>';
    updateBtn.addEventListener('click', function() {
        overlay.remove();
        closeModal();
        openModalForEdit(existing.id);
    });

    const separateBtn = createElement('button', { className: 'duplicate-btn' });
    separateBtn.innerHTML = '<strong>Save as separate</strong><span>Creates an independent entry, no link</span>';
    separateBtn.addEventListener('click', function() {
        const design = {
            id: Date.now(),
            ...formData,
            groupId: slugify(formData.title) + '-' + Date.now(),
            versionLabel: formData.subcategory ? 'Release ' + formData.subcategory : '',
            date: new Date().toISOString(),
            personas: [],
            jtbd: [],
            confidence: null, team: null, callouts: '', validation: '', trust: ''
        };
        allDesigns.unshift(design);
        saveDesigns(allDesigns);
        overlay.remove();
        closeModal(); render();
    });

    const cancelBtn = createElement('button', { className: 'duplicate-btn duplicate-btn-cancel', textContent: 'Cancel' });
    cancelBtn.addEventListener('click', function() { overlay.remove(); });

    actions.appendChild(versionBtn);
    actions.appendChild(updateBtn);
    actions.appendChild(separateBtn);
    actions.appendChild(cancelBtn);
    dialog.appendChild(actions);
    overlay.appendChild(dialog);
    overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
}

// Tag suggestion triggers
document.getElementById('designTitle').addEventListener('input', updateTagSuggestions);
document.getElementById('designDescription').addEventListener('input', updateTagSuggestions);
document.getElementById('designTags').addEventListener('input', updateTagSuggestions);

// ========== Cloud Transition ==========
var isTransitioning = false;

function animateCardsOut() {
    var cards = galleryGrid.children;
    if (!cards.length) return;
    var cols = getComputedStyle(galleryGrid).gridTemplateColumns.split(' ').length || 3;
    for (var i = 0; i < cards.length; i++) {
        var col = i % cols;
        var row = Math.floor(i / cols);
        var delay = col * 0.06 + row * 0.03;
        cards[i].style.animation = 'cardExit 0.35s ease ' + delay + 's forwards';
    }
}

function transitionToCloud(cloudId, originEl) {
    if (isTransitioning) return;
    var cloud = CLOUDS[cloudId];
    if (!cloud) { setCloudFilter(cloudId); return; }

    isTransitioning = true;
    animateCardsOut();
    var bannerRect = cloudBanner.getBoundingClientRect();
    var originRect = originEl.getBoundingClientRect();

    var cx = originRect.left + originRect.width / 2 - bannerRect.left;
    var cy = originRect.top + originRect.height / 2 - bannerRect.top;

    var maxDist = Math.sqrt(
        Math.max(cx, bannerRect.width - cx) ** 2 +
        Math.max(cy, bannerRect.height - cy) ** 2
    );

    // Insert color burst BEHIND content (z-index 0.5 — between bg and inner)
    var burst = document.createElement('div');
    burst.className = 'cloud-transition-burst';
    burst.style.left = cx + 'px';
    burst.style.top = cy + 'px';
    burst.style.background = 'linear-gradient(135deg, color-mix(in srgb, ' + cloud.color + ' 85%, #000) 0%, color-mix(in srgb, ' + cloud.color + ' 40%, #111) 100%)';
    burst.style.setProperty('--burst-radius', maxDist + 'px');
    cloudBanner.appendChild(burst);

    // Fade out hero content on top of the expanding color
    var heroInner = cloudBanner.querySelector('.hero-inner');
    if (heroInner) heroInner.classList.add('hero-exit');

    // Once burst has filled and old content faded, swap
    setTimeout(function() {
        // Set banner bg so there's no bare frame during rebuild
        cloudBanner.style.background = 'linear-gradient(135deg, color-mix(in srgb, ' + cloud.color + ' 85%, #000) 0%, color-mix(in srgb, ' + cloud.color + ' 40%, #111) 100%)';

        if (burst.parentNode) burst.parentNode.removeChild(burst);

        activeCloud = cloudId;
        updateBreadcrumb();
        updateCloudBanner();
        render();

        // Re-insert burst on top so it covers the seam, then dissolve it
        cloudBanner.appendChild(burst);
        burst.style.zIndex = '3';

        var newInner = cloudBanner.querySelector('.cloud-banner-inner');
        if (newInner) {
            var children = newInner.children;
            for (var i = 0; i < children.length; i++) {
                children[i].classList.add('cloud-enter-child');
                children[i].style.animationDelay = (i * 0.08) + 's';
            }
        }

        requestAnimationFrame(function() {
            burst.classList.add('burst-fade');
            burst.addEventListener('animationend', function() {
                if (burst.parentNode) burst.parentNode.removeChild(burst);
                cloudBanner.style.background = '';
                isTransitioning = false;
            });
        });
    }, 850);
}

function transitionToHome() {
    if (isTransitioning) return;
    if (activeCloud === 'all') return;

    isTransitioning = true;
    animateCardsOut();

    var cloud = CLOUDS[activeCloud];
    var teamGrad = cloud ? 'linear-gradient(135deg, color-mix(in srgb, ' + cloud.color + ' 85%, #000) 0%, color-mix(in srgb, ' + cloud.color + ' 40%, #111) 100%)' : '';
    var bannerRect = cloudBanner.getBoundingClientRect();
    var maxDist = Math.sqrt(bannerRect.width ** 2 + bannerRect.height ** 2);

    // Immediately cover banner with team color, then swap home content underneath
    cloudBanner.style.background = '';
    activeCloud = 'all';
    updateBreadcrumb();
    updateCloudBanner();
    render();

    // Find the matching cloud button on the home hero as the collapse target
    var newBannerRect = cloudBanner.getBoundingClientRect();
    var heroButtons = cloudBanner.querySelectorAll('.hero-cloud-btn');
    var targetCx = newBannerRect.width / 2;
    var targetCy = newBannerRect.height / 2;
    heroButtons.forEach(function(btn) {
        if (btn.title === (cloud && cloud.label)) {
            var btnRect = btn.getBoundingClientRect();
            targetCx = btnRect.left + btnRect.width / 2 - newBannerRect.left;
            targetCy = btnRect.top + btnRect.height / 2 - newBannerRect.top;
        }
    });
    var targetMaxDist = Math.sqrt(
        Math.max(targetCx, newBannerRect.width - targetCx) ** 2 +
        Math.max(targetCy, newBannerRect.height - targetCy) ** 2
    );

    // Place team-colored circle on top fully expanded, then collapse toward the cloud button
    var burst = document.createElement('div');
    burst.className = 'cloud-transition-burst';
    burst.style.left = targetCx + 'px';
    burst.style.top = targetCy + 'px';
    burst.style.background = teamGrad;
    burst.style.setProperty('--burst-radius', targetMaxDist + 'px');
    burst.style.zIndex = '3';
    burst.style.width = 'calc(var(--burst-radius) * 2.5)';
    burst.style.height = 'calc(var(--burst-radius) * 2.5)';
    burst.style.marginLeft = 'calc(var(--burst-radius) * -1.25)';
    burst.style.marginTop = 'calc(var(--burst-radius) * -1.25)';
    burst.style.animation = 'none';
    cloudBanner.appendChild(burst);

    requestAnimationFrame(function() {
        burst.classList.add('burst-collapse');
        burst.addEventListener('animationend', function() {
            if (burst.parentNode) burst.parentNode.removeChild(burst);
            isTransitioning = false;
        });
    });
}

// ========== Filter Helpers ==========
function setCloudFilter(cloudId) {
    activeCloud = cloudId;
    updateBreadcrumb();
    render();
}

function setCategoryFilter(category) {
    activeFilter = category;
    activeSubcategory = null;
    updateReleaseLabel();
    updateSubfilterBar();
    render();
}


function updateSecondaryBar() {
    var bar = document.getElementById('filterSecondaryBar');
    if (!bar) return;
    var hasChips = activePersonas.length || activeJtbds.length || activeTag;
    bar.hidden = !hasChips;
}

function updateSubfilterBar() {
    updateSecondaryBar();
}

// ========== Logo / Gallery Link ==========
document.getElementById('logoLink').addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!detailView.hidden) {
        activeCloud = 'all';
        activeSubcategory = null;
        history.pushState(null, '', window.location.pathname);
        showGallery();
        render();
    } else if (activeCloud !== 'all') {
        transitionToHome();
    }
});

// ========== Release Button Label ==========
function updateReleaseLabel() {
    var releaseBtn = document.querySelector('.filter-popover-cat-btn[data-filter="release"]');
    if (releaseBtn) releaseBtn.textContent = activeSubcategory ? 'Release | ' + activeSubcategory : 'Release';
}

// ========== Profile Menu ==========
const profileBtn = document.getElementById('profileBtn');
const profileDropdown = document.getElementById('profileDropdown');
profileBtn.addEventListener('click', () => {
    profileDropdown.classList.toggle('open');
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.profile-menu')) profileDropdown.classList.remove('open');
});


// ========== Search ==========
searchInput.addEventListener('input', render);

// ========== Sort Dropdown ==========
(function() {
    var trigger = document.getElementById('sortTrigger');
    var dropdown = document.getElementById('sortDropdown');
    if (!trigger || !dropdown) return;

    trigger.addEventListener('click', function(e) {
        e.stopPropagation();
        document.getElementById('filterPopover').classList.remove('open');
        dropdown.classList.toggle('open');
    });

    dropdown.querySelectorAll('.sort-option').forEach(function(opt) {
        opt.addEventListener('click', function() {
            dropdown.querySelectorAll('.sort-option').forEach(function(o) { o.classList.remove('active'); });
            opt.classList.add('active');
            activeSort = opt.dataset.sort;
            dropdown.classList.remove('open');
            render();
        });
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('#sortSelector')) dropdown.classList.remove('open');
    });

    // Restore active sort on load
    var activeOpt = dropdown.querySelector('.sort-option[data-sort="' + activeSort + '"]');
    if (activeOpt) {
        dropdown.querySelectorAll('.sort-option').forEach(function(o) { o.classList.remove('active'); });
        activeOpt.classList.add('active');
    }
})();

// ========== Active Filters: Clear All ==========
document.getElementById('emptyStateClear').addEventListener('click', clearAllFilters);

// ========== Cloud Chip Input ==========
var selectedClouds = [];
const cloudChipInput = document.getElementById('cloudChipInput');
const cloudChipsEl = document.getElementById('cloudChips');
const cloudChipSearch = document.getElementById('cloudChipSearch');
const cloudChipDropdown = document.getElementById('cloudChipDropdown');

function renderCloudChips() {
    cloudChipsEl.replaceChildren();
    selectedClouds.forEach(function(cid, idx) {
        const ci = CLOUDS[cid];
        if (!ci) return;
        const chip = createElement('span', { className: 'cloud-chip' });
        chip.style.background = ci.color;
        chip.style.color = '#fff';
        if (ci.icon) {
            chip.appendChild(createElement('img', { className: 'cloud-chip-icon', src: ci.icon, alt: '' }));
        }
        chip.appendChild(document.createTextNode(ci.label));
        const x = createElement('span', { className: 'cloud-chip-x', textContent: '×' });
        x.addEventListener('click', function(e) {
            e.stopPropagation();
            selectedClouds.splice(idx, 1);
            renderCloudChips();
            renderCloudDropdown();
        });
        chip.appendChild(x);
        cloudChipsEl.appendChild(chip);
    });
}

function renderCloudDropdown() {
    cloudChipDropdown.replaceChildren();
    const query = cloudChipSearch.value.trim().toLowerCase();
    Object.entries(CLOUDS).forEach(function([id, info]) {
        if (selectedClouds.includes(id)) return;
        if (query && !info.label.toLowerCase().includes(query)) return;
        const opt = createElement('div', { className: 'cloud-chip-option' });
        if (info.icon) opt.appendChild(createElement('img', { src: info.icon, alt: '' }));
        opt.appendChild(document.createTextNode(info.label));
        opt.addEventListener('click', function() {
            selectedClouds.push(id);
            cloudChipSearch.value = '';
            renderCloudChips();
            renderCloudDropdown();
            cloudChipDropdown.classList.remove('open');
        });
        cloudChipDropdown.appendChild(opt);
    });
}

cloudChipSearch.addEventListener('focus', function() {
    renderCloudDropdown();
    cloudChipDropdown.classList.add('open');
});
cloudChipSearch.addEventListener('input', function() {
    renderCloudDropdown();
    cloudChipDropdown.classList.add('open');
});
document.addEventListener('click', function(e) {
    if (!cloudChipInput.contains(e.target)) cloudChipDropdown.classList.remove('open');
});
cloudChipSearch.addEventListener('keydown', function(e) {
    if (e.key === 'Backspace' && !cloudChipSearch.value && selectedClouds.length) {
        selectedClouds.pop();
        renderCloudChips();
        renderCloudDropdown();
    }
});

renderCloudChips();
renderCloudDropdown();

// ========== Theme Toggle ==========
const themeToggle = document.getElementById('themeToggle');
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gallery-theme', theme);
}
themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
});
// Restore saved theme
const savedTheme = localStorage.getItem('gallery-theme');
if (savedTheme === 'dark') applyTheme('dark');

// ========== Init ==========
if (activeFilter !== 'all') {
    updateReleaseLabel();
    updateSubfilterBar();
}
buildFilterPopover();
updateActiveTagPill();
updateBreadcrumb();
render();
handleRoute();

// ========== Welcome Overlay ==========
(function() {
    const WELCOME_KEY = 'gallery-welcome-dismissed';
    const overlay = document.getElementById('welcomeOverlay');
    const enterBtn = document.getElementById('welcomeEnter');
    const aboutBtn = document.getElementById('welcomeAboutBtn');
    const lastUpdate = document.getElementById('welcomeLastUpdate');

    var now = new Date();
    lastUpdate.textContent = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' at ' + now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    function dismiss() {
        overlay.classList.add('dismissing');
        localStorage.setItem(WELCOME_KEY, '1');
        setTimeout(() => {
            overlay.classList.add('hidden');
            overlay.style.opacity = '';
            overlay.style.display = 'none';
        }, 450);
        setTimeout(() => {
            aboutBtn.classList.add('visible');
        }, 1200);
    }

    function show() {
        aboutBtn.classList.remove('visible');
        overlay.style.display = 'flex';
        overlay.classList.remove('hidden', 'dismissing');
        overlay.offsetHeight;
        overlay.style.opacity = '1';
    }

    enterBtn.addEventListener('click', dismiss);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) dismiss();
    });
    aboutBtn.addEventListener('click', function(e) {
        if (overlay.style.display !== 'none') {
            e.preventDefault();
            show();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.style.display !== 'none') dismiss();
    });

    document.getElementById('aboutPrototypeBtn').addEventListener('click', function(e) {
        e.preventDefault();
        profileDropdown.classList.remove('open');
        show();
    });

    if (localStorage.getItem(WELCOME_KEY)) {
        overlay.style.display = 'none';
        aboutBtn.classList.add('visible');
    }
})();

// ========== Discovery Hero (alternate home view) ==========
(function() {
    var discoveryHero = document.getElementById('discoveryHero');
    var browseStrip = document.getElementById('browseStrip');
    var browseViewDiscover = document.getElementById('browseViewDiscover');
    var browseViewTeams = document.getElementById('browseViewTeams');
    var sentence = document.getElementById('discoverySentence');
    var shuffleBtn = document.getElementById('discoveryShuffle');
    var slotPersona = document.getElementById('discoverySlotPersona');
    var slotTask = document.getElementById('discoverySlotTask');
    var slotSurface = document.getElementById('discoverySlotSurface');
    var resultCount = document.getElementById('discoveryResultCount');
    var searchBtn = document.getElementById('discoverySearchBtn');

    if (!discoveryHero || !browseViewDiscover || !browseViewTeams) return;

    // Surface-to-tag mapping
    var surfaceToTag = { 'Desktop': 'Web', 'Mobile': 'Mobile', 'Tablet': 'Tablet', 'Slack': 'Slack' };
    var tagToSurface = { 'web': 'Desktop', 'mobile': 'Mobile', 'ios': 'Mobile', 'tablet': 'Tablet', 'slack': 'Slack' };

    // Build unique facet values from SEED_DATA
    var allPersonas = [];
    var allTasks = [];
    var surfaceSet = new Set(['Desktop', 'Mobile', 'Tablet', 'Slack']);
    SEED_DATA.forEach(function(d) {
        if (d.personas) d.personas.forEach(function(p) { if (allPersonas.indexOf(p) === -1) allPersonas.push(p); });
        if (d.jtbd) d.jtbd.forEach(function(j) { if (allTasks.indexOf(j) === -1) allTasks.push(j); });
    });
    allPersonas.sort();
    allTasks.sort();
    var allSurfaces = Array.from(surfaceSet).sort();

    // Local sentence state (preview only — doesn't affect gallery until committed)
    var selected = { persona: null, task: null, surface: null };

    function syncSlotsFromFilters() {
        selected.persona = activePersonas.length ? activePersonas[0] : null;
        selected.task = activeJtbds.length ? activeJtbds[0] : null;
        selected.surface = activeTag ? (tagToSurface[activeTag.toLowerCase()] || null) : null;
        updateSlotDisplay();
    }

    function pluralize(name) {
        if (!name) return name;
        if (name.endsWith('s') || name.endsWith('x')) return name;
        if (name.endsWith('ch')) return name + 'es';
        return name + 's';
    }

    function getTaskLabel() {
        if (selected.task) return selected.task;
        if (selected.persona) return 'Does Any Task';
        return 'Does Any Task';
    }

    function getPersonaLabel() {
        if (selected.persona) return pluralize(selected.persona);
        if (selected.task || selected.surface) return 'People';
        return 'Anyone';
    }

    function updateSlotDisplay() {
        slotPersona.textContent = getPersonaLabel();
        slotTask.textContent = getTaskLabel();
        slotSurface.textContent = selected.surface || 'Any Surface';

        discoveryHero.querySelectorAll('.discovery-slot').forEach(function(slot) {
            var facet = slot.getAttribute('data-facet');
            slot.classList.toggle('locked', !!selected[facet]);
        });

        updateResultCount();
    }

    function getMatchCount() {
        var p = selected.persona;
        var t = selected.task;
        var s = selected.surface;
        var count = 0;
        SEED_DATA.forEach(function(d) {
            var matchP = !p || (d.personas && d.personas.indexOf(p) !== -1);
            var matchT = !t || (d.jtbd && d.jtbd.indexOf(t) !== -1);
            var matchS = !s || getSurfaceFromDesign(d).indexOf(s) !== -1;
            if (matchP && matchT && matchS) count++;
        });
        return count;
    }

    function updateResultCount() {
        resultCount.textContent = getMatchCount();
    }

    // Commit sentence selections to gallery filters
    function commitFilters() {
        activePersonas = selected.persona ? [selected.persona] : [];
        activeJtbds = selected.task ? [selected.task] : [];
        activeTag = selected.surface ? (surfaceToTag[selected.surface] || null) : null;
        render();
    }

    // Cycling combos (display-only preview)
    var combos = [
        { persona: 'Dispatcher', task: 'Schedule & Dispatch Work', surface: 'Desktop' },
        { persona: 'Field Technician', task: 'Complete Work in the Field', surface: 'Mobile' },
        { persona: 'Admin', task: 'Configure & Set Up', surface: 'Desktop' },
        { persona: 'Sales Rep', task: 'Forecast Revenue', surface: 'Desktop' },
        { persona: 'Service Agent', task: 'Resolve Cases', surface: 'Slack' }
    ];
    var currentIndex = 0;
    var cycleTimer = null;
    var isPaused = false;

    function cycleTo(index) {
        currentIndex = index % combos.length;
        var combo = combos[currentIndex];
        sentence.classList.add('fading');
        setTimeout(function() {
            selected.persona = combo.persona;
            selected.task = combo.task;
            selected.surface = combo.surface;
            discoveryHero.querySelectorAll('.discovery-slot').forEach(function(s) { s.classList.remove('locked'); });
            updateSlotDisplay();
            sentence.classList.remove('fading');
        }, 350);
    }

    function startCycle() {
        stopCycle();
        cycleTimer = setInterval(function() {
            if (!isPaused) cycleTo(currentIndex + 1);
        }, 4000);
    }

    function stopCycle() {
        if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; }
    }

    function shuffle() {
        var next;
        do { next = Math.floor(Math.random() * combos.length); } while (next === currentIndex && combos.length > 1);
        cycleTo(next);
        startCycle();
    }

    // Dropdown popover
    var activePopover = null;
    var activePopoverSlot = null;

    function closePopover() {
        if (activePopover) {
            activePopover.remove();
            activePopover = null;
        }
        if (activePopoverSlot) {
            activePopoverSlot.classList.remove('popover-open');
            activePopoverSlot = null;
        }
    }

    function getSurfaceFromDesign(d) {
        if (!d.tags) return [];
        var surfaces = [];
        d.tags.forEach(function(t) {
            var tl = t.toLowerCase();
            if (tl === 'web' || tl === 'scheduling' || tl === 'gantt') { if (surfaces.indexOf('Desktop') === -1) surfaces.push('Desktop'); }
            if (tl === 'mobile' || tl === 'ios') { if (surfaces.indexOf('Mobile') === -1) surfaces.push('Mobile'); }
            if (tl === 'slack') { if (surfaces.indexOf('Slack') === -1) surfaces.push('Slack'); }
            if (tl === 'tablet') { if (surfaces.indexOf('Tablet') === -1) surfaces.push('Tablet'); }
        });
        return surfaces;
    }

    function getScopedOptions(facet) {
        var p = selected.persona;
        var t = selected.task;
        var s = selected.surface;

        var matchingDesigns = SEED_DATA.filter(function(d) {
            var matchP = !p || (d.personas && d.personas.indexOf(p) !== -1);
            var matchT = !t || (d.jtbd && d.jtbd.indexOf(t) !== -1);
            var matchS = !s || getSurfaceFromDesign(d).indexOf(s) !== -1;

            if (facet === 'persona') return matchT && matchS;
            if (facet === 'task') return matchP && matchS;
            if (facet === 'surface') return matchP && matchT;
            return true;
        });

        var values = new Set();
        matchingDesigns.forEach(function(d) {
            if (facet === 'persona' && d.personas) d.personas.forEach(function(p) { values.add(p); });
            if (facet === 'task' && d.jtbd) d.jtbd.forEach(function(j) { values.add(j); });
            if (facet === 'surface') getSurfaceFromDesign(d).forEach(function(s) { values.add(s); });
        });
        return Array.from(values).sort();
    }

    function openPopover(slot) {
        closePopover();
        stopCycle();
        isPaused = true;
        slot.classList.add('popover-open');
        activePopoverSlot = slot;

        var facet = slot.getAttribute('data-facet');
        var options = getScopedOptions(facet);
        var currentVal = selected[facet];
        var showSearch = options.length > 6;

        var popover = document.createElement('div');
        popover.className = 'discovery-popover';

        var header = document.createElement('div');
        header.className = 'discovery-popover-header';
        header.textContent = facet.charAt(0).toUpperCase() + facet.slice(1);
        popover.appendChild(header);

        var searchInput = null;
        if (showSearch) {
            searchInput = document.createElement('input');
            searchInput.className = 'discovery-popover-search';
            searchInput.type = 'text';
            searchInput.placeholder = 'Search ' + facet + '...';
            searchInput.addEventListener('click', function(e) { e.stopPropagation(); });
            searchInput.addEventListener('input', function() {
                var query = searchInput.value.toLowerCase();
                list.querySelectorAll('.discovery-popover-item').forEach(function(item) {
                    item.style.display = item.textContent.toLowerCase().indexOf(query) !== -1 ? '' : 'none';
                });
            });
            popover.appendChild(searchInput);
        }

        var list = document.createElement('div');
        list.className = 'discovery-popover-list';

        // "Any" option to clear selection
        var anyItem = document.createElement('button');
        anyItem.className = 'discovery-popover-item discovery-popover-any';
        if (!currentVal) anyItem.classList.add('active');
        anyItem.textContent = 'Any ' + facet;
        anyItem.addEventListener('click', function(e) {
            e.stopPropagation();
            selected[facet] = null;
            updateSlotDisplay();
            closePopover();
        });
        list.appendChild(anyItem);

        options.forEach(function(opt) {
            var item = document.createElement('button');
            item.className = 'discovery-popover-item';
            if (opt === currentVal) item.classList.add('active');
            item.textContent = opt;
            item.addEventListener('click', function(e) {
                e.stopPropagation();
                stopCycle();
                isPaused = true;
                selected[facet] = opt;
                updateSlotDisplay();
                closePopover();
            });
            list.appendChild(item);
        });

        popover.appendChild(list);
        document.body.appendChild(popover);
        activePopover = popover;

        var rect = slot.getBoundingClientRect();
        popover.style.position = 'fixed';
        popover.style.top = (rect.bottom + 10) + 'px';
        popover.style.left = (rect.left + rect.width / 2) + 'px';

        if (searchInput) {
            setTimeout(function() { searchInput.focus(); }, 50);
        }
    }

    // Slot click opens dropdown
    discoveryHero.querySelectorAll('.discovery-slot').forEach(function(slot) {
        slot.addEventListener('click', function(e) {
            e.stopPropagation();
            if (activePopoverSlot === slot) {
                closePopover();
            } else {
                openPopover(slot);
            }
        });
    });

    document.addEventListener('click', function() {
        closePopover();
    });

    // Search button — commit filters and scroll to gallery
    searchBtn.addEventListener('click', function() {
        stopCycle();
        isPaused = true;
        closePopover();
        commitFilters();
        window.scrollTo({ top: discoveryHero.offsetHeight, behavior: 'smooth' });
    });

    // ===== Facet Hero Sections =====
    var personaHero = document.getElementById('personaHero');
    var taskHero = document.getElementById('taskHero');
    var surfaceHero = document.getElementById('surfaceHero');
    var personaHeroGrid = document.getElementById('personaHeroGrid');
    var taskHeroList = document.getElementById('taskHeroList');
    var surfaceHeroGrid = document.getElementById('surfaceHeroGrid');
    var personaHeroSearch = document.getElementById('personaHeroSearch');
    var taskHeroSearch = document.getElementById('taskHeroSearch');

    var personaImages = {
        'Field Technician': 'assets/personas/field-technician.jpg',
        'Admin': 'assets/personas/admin.png',
        'Dispatcher': 'assets/personas/dispatcher.jpg',
        'Service Manager': 'assets/personas/service-manager.jpg',
        'Customer': 'assets/personas/customer.jpg'
    };

    function getPersonaCount(persona) {
        return SEED_DATA.filter(function(d) { return d.personas && d.personas.indexOf(persona) !== -1; }).length;
    }
    function getTaskCount(task) {
        return SEED_DATA.filter(function(d) { return d.jtbd && d.jtbd.indexOf(task) !== -1; }).length;
    }
    function getSurfaceCount(surface) {
        return SEED_DATA.filter(function(d) { return getSurfaceFromDesign(d).indexOf(surface) !== -1; }).length;
    }

    var PERSONA_VISIBLE_COUNT = 5;
    var personaCycleTimer = null;
    var personaCards = [];

    function buildPersonaHero() {
        personaHeroGrid.innerHTML = '';
        personaCards = [];
        var sorted = allPersonas.slice().sort(function(a, b) { return getPersonaCount(b) - getPersonaCount(a); });

        sorted.forEach(function(persona, i) {
            var card = document.createElement('div');
            card.className = 'persona-hero-card persona-card-intro';
            card.style.animationDelay = (i * 100) + 'ms';

            var img = document.createElement('img');
            img.src = personaImages[persona] || 'assets/personas/customer.jpg';
            img.alt = persona;

            var overlay = document.createElement('div');
            overlay.className = 'persona-card-overlay';

            var info = document.createElement('div');
            info.className = 'persona-card-info';
            var count = getPersonaCount(persona);
            info.innerHTML = '<div class="persona-card-name">' + persona + '</div><div class="persona-card-count">' + count + ' design' + (count !== 1 ? 's' : '') + '</div>';

            card.appendChild(img);
            card.appendChild(overlay);
            card.appendChild(info);

            card.addEventListener('click', function() {
                activePersonas = [persona];
                activeJtbds = [];
                activeTag = null;
                render();
                var heroEl = document.getElementById('personaHero');
                window.scrollTo({ top: heroEl.offsetHeight, behavior: 'smooth' });
            });

            personaHeroGrid.appendChild(card);
            personaCards.push(card);

            if (i >= PERSONA_VISIBLE_COUNT) {
                card.classList.add('persona-card-hidden');
            }
        });

        startPersonaCycle();
    }

    function startPersonaCycle() {
        stopPersonaCycle();
        if (personaCards.length <= PERSONA_VISIBLE_COUNT) return;

        personaCycleTimer = setInterval(function() {
            var visibleIndices = [];
            var hiddenIndices = [];
            personaCards.forEach(function(c, i) {
                if (c.classList.contains('persona-card-hidden')) hiddenIndices.push(i);
                else visibleIndices.push(i);
            });
            if (!hiddenIndices.length || !visibleIndices.length) return;

            var swapOut = visibleIndices[Math.floor(Math.random() * visibleIndices.length)];
            var swapIn = hiddenIndices[Math.floor(Math.random() * hiddenIndices.length)];

            personaCards[swapOut].classList.add('persona-card-exiting');
            setTimeout(function() {
                personaCards[swapOut].classList.add('persona-card-hidden');
                personaCards[swapOut].classList.remove('persona-card-exiting');
                personaCards[swapIn].classList.remove('persona-card-hidden');
                personaCards[swapIn].classList.add('persona-card-entering');
                setTimeout(function() {
                    personaCards[swapIn].classList.remove('persona-card-entering');
                }, 400);
            }, 400);
        }, 3000);
    }

    function stopPersonaCycle() {
        if (personaCycleTimer) { clearInterval(personaCycleTimer); personaCycleTimer = null; }
    }

    function buildTaskHero() {
        taskHeroList.innerHTML = '';
        var sorted = allTasks.slice().sort(function(a, b) { return getTaskCount(b) - getTaskCount(a); });

        sorted.forEach(function(task) {
            var row = document.createElement('div');
            row.className = 'task-hero-row';
            var count = getTaskCount(task);
            row.innerHTML = '<span class="task-hero-name">' + task + '</span><span class="task-hero-count">' + count + ' design' + (count !== 1 ? 's' : '') + '</span>';

            row.addEventListener('click', function() {
                activeJtbds = [task];
                activePersonas = [];
                activeTag = null;
                render();
                var heroEl = document.getElementById('taskHero');
                window.scrollTo({ top: heroEl.offsetHeight, behavior: 'smooth' });
            });

            taskHeroList.appendChild(row);
        });
    }

    var surfaceDevices = {
        'Desktop': '<div class="persp-device"><div class="persp-desktop"><div class="persp-ui-lines"><div class="persp-ui-line"></div><div class="persp-ui-line"></div><div class="persp-ui-line"></div><div class="persp-ui-line"></div></div></div></div>',
        'Mobile': '<div class="persp-device"><div class="persp-mobile"><div class="persp-ui-lines" style="top:16px;left:6px;right:6px;bottom:16px"><div class="persp-ui-line"></div><div class="persp-ui-line"></div><div class="persp-ui-line"></div></div></div></div>',
        'Tablet': '<div class="persp-device"><div class="persp-tablet"><div class="persp-ui-lines" style="top:10px;left:10px;right:10px;bottom:10px"><div class="persp-ui-line"></div><div class="persp-ui-line"></div><div class="persp-ui-line"></div></div></div></div>',
        'Slack': '<div class="persp-device"><div class="persp-slack"><svg viewBox="0 0 54 54" fill="none"><path d="M11.3 33.5a4.5 4.5 0 1 1-4.5-4.5h4.5v4.5zm2.3 0a4.5 4.5 0 1 1 9 0v11.2a4.5 4.5 0 1 1-9 0V33.5z" fill="rgba(255,255,255,.3)"/><path d="M18.1 11.3a4.5 4.5 0 1 1 4.5-4.5v4.5h-4.5zm0 2.3a4.5 4.5 0 1 1 0 9H6.8a4.5 4.5 0 1 1 0-9h11.3z" fill="rgba(255,255,255,.3)"/><path d="M40.2 18.1a4.5 4.5 0 1 1 4.5 4.5h-4.5v-4.5zm-2.2 0a4.5 4.5 0 1 1-9 0V6.8a4.5 4.5 0 0 1 9 0v11.3z" fill="rgba(255,255,255,.3)"/><path d="M33.5 40.2a4.5 4.5 0 1 1-4.5 4.5v-4.5h4.5zm0-2.2a4.5 4.5 0 1 1 0-9h11.2a4.5 4.5 0 1 1 0 9H33.5z" fill="rgba(255,255,255,.3)"/></svg></div></div>'
    };

    function buildSurfaceHero() {
        surfaceHeroGrid.innerHTML = '';
        var surfaces = allSurfaces.slice();
        var totalSurfaces = surfaces.length;

        surfaces.forEach(function(surface, i) {
            var card = document.createElement('div');
            card.className = 'surface-persp-card';

            card.innerHTML = surfaceDevices[surface] || '';

            var label = document.createElement('div');
            label.className = 'surface-persp-label';

            var name = document.createElement('div');
            name.className = 'surface-persp-name';
            name.textContent = surface;

            var count = getSurfaceCount(surface);
            var countEl = document.createElement('div');
            countEl.className = 'surface-persp-count';
            countEl.textContent = count + ' design' + (count !== 1 ? 's' : '');

            label.appendChild(name);
            label.appendChild(countEl);
            card.appendChild(label);

            card.addEventListener('click', function() {
                activeTag = surfaceToTag[surface] || null;
                activePersonas = [];
                activeJtbds = [];
                render();
                var heroEl = document.getElementById('surfaceHero');
                window.scrollTo({ top: heroEl.offsetHeight, behavior: 'smooth' });
            });

            surfaceHeroGrid.appendChild(card);
        });
    }

    // Search filtering for persona and task heroes
    if (personaHeroSearch) {
        personaHeroSearch.addEventListener('input', function() {
            var query = personaHeroSearch.value.toLowerCase();
            personaHeroGrid.querySelectorAll('.persona-hero-card').forEach(function(card) {
                var name = card.querySelector('.persona-card-name');
                card.style.display = name && name.textContent.toLowerCase().indexOf(query) !== -1 ? '' : 'none';
            });
        });
    }
    if (taskHeroSearch) {
        taskHeroSearch.addEventListener('input', function() {
            var query = taskHeroSearch.value.toLowerCase();
            taskHeroList.querySelectorAll('.task-hero-row').forEach(function(row) {
                var name = row.querySelector('.task-hero-name');
                row.style.display = name && name.textContent.toLowerCase().indexOf(query) !== -1 ? '' : 'none';
            });
        });
    }

    // ===== View Toggle (all five views) =====
    var allHeros = [discoveryHero, cloudBanner, personaHero, taskHero, surfaceHero];
    var allChips = browseStrip.querySelectorAll('.browse-strip-chip');

    function hideAllHeros() {
        allHeros.forEach(function(h) { if (h) h.hidden = true; });
        allChips.forEach(function(c) { c.classList.remove('active'); });
        stopCycle();
        stopPersonaCycle();
        closePopover();
    }

    var discoveryAuroraAdded = false;
    function showDiscoveryView() {
        hideAllHeros();
        discoveryHero.hidden = false;
        browseViewDiscover.classList.add('active');
        syncSlotsFromFilters();
        if (!selected.persona && !selected.task && !selected.surface) startCycle();
        localStorage.setItem('gallery-view-mode', 'discover');
        if (!discoveryAuroraAdded) {
            createAurora(discoveryHero, '#1B96FF', '#8B5CF6', '#00A1E0');
            discoveryAuroraAdded = true;
        }
        initParticles(discoveryHero);
        updateTopbarScroll();
    }

    function showTeamsView() {
        hideAllHeros();
        browseViewTeams.classList.add('active');
        updateCloudBanner();
        localStorage.setItem('gallery-view-mode', 'teams');
        updateTopbarScroll();
    }

    var personaAuroraAdded = false;
    function showPersonaView() {
        hideAllHeros();
        personaHero.hidden = false;
        browseStrip.querySelector('[data-facet="persona"]').classList.add('active');
        buildPersonaHero();
        localStorage.setItem('gallery-view-mode', 'persona');
        if (!personaAuroraAdded) {
            createAurora(personaHero, '#1B96FF', '#8B5CF6', '#00A1E0');
            personaAuroraAdded = true;
        }
        initParticles(personaHero);
        updateTopbarScroll();
    }

    var taskAuroraAdded = false;
    function showTaskView() {
        hideAllHeros();
        taskHero.hidden = false;
        browseStrip.querySelector('[data-facet="task"]').classList.add('active');
        buildTaskHero();
        localStorage.setItem('gallery-view-mode', 'task');
        if (!taskAuroraAdded) {
            createAurora(taskHero, '#1B96FF', '#8B5CF6', '#00A1E0');
            taskAuroraAdded = true;
        }
        initParticles(taskHero);
        updateTopbarScroll();
    }

    var surfaceAuroraAdded = false;
    function showSurfaceView() {
        hideAllHeros();
        surfaceHero.hidden = false;
        browseStrip.querySelector('[data-facet="surface"]').classList.add('active');
        buildSurfaceHero();
        localStorage.setItem('gallery-view-mode', 'surface');
        if (!surfaceAuroraAdded) {
            createAurora(surfaceHero, '#1B96FF', '#8B5CF6', '#00A1E0');
            surfaceAuroraAdded = true;
        }
        initParticles(surfaceHero);
        updateTopbarScroll();
    }

    browseViewDiscover.addEventListener('click', showDiscoveryView);
    browseViewTeams.addEventListener('click', showTeamsView);
    browseStrip.querySelector('[data-facet="persona"]').addEventListener('click', showPersonaView);
    browseStrip.querySelector('[data-facet="task"]').addEventListener('click', showTaskView);
    browseStrip.querySelector('[data-facet="surface"]').addEventListener('click', showSurfaceView);
    shuffleBtn.addEventListener('click', shuffle);

    sentence.addEventListener('mouseenter', function() { isPaused = true; });
    sentence.addEventListener('mouseleave', function() { isPaused = false; });

    // Sync slots when gallery filter chips change (removals, clear all)
    var chipsContainer = document.getElementById('activeFiltersChips');
    if (chipsContainer) {
        new MutationObserver(function() {
            if (!discoveryHero.hidden) syncSlotsFromFilters();
        }).observe(chipsContainer, { childList: true });
    }

    // Restore last view mode
    var savedMode = localStorage.getItem('gallery-view-mode');
    if (savedMode === 'discover') showDiscoveryView();
    else if (savedMode === 'persona') showPersonaView();
    else if (savedMode === 'task') showTaskView();
    else if (savedMode === 'surface') showSurfaceView();
    else {
        browseViewDiscover.classList.remove('active');
        browseViewTeams.classList.add('active');
    }

    syncSlotsFromFilters();
})();
