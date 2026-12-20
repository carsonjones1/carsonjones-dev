// Your experiences, taken from your resume. Edit them here.
// "match" is the name used in Notion's experience column: projects with that name are linked
// from the card. An experience with no projects just has no links.
export const sections = [
  {
    title: 'Work experience',
    items: [
      {
        id: 'bridge-street-health',
        name: 'Bridge Street Health LLC',
        match: 'Bridge Street Health',
        place: 'Cincinnati, OH',
        dates: 'June 2025 – Present',
        roles: [
          {
            title: 'Finance & Operations Lead',
            points: [
              'Built an AI-assisted workflow automation connecting Wix, Mailchimp, and Canva via API integrations, saving 4 hours/week.',
              'Managed monthly close across 550+ transactions and built cash-flow models on $400K+ in annual activity that guided owner capital draw decisions.',
              'Deployed a business-wide Microsoft 365 and Azure environment (Entra ID, SharePoint, device provisioning, access controls) with onboarding documentation for a growing direct primary care practice.',
            ],
          },
        ],
      },
      {
        id: 'darla-moore',
        name: 'Darla Moore School of Business',
        match: 'Darla Moore School of Business',
        place: 'Columbia, SC',
        dates: 'March 2025 – Present',
        roles: [
          {
            title: 'Assistant Director',
            dates: 'March 2026 – Present',
            points: [
              'Led a 7-member leadership team through weekly meetings and structured feedback to support a 40-member ambassador team.',
              'Designed and deployed custom Google Apps Script web apps that automated workforce scheduling for the entire ambassador team, cutting scheduling time from 15 hours/month to 3 hours/month through simple, intuitive interfaces.',
              'Introduced NFC engagement solutions for prospective students and wrote handoff guides for non-technical users.',
            ],
          },
          {
            title: 'Student Ambassador',
            dates: 'March 2025 – March 2026',
            points: [
              'Delivered 100+ personalized tours and evaluated 300+ applicants over multiple hiring cycles to build ambassador classes.',
            ],
          },
        ],
      },
      {
        id: 'stang-detailing',
        name: 'Stang Detailing LLC',
        match: 'Stang Detailing',
        place: 'Cincinnati, OH',
        dates: 'July 2026 – Present',
        roles: [
          {
            title: 'Web Developer',
            points: [
              'Rebuilt the company’s booking platform as a custom front end (HTML, CSS) on GitHub and Vercel, with Python API integrations to the Wix back-end, using AI-assisted development.',
              'Optimized the booking flow into 4 steps with add-on upsells, boosting average order value 106% ($310 to $640) and booking volume 15%, measured through back-end analytics.',
              'Built a daily Claude Code task using agents and sub-agents that detects site bugs and deploys fixes automatically, resolving 10 bugs to date without manual intervention.',
            ],
          },
        ],
      },
      {
        id: 'crossroads-church',
        name: 'Crossroads Church',
        match: 'Crossroads Church',
        place: 'Cincinnati, OH',
        dates: 'May – August 2026',
        roles: [
          {
            title: 'Production & Operations Intern',
            points: [
              'Operationalized a cross-functional planning framework aligning creative, production, communications, and marketing teams across a recurring 9-week event cycle.',
              'Built and deployed a custom feedback app (Supabase, Claude Code, HTML, CSS) that collected hundreds of responses, analyzing trends to shape fall launch direction.',
            ],
          },
        ],
      },
      {
        id: 'queencitykicks',
        name: 'QueenCityKicks LLC',
        match: 'QueenCityKicks',
        place: 'Cincinnati, OH',
        dates: 'October 2020 – May 2025',
        roles: [
          {
            title: 'Founder & Owner',
            points: [
              'Scaled a resale business to $220K+ in revenue across 1,100 transactions and 350+ SKUs, with custom inventory automation.',
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Leadership',
    items: [
      {
        id: 'run-with-christ-columbia',
        name: 'Run With Christ Columbia',
        match: 'Run With Christ Columbia',
        place: 'Columbia, SC',
        dates: 'September 2025 – Present',
        roles: [
          {
            title: 'Founder & President',
            points: [
              'Launched the Columbia chapter of Run With Christ, growing a 300+ member community from the ground up, leading a 7-person leadership team, and hosting weekly community events to connect individuals across the city through faith and fitness.',
            ],
          },
        ],
      },
      {
        id: 'cfia',
        name: 'Carolina Finance and Investment Association',
        match: 'Carolina Finance and Investment Association',
        place: 'Columbia, SC',
        dates: 'December 2024 – April 2025',
        roles: [
          {
            title: 'Freshman Finance Academy Member',
            points: [
              'Admitted as one of the 20 top-performing freshman finance majors into a competitive financial accelerator, gaining early exposure to the finance industry, culminating in a capstone M&A sell-side presentation on Skechers to finance faculty members.',
              'Completed deliverables on financial markets and statement analysis, augmented through Bloomberg Terminals and Capital IQ software.',
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Education',
    items: [
      {
        id: 'university-of-south-carolina',
        name: 'University of South Carolina',
        match: 'University of South Carolina',
        place: 'Columbia, SC',
        dates: 'August 2024 – May 2028',
        roles: [
          {
            title: 'B.S. in Business Administration, Darla Moore School of Business',
            points: [
              'Majors: Finance, Operations & Supply Chain Management',
              'Minors: Information Technology, Business Analytics',
              'GPA: 3.9/4.0',
              'Awards: Capstone Scholar, Academic Scholar Superlative Award Recipient, 2024 Charles H. Matthews ’71 Award for Entrepreneurship and Excellence, Ohio Seal of Biliteracy in English and Spanish',
              'Relevant coursework: data analytics for business, data visualization, operations management, financial modeling, computer information systems in business, computer applications in business, intro to hardware and software, applied statistics for business',
              'Involvements: Alpha Kappa Psi Professional Fraternity (Rush Chair; Power BI analysis of a 210-member rush class), Sigma Phi Epsilon, UNIV 101 Peer Leader',
            ],
          },
        ],
      },
    ],
  },
];

export const experiences = sections.flatMap((section) => section.items);
