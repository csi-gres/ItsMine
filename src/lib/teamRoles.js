/**
 * Roles & responsibilities for CSI GRIET team members, taken from the official
 * appointment letters (LOAs) issued by the CSI GRIET SB Counsellor.
 *
 * A member's role is resolved in this order (see getTeamRole):
 *   1. their name, matched against the appointee lists below (seniors first);
 *   2. their `role` text in the database (e.g. "Design Co-Lead");
 *   3. their `role_group` / `role` / `department` text (e.g. "Technical").
 * Members that match neither (senior management, faculty, …) fall back to the
 * generic division text in TeamMember.jsx.
 */

export const DEPARTMENTS = {
  logistics: {
    name: 'Logistics',
    responsibilities: [
      ['Inventory Management', 'Assist in managing and maintaining inventory for events and activities organized by CSI GRIET, ensuring all necessary materials are readily available.'],
      ['Vendor Coordination', 'Collaborate with vendors to secure supplies, negotiate contracts, and ensure timely delivery of goods and services.'],
      ['Venue Setup and Tear Down', 'Play a key role in coordinating the setup and teardown of event venues, overseeing logistics to ensure a smooth and efficient process.'],
      ['Transportation Coordination', 'Assist in coordinating transportation logistics for events, ensuring timely arrivals and departures for participants and materials.'],
      ['Communication with Team', 'Collaborate with other committee members, event organizers, and logistics teams to facilitate seamless communication and coordination.'],
    ],
  },
  treasury: {
    name: 'Treasury',
    responsibilities: [
      ['Financial Oversight', 'Take a lead role in managing the financial aspects of CSI GRIET, overseeing income, expenses, and transactions to ensure fiscal responsibility.'],
      ['Budgetary Planning', 'Collaborate in the development and management of budgets for various events and initiatives, ensuring alignment with financial goals.'],
      ['Transaction Management', 'Oversee financial transactions, reimbursements and payments in accordance with organizational policies and financial guidelines.'],
      ['Financial Reporting', 'Generate and present regular financial reports to the committee, providing insights into the financial health of CSI GRIET.'],
      ['Collaboration with Committee', 'Work closely with other committee members to align financial strategies with organizational objectives and contribute to the overall success of CSI GRIET.'],
    ],
  },
  'corporate-relations': {
    name: 'Corporate Relations',
    responsibilities: [
      ['Corporate Networking', 'Maintain relationships with industry experts, sponsors, and alumni for club growth.'],
      ['Partnership Development', 'Collaborate with organizations for workshops, guest talks, and sponsorships.'],
      ['Brand Building', 'Enhance the club’s visibility by associating with reputed companies and professionals.'],
      ['Resource Support', 'Bring in sponsorships, mentors, and resources to strengthen club activities.'],
    ],
  },
  'social-media': {
    name: 'Social Media Management',
    responsibilities: [
      ['Social Media Strategy', 'Plan and execute strategies to boost CSI GRIET’s online presence, brand awareness, and engagement.'],
      ['Content Creation & Scheduling', 'Design, curate, and schedule posts ensuring consistent branding.'],
      ['Community Management', 'Engage with followers by monitoring comments, messages, and interactions to build strong connections.'],
      ['Campaigns & Promotions', 'Run creative campaigns, collaborations, and promotions to showcase CSI GRIET’s events and initiatives.'],
      ['Analytics & Reporting', 'Track performance using analytics tools and provide insights for improvement.'],
    ],
  },
  marketing: {
    name: 'Marketing',
    responsibilities: [
      ['Strategic Planning', 'Develop and implement strategic marketing plans to promote CSI GRIET’s initiatives, ensuring alignment with organizational goals.'],
      ['Campaign Management', 'Lead the planning, execution, and management of marketing campaigns across various channels to maximize reach and engagement.'],
      ['Brand Management', 'Ensure consistency in branding across all marketing materials, fostering a strong and recognizable identity for CSI GRIET.'],
      ['Analytics and Reporting', 'Utilize analytical tools to measure the effectiveness of marketing efforts, providing insights for continuous improvement.'],
    ],
  },
  documentation: {
    name: 'Documentation',
    responsibilities: [
      ['Meeting Minutes Recording', 'Accurately document discussions and decisions from CSI GRIET meetings and events.'],
      ['Report Preparation', 'Compile comprehensive reports on various club activities and achievements for review and reference.'],
      ['Archival Management', 'Organize and maintain archives of past events, minutes, and documentation for easy access and historical record-keeping.'],
      ['Content Creation', 'Draft and prepare formal communication documents, such as announcements, newsletters, and press releases.'],
      ['Compliance Verification', 'Ensure documentation meets internal standards and complies with CSI guidelines.'],
    ],
  },
  management: {
    name: 'Management',
    responsibilities: [
      ['Interdepartmental Coordination', 'Ensure effective communication and collaboration between all departments to maintain organizational harmony.'],
      ['Strategic Oversight', 'Support planning and execution of activities by providing direction and guidance to various teams.'],
      ['Administrative Support', 'Assist in administrative tasks such as scheduling, approvals, and documentation of inter-domain decisions.'],
      ['Event Supervision', 'Oversee the smooth execution of events by coordinating logistics, resources, and timelines with respective departments.'],
      ['Conflict Resolution', 'Address and resolve interdepartmental challenges to ensure seamless operations.'],
    ],
  },
  technical: {
    name: 'Technical',
    responsibilities: [
      ['Technical Development', 'Design, develop, and maintain software tools, applications, and solutions required for CSI events and operations.'],
      ['System Maintenance', 'Ensure smooth functioning of technical infrastructure, including websites, portals, and digital platforms.'],
      ['Technical Support', 'Provide assistance during CSI events, workshops, and activities by troubleshooting issues and managing technical setups.'],
      ['Innovation & Research', 'Explore new technologies and tools to improve efficiency and enhance CSI’s technical capabilities.'],
      ['Collaboration', 'Work closely with other teams to integrate technical solutions into CSI activities and events.'],
    ],
  },
  design: {
    name: 'Design',
    responsibilities: [
      ['Graphic Design', 'Create posters, brochures, banners, and digital creatives for CSI GRIET events and activities.'],
      ['Brand Consistency', 'Ensure all designs align with CSI GRIET’s brand identity and maintain a professional visual standard.'],
      ['Digital Content Creatives', 'Design engaging content for social media platforms, including posts, stories, and event promotions.'],
      ['Presentation Design', 'Develop visually compelling presentations and templates for our events.'],
      ['Innovative Concepts', 'Propose and execute new design ideas to enhance the visibility and outreach of CSI GRIET initiatives.'],
    ],
  },
};

/**
 * Senior positions (President, Vice President, Secretary, Leads, Co-Leads, …) from their
 * appointment letters. Each position has its own duties, so these take priority over DEPARTMENTS.
 */
export const POSITIONS = {
  president: {
    title: 'President',
    responsibilities: [
      ['Organizational Leadership', 'Lead the CSI GRIET Student Branch by setting clear goals, guiding the committee, and ensuring the successful achievement of its objectives.'],
      ['External Representation', 'Represent CSI GRIET in interactions with external organizations, industry professionals, and other institutions, building meaningful connections and fostering collaborations.'],
      ['Coordination with Leadership Team', 'Work closely with the Counsellor and other committee leads to ensure effective coordination, teamwork, and the successful execution of initiatives.'],
      ['Planning and Execution', 'Oversee the planning and implementation of events, workshops, technical activities, and other initiatives that support the growth and development of CSI GRIET members.'],
      ['Member Engagement', 'Encourage active participation among members, promote a collaborative environment, and create opportunities for students to enhance their technical and professional skills.'],
      ['Decision-Making and Accountability', 'Take responsibility for key decisions, monitor the progress of committee activities, and ensure that all initiatives align with the objectives and values of CSI GRIET.'],
    ],
  },
  'vice-president': {
    title: 'Vice President',
    responsibilities: [
      ['Committee Oversight', 'Support the President in overseeing committee activities, ensuring smooth coordination among team members, and maintaining the effective functioning of the student branch.'],
      ['Member Engagement', 'Encourage active participation among CSI GRIET members, foster a collaborative environment, and support initiatives that enhance their technical and professional development.'],
      ['Vision Implementation', 'Translate the objectives of CSI GRIET into actionable plans and initiatives, ensuring their effective execution in alignment with the organization’s goals.'],
      ['Leadership Support', 'Assist the President in decision-making, coordinating responsibilities, and managing the overall functioning of the committee.'],
      ['Event Coordination', 'Support the planning and execution of technical events, workshops, competitions, and other activities organized by CSI GRIET.'],
      ['Team Collaboration', 'Work closely with the President, and other committee leads to ensure teamwork, resolve operational challenges, and achieve organizational objectives.'],
    ],
  },
  secretary: {
    title: 'Secretary',
    responsibilities: [
      ['Administrative Support', 'Manage the day-to-day administrative activities of CSI GRIET, ensuring that essential tasks are completed efficiently and systematically.'],
      ['Meeting Coordination', 'Organize and schedule committee meetings, prepare agendas, and ensure that relevant documents and materials are shared with members in a timely manner.'],
      ['Record Keeping', 'Maintain accurate and well-organized records of meetings, decisions, activities, and official correspondence to ensure proper documentation and accountability.'],
      ['Communication Management', 'Serve as a central point of communication by sharing official announcements, updates, and important information with CSI GRIET members and relevant stakeholders.'],
      ['Policy Adherence', 'Ensure that committee leads and members follow CSI GRIET’s policies, guidelines, and code of conduct, promoting professionalism and accountability within the organization.'],
      ['Team Collaboration', 'Work closely with the President, Vice President, leads and other committee members to facilitate effective communication and coordination in achieving CSI GRIET’s objectives.'],
    ],
  },
  'design-lead': {
    title: 'Design Lead',
    responsibilities: [
      ['Visual Design Direction', 'Establish design concepts and visual styles for CSI GRIET’s official materials, ensuring creativity, clarity, and consistency across all design outputs.'],
      ['Design Team Coordination', 'Organize design tasks, distribute responsibilities among team members, and ensure the timely completion of assigned design work.'],
      ['Creative Asset Development', 'Oversee the creation of event posters, banners, certificates, presentations, standees, and other visual materials required for club activities.'],
      ['Quality Assurance and Brand Standards', 'Review design outputs for accuracy, visual appeal, typography, layout, and adherence to CSI GRIET’s branding guidelines.'],
    ],
  },
  'design-co-lead': {
    title: 'Design Co-Lead',
    responsibilities: [
      ['Creative Material Design', 'Develop visual materials such as event posters, certificates, banners, presentation slides, and other graphics required for CSI GRIET’s activities.'],
      ['Visual Composition and Styling', 'Apply effective color combinations, typography, illustrations, and layouts to produce clear, attractive, and professional designs.'],
      ['Thematic Design Development', 'Translate event themes and concepts into appropriate visual designs that communicate the purpose and identity of each initiative.'],
      ['Design Review and Improvements', 'Refine creative outputs based on feedback, ensuring that all materials meet the required standards for accuracy, presentation, and visual quality.'],
    ],
  },
  'marketing-lead': {
    title: 'Marketing Lead',
    responsibilities: [
      ['Event Marketing and Promotion', 'Develop and implement effective promotional strategies for CSI GRIET events, workshops, competitions, and other initiatives across online and offline platforms.'],
      ['Audience Outreach and Engagement', 'Lead promotional efforts within the college and reach relevant external audiences to increase awareness, participation, and engagement in club activities.'],
      ['Participant Acquisition and Registration', 'Coordinate registration campaigns, monitor registration progress, and implement strategies to achieve participation targets for club events.'],
      ['Brand Identity and Team Coordination', 'Collaborate with the PR team and other committee leads to maintain a consistent brand image and ensure effective communication across promotional channels.'],
    ],
  },
  'marketing-co-lead': {
    title: 'Marketing Co-Lead',
    responsibilities: [
      ['Event Marketing and Promotion', 'Develop and implement effective promotional strategies for CSI GRIET events, workshops, competitions, and other initiatives across online and offline platforms.'],
      ['Audience Outreach and Engagement', 'Lead promotional efforts within the college and reach relevant external audiences to increase awareness, participation, and engagement in club activities.'],
      ['Participant Acquisition and Registration', 'Coordinate registration campaigns, monitor registration progress, and implement strategies to achieve participation targets for club events.'],
      ['Brand Identity and Team Coordination', 'Collaborate with the PR team and other committee leads to maintain a consistent brand image and ensure effective communication across promotional channels.'],
    ],
  },
  'social-media-marketing-lead': {
    title: 'Social Media Marketing Lead',
    responsibilities: [
      ['Digital Content Planning', 'Develop and coordinate engaging content for CSI GRIET’s social media platforms, ensuring that posts, stories, reels, and announcements align with upcoming activities and events.'],
      ['Social Media Account Management', 'Manage the club’s social media activities by maintaining a consistent posting schedule, ensuring timely updates, and adhering to CSI GRIET’s branding guidelines.'],
      ['Audience Growth and Engagement', 'Implement strategies to increase followers, improve audience interaction, and strengthen the club’s reach among students and the wider technical community.'],
      ['Content Coordination', 'Collaborate with the Marketing Lead, Co-Lead, design team, and other committee members to ensure that promotional content is accurate, visually consistent, and published on time.'],
    ],
  },
  'corporate-relations-lead': {
    title: 'Corporate Relations Lead',
    responsibilities: [
      ['Corporate Networking and Engagement', 'Establish and nurture relationships with companies, industry professionals, and corporate representatives to support CSI GRIET’s activities and initiatives.'],
      ['Sponsorship Acquisition and Management', 'Identify potential sponsors, prepare sponsorship proposals, and coordinate sponsorship arrangements for events while maintaining positive relationships with existing partners.'],
      ['Internal Coordination and Planning', 'Collaborate with event leads, operations leads, and other committee members to align corporate partnerships and sponsorship opportunities with the organization’s objectives.'],
      ['Partnership Tracking and Follow-Up', 'Maintain records of corporate contacts, sponsorship commitments, and partnership activities, ensuring timely communication and fulfillment of agreed responsibilities.'],
    ],
  },
  'corporate-relations-co-lead': {
    title: 'Corporate Relations Co-Lead',
    responsibilities: [
      ['Corporate Outreach and Networking', 'Identify potential corporate partners, establish professional connections, and communicate CSI GRIET’s initiatives to companies and industry professionals.'],
      ['Sponsorship Coordination', 'Engage with prospective sponsors, communicate sponsorship requirements, coordinate sponsorship proposals, and maintain positive relationships with corporate partners.'],
      ['Corporate Engagement Coordination', 'Work closely with the Corporate Relations Leads, event leads, and operations leads to align corporate involvement with event requirements and organizational objectives.'],
      ['Partnership Monitoring and Follow-Up', 'Maintain records of corporate interactions, track sponsorship commitments, follow up on pending discussions, and ensure timely communication with existing and prospective partners.'],
    ],
  },
  'logistics-lead': {
    title: 'Logistics Lead',
    responsibilities: [
      ['Venue and Setup Planning', 'Coordinate venue arrangements, seating layouts, stage setups, and other physical requirements to ensure that event spaces are prepared on time.'],
      ['Equipment and Infrastructure Coordination', 'Ensure the availability and proper arrangement of equipment, furniture, technical accessories, and other resources required for events and activities.'],
      ['Material Procurement and Distribution', 'Coordinate the procurement, collection, storage, and distribution of event materials, ensuring that resources reach the appropriate teams when needed.'],
      ['Event Readiness and Coordination', 'Work closely with the Operations Lead, Event Management team, and other committee members to identify logistical requirements in advance and ensure that all arrangements are completed within the stipulated timelines.'],
      ['On-Ground Logistics Management', 'Monitor logistical arrangements during events, address unexpected requirements, and resolve resource-related issues to ensure uninterrupted execution.'],
    ],
  },
  'developer-lead': {
    title: 'Developer Lead',
    responsibilities: [
      ['Research Output and Publication Planning', 'Ensure that at least two research papers are completed and ready for submission at least three months before the end of the term.'],
      ['Project Ideation and Implementation', 'Initiate and lead the development of innovative technology projects that support CSI GRIET’s growth and address the needs of the college community.'],
      ['Technical Learning and Capacity Building', 'Organize workshops, hands-on activities, and collaborative projects that strengthen students’ programming abilities and practical development skills.'],
      ['Development Team Guidance', 'Supervise project teams, delegate development tasks, track progress, and guide members in delivering effective and functional technical solutions.'],
      ['Innovation and Technology Adoption', 'Keep track of emerging technological trends and identify opportunities to incorporate relevant advancements into CSI GRIET’s projects and initiatives.'],
    ],
  },
  'tech-lead': {
    title: 'Tech Lead',
    responsibilities: [
      ['Software Solutions and Tools', 'Build, improve, and manage digital tools, applications, and software solutions that support CSI GRIET’s activities and operational needs.'],
      ['Digital Infrastructure Management', 'Maintain the reliability and functionality of CSI GRIET’s websites, portals, and other digital systems.'],
      ['Event Technology Management', 'Handle technical arrangements for events, workshops, and competitions, providing timely assistance and resolving technical issues whenever required.'],
      ['Emerging Technology Exploration', 'Identify promising technologies and evaluate their potential to improve existing systems, streamline operations, and strengthen CSI GRIET’s technical capabilities.'],
      ['Cross-Team Technical Integration', 'Coordinate with different teams to incorporate appropriate technical solutions into events, projects, and organizational activities.'],
    ],
  },
  'documentation-lead': {
    title: 'Documentation Lead',
    responsibilities: [
      ['Event Reporting and Documentation', 'Prepare detailed reports, summaries, and documentation of CSI GRIET events, activities, and initiatives, ensuring that important information is accurately recorded.'],
      ['Records and Document Management', 'Organize, maintain, and update event-related forms, records, files, and official documents to ensure easy accessibility and proper record keeping.'],
      ['Policy and Guideline Preparation', 'Develop and revise rulebooks, guidelines, standard operating procedures, and other reference documents required for the effective functioning of CSI GRIET.'],
      ['Official Communication and Correspondence', 'Prepare formal letters, announcements, notices, and other communications for internal committee members and external stakeholders.'],
      ['Coordination with Committee Leads', 'Collaborate with all committee leads to collect relevant information, maintain consistency in documentation, and ensure the timely completion of reports and official records.'],
    ],
  },
  'documentation-co-lead': {
    title: 'Documentation Co-Lead',
    responsibilities: [
      ['Event Records and Reporting', 'Assist in preparing event reports, activity summaries, and documentation of CSI GRIET initiatives, ensuring that all important details are recorded accurately.'],
      ['Document Organization and Maintenance', 'Maintain organized records of event forms, attendance details, official files, and other documents, ensuring their accuracy and accessibility.'],
      ['Guidelines and Reference Materials', 'Assist in preparing, reviewing, and updating event rulebooks, procedural guidelines, and reference documents required for CSI GRIET activities.'],
      ['Official Communication Support', 'Help draft and proofread letters, announcements, notices, and other official communications to ensure clarity, accuracy, and professionalism.'],
    ],
  },
  'treasury-lead': {
    title: 'Treasury Lead',
    responsibilities: [
      ['Expense Tracking and Management', 'Monitor club expenditures, maintain accurate records of financial transactions, and ensure that expenses remain within the approved budgets.'],
      ['Fund Allocation and Utilization', 'Coordinate the allocation of available funds across various activities and ensure that financial resources are utilized efficiently and responsibly.'],
      ['Financial Reporting and Documentation', 'Maintain records of income, expenses, reimbursements, and payments, and prepare financial statements and reports whenever required.'],
      ['Event Finance Coordination', 'Work closely with event organizers and committee leads to estimate costs, manage financial requirements, track spending, and ensure proper accounting of event-related expenses.'],
      ['Financial Accountability and Transparency', 'Promote responsible financial practices by ensuring that transactions are properly documented, supporting bills and receipts are maintained, and financial updates are communicated to the relevant leadership team.'],
    ],
  },
  'treasury-co-lead': {
    title: 'Treasury Co-Lead',
    responsibilities: [
      ['Budget Preparation and Support', 'Support in preparing budgets for CSI GRIET events, workshops, competitions, and other activities, ensuring that anticipated expenses are estimated accurately.'],
      ['Financial Records Maintenance', 'Help maintain organized records of income, expenditures, reimbursements, payments, and other financial transactions.'],
      ['Expense Monitoring', 'Track event-related expenses, verify bills and receipts, and coordinate with event organizers to ensure spending remains within approved budgets.'],
      ['Fund Utilization and Coordination', 'Support the allocation and utilization of available funds, working with the Treasurer and other committee leads to meet the financial requirements of club activities.'],
    ],
  },
  'management-associate': {
    title: 'Management Associate',
    responsibilities: [
      ['Requirements Coordination', 'Identify and organize the resources, materials, personnel, and other requirements necessary for the smooth execution of assigned responsibilities.'],
      ['Preparation and Readiness', 'Ensure that all necessary preparations are completed in advance, identify potential challenges, and implement appropriate measures to address them.'],
      ['Execution and Monitoring', 'Oversee assigned activities, monitor progress against established timelines, and maintain the expected standards of quality and efficiency.'],
      ['Team Collaboration', 'Co-ordinate with other committee leads and members to ensure effective communication, proper task allocation, and timely completion of responsibilities.'],
    ],
  },
};

// Senior appointees named in the appointment letters → position key.
const SENIOR_APPOINTEES = [
  ['Rapuru Sai Hansika', 'president'],
  ['Umesh Chandran Yenugula', 'vice-president'],
  ['Yagnasri Daka', 'secretary'],
  ['Gorla Sai Ram Mohan Reddy', 'design-lead'],
  ['Srikar Shetkar', 'design-co-lead'],
  ['Srujan Vikas Pallem', 'marketing-lead'],
  ['Thanmayee Dirisala', 'marketing-co-lead'],
  ['R V S S Rishith Srighakollapu', 'social-media-marketing-lead'],
  ['Guna Vignesh Lolugu', 'social-media-marketing-lead'],
  ['Lakshmi Varsha Thumati', 'corporate-relations-lead'],
  ['Vishnusai Nelluri', 'corporate-relations-lead'],
  ['Laasya Nadella', 'corporate-relations-co-lead'],
  ['Kotte Aditya Pritham', 'corporate-relations-co-lead'],
  ['Ekshit Vikram', 'corporate-relations-co-lead'],
  ['Vishnu Vardhan Reddy Bodhanapu', 'logistics-lead'],
  ['Shreyas Gollapalli', 'logistics-lead'],
  ['Sanjay Utchula', 'developer-lead'],
  ['Mallikarjun Madishetty', 'developer-lead'],
  ['Uday Devisetti', 'tech-lead'],
  ['Sandeep Thummala', 'tech-lead'],
  ['Srijani Varma Bhupathiraju', 'documentation-lead'],
  ['Sai Dhruthik', 'documentation-co-lead'],
  ['Mandaloju Yashasvi Surya Prakash', 'treasury-lead'],
  ['Janani Rathikrinda', 'treasury-co-lead'],
  ['Kondabathula Tanish', 'management-associate'],
];

// Appointees named in the appointment letters → department key.
const APPOINTEES = [
  ['Harshith Pilly', 'logistics'],
  ['Sri Charan', 'logistics'],
  ['Akshaya Deeti', 'treasury'],
  ['Saharshitha P', 'treasury'],
  ['Duddukuri Gnana Varshita', 'corporate-relations'],
  ['L.S.D Gnaneshwar Reddy', 'corporate-relations'],
  ['Sowmya Sree Kurapati', 'corporate-relations'],
  ['Sree Neha Vunnam', 'corporate-relations'],
  ['Ch Shishir Aryan', 'corporate-relations'],
  ['Varshitha Palnati', 'corporate-relations'],
  ['Erla Slesha', 'social-media'],
  ['D Jasmitha Chowdary', 'social-media'],
  ['Kindigeri Krishna', 'social-media'],
  ['Yashasri Kaipa', 'marketing'],
  ['Nischitha Vinjarapu', 'marketing'],
  ['Dnyeya Yogesh Porwal', 'documentation'],
  ['Mogili Jessica', 'documentation'],
  ['Sathvik Chede', 'management'],
  ['Hemanth Raghava', 'management'],
  ['Chintoze Pranathi', 'management'],
  ['K Sindhuja', 'management'],
  ['Sai Shreyas', 'technical'],
  ['Sreeram Suhruth', 'technical'],
  ['Pavan Kumar', 'technical'],
  ['Gontela Akhil', 'technical'],
  ['Thanmay Sumith', 'technical'],
  ['Harshavardhan Gajawada', 'design'],
  ['Shashivadhan Goud', 'design'],
  ['J Sai Sree Kavya', 'design'],
];

/** lower-case words of 2+ letters, so "L.S.D Gnaneshwar Reddy" ~ "Gnaneshwar Reddy" and initials are ignored */
function nameTokens(name = '') {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((token) => token.length > 1);
}

function sameName(a, b) {
  if (!a.length || !b.length) return false;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  const shared = short.filter((token) => long.includes(token)).length;
  // every word of the shorter name must appear in the longer one, and a one-word name never matches a longer one
  return shared === short.length && (short.length >= 2 || long.length === 1);
}

// Longer names first, so "Sai Sree Kavya" is never claimed by a shorter "Sai …" entry.
// Senior positions are listed before departments so a lead always gets their own position's duties.
const roster = [
  ...SENIOR_APPOINTEES.map(([name, key]) => ({ tokens: nameTokens(name), kind: 'position', key })),
  ...APPOINTEES.map(([name, key]) => ({ tokens: nameTokens(name), kind: 'department', key })),
].sort((a, b) => b.tokens.length - a.tokens.length);

/** Keyword fallback for members that have a role/group in the database but are not in the letters list. */
const KEYWORDS = [
  ['corporate-relations', ['corporate relations', 'corporate']],
  ['social-media', ['social media']],
  ['documentation', ['documentation']],
  ['logistics', ['logistics']],
  ['treasury', ['treasury']],
  ['marketing', ['marketing']],
  ['design', ['design']],
  ['technical', ['technical']],
];

function keyFromText(member) {
  const text = [member.role_group, member.role, member.department].filter(Boolean).join(' ').toLowerCase();
  if (/\bsenior\b|\bpresident\b|\bsecretary\b|\bchair|\bconvener|\bconvenor|faculty|\badvisor/.test(text)) return null;
  const group = String(member.role_group || '').toLowerCase().trim();
  if (group === 'cr') return 'corporate-relations';
  if (group === 'management') return 'management';
  const hit = KEYWORDS.find(([, words]) => words.some((word) => text.includes(word)));
  return hit ? hit[0] : null;
}

/** Position from the database `role` text, e.g. "Design Co-Lead" → 'design-co-lead'. */
function positionFromRole(member) {
  const role = String(member.role || '').toLowerCase();
  if (!role) return null;
  if (/vice[\s-]*president/.test(role)) return 'vice-president';
  if (/\bpresident\b/.test(role)) return 'president';
  if (/\bsecretary\b/.test(role)) return 'secretary';
  if (/management associate/.test(role)) return 'management-associate';
  const level = /co[\s-]*lead/.test(role) ? 'co-lead' : /\blead\b/.test(role) ? 'lead' : null;
  if (!level) return null;
  const areas = [
    ['social-media-marketing', /social media/], ['corporate-relations', /corporate|\bcr\b/], ['design', /design/],
    ['marketing', /marketing/], ['logistics', /logistic/], ['developer', /developer|\bdev\b/],
    ['tech', /\btech/], ['documentation', /documentation/], ['treasury', /treasur/],
  ];
  const area = areas.find(([, pattern]) => pattern.test(role));
  const key = area && `${area[0]}-${level}`;
  return key && POSITIONS[key] ? key : null;
}

function describe(kind, key) {
  if (kind === 'position') {
    const position = POSITIONS[key];
    return position && { key, kind, name: position.title, title: position.title, factLabel: 'Appointed as', responsibilities: position.responsibilities };
  }
  const department = DEPARTMENTS[key];
  return department && { key, kind, name: department.name, title: `${department.name} Department`, factLabel: 'Appointed to', responsibilities: department.responsibilities };
}

/**
 * Returns { key, kind, name, title, factLabel, responsibilities: [[title, text], …] } for a team member
 * (a senior position or a department), or null when no appointment-letter role applies.
 */
export function getTeamRole(member) {
  if (!member || member.category === 'faculty') return null;
  const tokens = nameTokens(member.name);
  const named = roster.find((entry) => sameName(tokens, entry.tokens));
  if (named) return describe(named.kind, named.key);
  const position = positionFromRole(member);
  if (position) return describe('position', position);
  const department = keyFromText(member);
  return department ? describe('department', department) : null;
}
