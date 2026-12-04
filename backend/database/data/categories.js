/**
 * Seed data for the 17 professional categories.
 * Bracketed text such as [X] or [Company] is intentional: suggestions are starting points
 * that the user must complete with their own real information — nothing is invented for them.
 */

const devProject = (title = 'Projects', extra = {}) => ({
  title, singular: 'Project', nameLabel: 'Project Name', techLabel: 'Technologies Used',
  urlLabel: 'Live URL', showGithub: true, showImage: true, metricLabel: '',
  descriptionPlaceholder: 'What problem did it solve, what did you build and what was the result?', ...extra,
});

const creativeProject = (title, extra = {}) => ({
  title, singular: 'Project', nameLabel: 'Project / Client', techLabel: 'Tools Used',
  urlLabel: 'Portfolio Link', showGithub: false, showImage: true, metricLabel: '',
  descriptionPlaceholder: 'Brief, your role, creative approach and the outcome.', ...extra,
});

const categories = [
  {
    name: 'SEO Specialist', slug: 'seo-specialist', icon: 'Search', color: '#16a34a', group: 'Marketing',
    description: 'Optimise websites for search engines, grow organic traffic and improve rankings with data-driven SEO strategies.',
    skills: {
      technical: ['Keyword Research', 'On-Page SEO', 'Off-Page SEO', 'Technical SEO', 'Google Search Console', 'Google Analytics', 'Ahrefs', 'SEMrush', 'Website Audits', 'Screaming Frog', 'Schema Markup', 'Link Building', 'Local SEO', 'Core Web Vitals', 'WordPress'],
      professional: ['Organic Traffic Growth', 'Content Optimization', 'Competitor Analysis', 'SEO Reporting', 'Conversion Rate Optimization'],
      soft: ['Analytical Thinking', 'Attention to Detail', 'Communication', 'Problem Solving', 'Time Management'],
    },
    summaries: [
      'Results-driven SEO Specialist with [X] years of experience improving organic visibility through keyword research, technical audits and on-page optimisation. Skilled in Google Search Console, Ahrefs and SEMrush, with a focus on sustainable traffic growth.',
      'Detail-oriented SEO professional experienced in technical SEO, content optimisation and link-building strategy. Comfortable turning analytics data into clear action plans that support business goals.',
      'SEO Specialist combining technical knowledge with content strategy to help websites rank for high-intent keywords. Experienced in site audits, Core Web Vitals and reporting to stakeholders.',
    ],
    objectives: ['Seeking an SEO Specialist role where I can apply my keyword research and technical SEO skills to grow organic traffic and online visibility.'],
    experienceExamples: [
      { title: 'SEO Specialist', bullets: ['Conducted keyword research and mapped [X] target keywords to site pages.', 'Performed technical SEO audits and resolved crawl, indexing and Core Web Vitals issues.', 'Optimised meta titles, headings and internal links across [X] pages.', 'Increased organic traffic by [X]% over [X] months (replace with your verified result).'] },
      { title: 'SEO Executive', bullets: ['Built high-quality backlinks through outreach and digital PR.', 'Prepared monthly SEO performance reports using Google Analytics and Search Console.'] },
    ],
    projectConfig: { title: 'SEO Projects', singular: 'SEO Project', nameLabel: 'Project / Website', techLabel: 'Tools Used', urlLabel: 'Website URL', showGithub: false, showImage: false, metricLabel: 'Results (e.g. traffic growth)', descriptionPlaceholder: 'Goal, SEO strategy applied and measurable outcome.' },
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['modern-professional', 'ats-friendly', 'marketing-professional', 'professional-two-column'],
    highlightFields: ['portfolio', 'linkedin'],
    tips: ['Quantify results: traffic growth, ranking improvements, conversions.', 'List the SEO tools you actually use daily.', 'Include a case study link in your portfolio.'],
  },
  {
    name: 'Digital Marketer', slug: 'digital-marketer', icon: 'Megaphone', color: '#ea580c', group: 'Marketing',
    description: 'Plan and run multi-channel campaigns across search, social and email to drive awareness, leads and revenue.',
    skills: {
      technical: ['Social Media Marketing', 'Google Ads', 'Meta Ads', 'Email Marketing', 'Content Marketing', 'Marketing Analytics', 'Google Analytics 4', 'Google Tag Manager', 'HubSpot', 'Mailchimp', 'SEO', 'A/B Testing'],
      professional: ['Campaign Management', 'Budget Management', 'Lead Generation', 'Marketing Strategy', 'Funnel Optimization'],
      soft: ['Creativity', 'Communication', 'Data-Driven Decision Making', 'Collaboration', 'Adaptability'],
    },
    summaries: [
      'Digital Marketer with [X] years of experience planning and executing campaigns across Google Ads, Meta Ads and email. Focused on measurable growth, efficient budgets and clear reporting.',
      'Creative and analytical marketing professional experienced in content marketing, paid acquisition and marketing analytics, with a track record of optimising campaigns based on data.',
      'Performance-focused Digital Marketer skilled in building funnels, running A/B tests and collaborating with design and sales teams to generate qualified leads.',
    ],
    objectives: ['Looking to join a growth-focused team as a Digital Marketer to plan data-driven campaigns that increase brand awareness and conversions.'],
    experienceExamples: [
      { title: 'Digital Marketing Executive', bullets: ['Managed paid campaigns on Google Ads and Meta Ads with a monthly budget of [amount].', 'Planned and executed email campaigns to a list of [X] subscribers.', 'Tracked KPIs in Google Analytics and presented weekly performance reports.', 'Improved cost per lead by [X]% through audience and creative testing (replace with your verified result).'] },
    ],
    projectConfig: { title: 'Campaigns & Projects', singular: 'Campaign', nameLabel: 'Campaign Name', techLabel: 'Channels / Tools', urlLabel: 'Campaign / Case Study URL', showGithub: false, showImage: true, metricLabel: 'Results (e.g. ROAS, leads)', descriptionPlaceholder: 'Objective, channels, your role and results.' },
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['marketing-professional', 'modern-professional', 'colorful-creative', 'ats-friendly'],
    highlightFields: ['linkedin', 'portfolio'],
    tips: ['Mention ad platforms and budgets you have managed.', 'Show results with metrics like CTR, CPL and ROAS.', 'Add Google / Meta certifications.'],
  },
  {
    name: 'Video Editor', slug: 'video-editor', icon: 'Clapperboard', color: '#dc2626', group: 'Media',
    description: 'Craft compelling visual stories through editing, motion graphics, colour grading and sound design.',
    skills: {
      technical: ['Adobe Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro', 'Video Editing', 'Motion Graphics', 'Color Grading', 'Sound Design', 'Audition', 'Subtitling', 'YouTube Optimization'],
      professional: ['Storytelling', 'Short-Form Content', 'Post-Production Workflow', 'Client Revisions', 'Asset Management'],
      soft: ['Creativity', 'Attention to Detail', 'Time Management', 'Collaboration', 'Receiving Feedback'],
    },
    summaries: [
      'Creative Video Editor with [X] years of experience in Premiere Pro, After Effects and DaVinci Resolve. Skilled at turning raw footage into engaging stories for YouTube, social media and brands.',
      'Detail-focused video editor experienced in colour grading, motion graphics and sound design, delivering polished content on tight deadlines.',
      'Video Editor specialising in short-form and long-form content, with a strong sense of pacing, storytelling and platform-specific formats.',
    ],
    objectives: ['Seeking a Video Editor role to create engaging visual content and grow within a creative production team.'],
    experienceExamples: [
      { title: 'Video Editor', bullets: ['Edited [X] videos per month for YouTube and social channels.', 'Created motion graphics and lower thirds in After Effects.', 'Colour graded footage in DaVinci Resolve to maintain a consistent brand look.', 'Collaborated with producers to meet deadlines and incorporate client feedback.'] },
    ],
    projectConfig: creativeProject('Video Projects', { nameLabel: 'Video / Production', urlLabel: 'Watch Link (YouTube / Vimeo)', metricLabel: 'Views / Outcome' }),
    recommendedSections: ['projects', 'awards'],
    recommendedTemplates: ['creative', 'designer-creative', 'modern-sidebar', 'colorful-creative'],
    highlightFields: ['portfolio'],
    tips: ['Link a showreel at the top of your CV.', 'Mention the software you are fluent in.', 'Include notable clients or channels you have edited for.'],
  },
  {
    name: 'Web Developer', slug: 'web-developer', icon: 'Globe', color: '#2563eb', group: 'Development',
    description: 'Build fast, responsive and accessible websites and web applications using modern technologies.',
    skills: {
      technical: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'MySQL', 'Git', 'GitHub', 'Tailwind CSS', 'REST APIs', 'WordPress', 'Responsive Design'],
      professional: ['Web Performance', 'Debugging', 'Version Control', 'Cross-Browser Compatibility', 'Deployment'],
      soft: ['Problem Solving', 'Teamwork', 'Communication', 'Continuous Learning', 'Time Management'],
    },
    summaries: [
      'Web Developer with [X] years of experience building responsive websites and web apps using HTML, CSS, JavaScript, React and Node.js. Focused on clean code, performance and great user experience.',
      'Passionate web developer skilled in front-end and back-end technologies, with hands-on experience deploying live projects and collaborating through Git and GitHub.',
      'Detail-oriented Web Developer who enjoys turning designs into fast, accessible and maintainable websites.',
    ],
    objectives: ['Aspiring Web Developer seeking an opportunity to build modern web applications and grow my skills in a collaborative team.'],
    experienceExamples: [
      { title: 'Web Developer', bullets: ['Developed and maintained [X] responsive websites using React and Tailwind CSS.', 'Built REST APIs with Node.js and Express connected to MongoDB.', 'Improved page load performance through code splitting and image optimisation.', 'Used Git and GitHub for version control and code reviews.'] },
    ],
    projectConfig: devProject('Live Projects'),
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['developer-portfolio', 'tech-professional', 'modern-professional', 'ats-friendly'],
    highlightFields: ['github', 'portfolio'],
    tips: ['Link to live projects and GitHub repositories.', 'Group skills by frontend, backend and tools.', 'Describe impact, not just technologies.'],
  },
  {
    name: 'Full Stack Developer', slug: 'full-stack-developer', icon: 'Layers', color: '#7c3aed', group: 'Development',
    description: 'Design and develop complete applications end-to-end, from user interfaces to APIs, databases and deployment.',
    skills: {
      technical: ['Frontend Development', 'Backend Development', 'REST APIs', 'Database Management', 'Authentication', 'Deployment', 'MERN Stack', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'TypeScript', 'Docker', 'Git'],
      professional: ['System Architecture', 'Code Review', 'Agile / Scrum', 'CI/CD', 'Testing'],
      soft: ['Problem Solving', 'Ownership', 'Communication', 'Mentoring', 'Adaptability'],
    },
    summaries: [
      'Full Stack Developer with [X] years of experience building end-to-end applications with the MERN stack. Experienced in REST API design, authentication, databases and cloud deployment.',
      'Versatile full stack engineer comfortable across frontend and backend, focused on scalable architecture, clean code and reliable delivery.',
      'Full Stack Developer who enjoys shipping complete features — from database schema to polished UI — and improving products through testing and iteration.',
    ],
    objectives: ['Seeking a Full Stack Developer role to build scalable web applications using modern JavaScript technologies.'],
    experienceExamples: [
      { title: 'Full Stack Developer', bullets: ['Built full-stack features using React, Node.js, Express and MongoDB.', 'Designed REST APIs with JWT authentication and role-based access.', 'Set up CI/CD pipelines and deployed applications to [platform].', 'Wrote unit and integration tests to improve reliability.'] },
    ],
    projectConfig: devProject('Projects'),
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['developer-portfolio', 'tech-professional', 'professional-two-column', 'ats-friendly'],
    highlightFields: ['github', 'portfolio'],
    tips: ['Show you can own features end-to-end.', 'Mention architecture decisions and deployment platforms.', 'Link production apps and repositories.'],
  },
  {
    name: 'Frontend Developer', slug: 'frontend-developer', icon: 'MonitorSmartphone', color: '#0ea5e9', group: 'Development',
    description: 'Create beautiful, responsive and accessible user interfaces with modern frontend frameworks.',
    skills: {
      technical: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Tailwind CSS', 'Responsive Design', 'UI Development', 'TypeScript', 'Next.js', 'Redux', 'Accessibility (WCAG)', 'Figma to Code', 'Jest', 'Vite'],
      professional: ['Component Architecture', 'Performance Optimization', 'Cross-Browser Testing', 'Design Systems', 'API Integration'],
      soft: ['Attention to Detail', 'Collaboration with Designers', 'Communication', 'Problem Solving', 'Creativity'],
    },
    summaries: [
      'Frontend Developer with [X] years of experience building responsive, accessible interfaces with React, TypeScript and Tailwind CSS. Passionate about pixel-perfect UI and performance.',
      'UI-focused developer skilled in turning Figma designs into reusable components and design systems that scale.',
      'Frontend Developer who cares about user experience, accessibility and fast load times across all devices.',
    ],
    objectives: ['Seeking a Frontend Developer role to craft responsive, accessible user interfaces with React.'],
    experienceExamples: [
      { title: 'Frontend Developer', bullets: ['Developed reusable React components used across [X] pages.', 'Converted Figma designs into responsive, accessible interfaces.', 'Integrated REST APIs and managed state with Context API / Redux.', 'Improved Lighthouse performance score from [X] to [X] (replace with your verified result).'] },
    ],
    projectConfig: devProject('Projects'),
    recommendedSections: ['projects'],
    recommendedTemplates: ['developer-portfolio', 'modern-sidebar', 'tech-professional', 'minimalist'],
    highlightFields: ['github', 'portfolio'],
    tips: ['Link a portfolio that shows your UI work.', 'Mention accessibility and performance practices.', 'List frameworks you are productive in.'],
  },
  {
    name: 'Backend Developer', slug: 'backend-developer', icon: 'Server', color: '#0f766e', group: 'Development',
    description: 'Build secure, scalable server-side systems, APIs and databases that power applications.',
    skills: {
      technical: ['Node.js', 'Express.js', 'Python', 'PHP', 'MongoDB', 'MySQL', 'REST APIs', 'Authentication', 'PostgreSQL', 'Redis', 'Docker', 'Laravel', 'Django', 'Microservices', 'AWS'],
      professional: ['API Design', 'Database Optimization', 'Security Best Practices', 'Caching', 'Logging & Monitoring'],
      soft: ['Analytical Thinking', 'Problem Solving', 'Teamwork', 'Documentation', 'Reliability'],
    },
    summaries: [
      'Backend Developer with [X] years of experience designing secure REST APIs and databases using Node.js, Express, MongoDB and MySQL.',
      'Server-side engineer focused on performance, security and maintainable architecture, with experience in authentication, caching and containerisation.',
      'Backend Developer who enjoys designing clean APIs and data models that make products reliable and easy to scale.',
    ],
    objectives: ['Seeking a Backend Developer role to build secure and scalable APIs and services.'],
    experienceExamples: [
      { title: 'Backend Developer', bullets: ['Designed and implemented REST APIs using Node.js and Express.', 'Modelled data in MongoDB / MySQL and optimised slow queries.', 'Implemented JWT authentication and role-based authorisation.', 'Containerised services with Docker for consistent deployments.'] },
    ],
    projectConfig: devProject('Projects', { urlLabel: 'API Docs / Live URL' }),
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['tech-professional', 'developer-portfolio', 'ats-friendly', 'compact-resume'],
    highlightFields: ['github'],
    tips: ['Mention scale: requests, users or data volume.', 'Highlight security and testing practices.', 'Link API documentation or repositories.'],
  },
  {
    name: 'Graphic Designer', slug: 'graphic-designer', icon: 'Palette', color: '#db2777', group: 'Design',
    description: 'Create visual identities, marketing materials and digital assets that communicate ideas beautifully.',
    skills: {
      technical: ['Adobe Photoshop', 'Illustrator', 'Canva', 'InDesign', 'Branding', 'Logo Design', 'Social Media Design', 'Typography', 'Print Design', 'Packaging Design', 'Figma'],
      professional: ['Visual Identity', 'Layout Design', 'Brand Guidelines', 'Client Presentations', 'Creative Direction'],
      soft: ['Creativity', 'Attention to Detail', 'Communication', 'Time Management', 'Receiving Feedback'],
    },
    summaries: [
      'Graphic Designer with [X] years of experience creating brand identities, social media visuals and print materials using Photoshop, Illustrator and Canva.',
      'Creative designer with a strong eye for typography, colour and layout, experienced in delivering on-brand assets for digital and print.',
      'Graphic Designer who translates brand strategy into clean, memorable visuals and consistent brand guidelines.',
    ],
    objectives: ['Seeking a Graphic Designer role to create impactful visual content for brands.'],
    experienceExamples: [
      { title: 'Graphic Designer', bullets: ['Designed logos and brand identities for [X] clients.', 'Created social media graphics and ad creatives for weekly campaigns.', 'Prepared print-ready files for brochures, posters and packaging.', 'Maintained brand guidelines to ensure visual consistency.'] },
    ],
    projectConfig: creativeProject('Portfolio Projects', { urlLabel: 'Behance / Dribbble Link' }),
    recommendedSections: ['projects', 'awards'],
    recommendedTemplates: ['designer-creative', 'creative', 'colorful-creative', 'elegant'],
    highlightFields: ['portfolio'],
    tips: ['Your portfolio link matters more than anything else.', 'Keep the CV itself clean and well-typeset.', 'Name brands or clients you have designed for.'],
  },
  {
    name: 'UI/UX Designer', slug: 'ui-ux-designer', icon: 'PenTool', color: '#9333ea', group: 'Design',
    description: 'Design intuitive digital products through research, wireframing, prototyping and polished interfaces.',
    skills: {
      technical: ['Figma', 'Adobe XD', 'Wireframing', 'Prototyping', 'User Research', 'UI Design', 'UX Design', 'Design Systems', 'Usability Testing', 'Information Architecture', 'Interaction Design', 'Sketch'],
      professional: ['User Journeys', 'Persona Development', 'Accessibility', 'Design Handoff', 'Stakeholder Workshops'],
      soft: ['Empathy', 'Communication', 'Critical Thinking', 'Collaboration', 'Storytelling'],
    },
    summaries: [
      'UI/UX Designer with [X] years of experience designing user-centred web and mobile products in Figma, from research and wireframes to high-fidelity prototypes.',
      'Product designer who combines user research with clean visual design to create intuitive, accessible experiences.',
      'UI/UX Designer experienced in design systems, usability testing and close collaboration with developers for smooth handoff.',
    ],
    objectives: ['Seeking a UI/UX Designer role to create intuitive and accessible digital experiences.'],
    experienceExamples: [
      { title: 'UI/UX Designer', bullets: ['Conducted user interviews and usability tests with [X] participants.', 'Created wireframes, user flows and interactive prototypes in Figma.', 'Built and maintained a component-based design system.', 'Worked with developers to ensure accurate implementation of designs.'] },
    ],
    projectConfig: creativeProject('Case Studies', { singular: 'Case Study', nameLabel: 'Case Study / Product', urlLabel: 'Case Study Link', metricLabel: 'Outcome' }),
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['designer-creative', 'minimalist', 'modern-sidebar', 'elegant'],
    highlightFields: ['portfolio', 'linkedin'],
    tips: ['Link case studies that show your process.', 'Mention research methods you use.', 'Show outcomes such as improved task success.'],
  },
  {
    name: 'Content Writer', slug: 'content-writer', icon: 'FileText', color: '#ca8a04', group: 'Content',
    description: 'Write engaging, well-researched content such as blogs, articles and web copy that informs and ranks.',
    skills: {
      technical: ['SEO Writing', 'Blog Writing', 'Research', 'Editing', 'Content Strategy', 'WordPress', 'Proofreading', 'Grammarly', 'Keyword Optimization', 'Technical Writing'],
      professional: ['Long-Form Content', 'Content Calendars', 'Style Guides', 'Interviewing', 'Fact-Checking'],
      soft: ['Creativity', 'Time Management', 'Adaptability', 'Attention to Detail', 'Self-Motivation'],
    },
    summaries: [
      'Content Writer with [X] years of experience producing SEO-optimised blogs, articles and web copy across [industries]. Skilled in research, editing and adapting tone to each audience.',
      'Versatile writer experienced in long-form content, content strategy and working with editorial style guides to deliver on-time, high-quality work.',
      'Content Writer passionate about clear, engaging writing that helps brands educate their audience and grow organic traffic.',
    ],
    objectives: ['Seeking a Content Writer role to create engaging, well-researched content that drives readership.'],
    experienceExamples: [
      { title: 'Content Writer', bullets: ['Wrote [X] SEO-optimised blog posts per month on [topics].', 'Researched topics and interviewed subject-matter experts.', 'Edited and proofread content to match the brand style guide.', 'Collaborated with the SEO team on keyword targeting and content briefs.'] },
    ],
    projectConfig: creativeProject('Published Work', { singular: 'Publication', nameLabel: 'Article / Piece Title', techLabel: 'Publication / Platform', urlLabel: 'Article Link', showImage: false }),
    recommendedSections: ['projects', 'publications'],
    recommendedTemplates: ['classic-professional', 'minimalist', 'elegant', 'ats-friendly'],
    highlightFields: ['portfolio'],
    tips: ['Link 3–5 of your best published samples.', 'Mention niches or industries you write for.', 'Keep your CV free of typos — it is your writing sample.'],
  },
  {
    name: 'Copywriter', slug: 'copywriter', icon: 'PenLine', color: '#b45309', group: 'Content',
    description: 'Write persuasive copy for ads, landing pages and emails that turns readers into customers.',
    skills: {
      technical: ['Sales Copy', 'Advertising Copy', 'Landing Pages', 'Email Copywriting', 'Conversion Optimization', 'A/B Testing', 'Brand Voice', 'UX Writing', 'Direct Response', 'Headline Writing'],
      professional: ['Messaging Strategy', 'Customer Research', 'Campaign Concepts', 'Editing', 'Briefing'],
      soft: ['Persuasion', 'Creativity', 'Empathy', 'Collaboration', 'Receiving Feedback'],
    },
    summaries: [
      'Copywriter with [X] years of experience writing conversion-focused ads, landing pages and email sequences. Skilled at turning customer insight into persuasive messaging.',
      'Creative copywriter experienced in brand voice development, campaign concepts and A/B testing headlines and calls to action.',
      'Conversion-minded Copywriter who writes clear, persuasive copy that supports measurable business goals.',
    ],
    objectives: ['Seeking a Copywriter position to craft persuasive copy for campaigns and digital products.'],
    experienceExamples: [
      { title: 'Copywriter', bullets: ['Wrote ad copy, landing pages and email sequences for [X] campaigns.', 'Developed brand voice guidelines with the marketing team.', 'A/B tested headlines and calls to action to improve conversions.', 'Collaborated with designers to align copy and visuals.'] },
    ],
    projectConfig: creativeProject('Portfolio / Campaigns', { singular: 'Campaign', nameLabel: 'Campaign / Brand', techLabel: 'Format (ads, email, landing page)', urlLabel: 'Sample Link', showImage: false, metricLabel: 'Results' }),
    recommendedSections: ['projects', 'awards'],
    recommendedTemplates: ['marketing-professional', 'minimalist', 'modern-professional', 'elegant'],
    highlightFields: ['portfolio'],
    tips: ['Your summary is a copy sample — make it sharp.', 'Show conversion results where you can verify them.', 'Link a portfolio of real samples.'],
  },
  {
    name: 'Photographer', slug: 'photographer', icon: 'Camera', color: '#475569', group: 'Media',
    description: 'Capture and edit striking images for portraits, events, products and brands.',
    skills: {
      technical: ['Photography', 'Lightroom', 'Photoshop', 'Photo Editing', 'Portrait Photography', 'Event Photography', 'Product Photography', 'Studio Lighting', 'Retouching', 'Color Correction', 'Drone Photography'],
      professional: ['Client Management', 'Shoot Planning', 'Composition', 'Image Licensing', 'Equipment Management'],
      soft: ['Creativity', 'Interpersonal Skills', 'Patience', 'Attention to Detail', 'Reliability'],
    },
    summaries: [
      'Photographer with [X] years of experience in portrait, event and product photography. Skilled in lighting, composition and editing in Lightroom and Photoshop.',
      'Creative photographer who builds rapport with clients and delivers polished, on-brand images on schedule.',
      'Professional photographer experienced in studio and on-location shoots, from planning to final retouching and delivery.',
    ],
    objectives: ['Seeking a Photographer role to deliver high-quality images for brands and events.'],
    experienceExamples: [
      { title: 'Photographer', bullets: ['Photographed [X] events including weddings, conferences and corporate functions.', 'Edited and retouched images in Lightroom and Photoshop.', 'Planned shoots with clients, including shot lists and lighting setups.', 'Delivered final galleries within agreed timelines.'] },
    ],
    projectConfig: creativeProject('Portfolio & Shoots', { singular: 'Shoot', nameLabel: 'Shoot / Client', techLabel: 'Equipment / Software', urlLabel: 'Gallery Link' }),
    recommendedSections: ['projects', 'awards', 'hobbies'],
    recommendedTemplates: ['designer-creative', 'creative', 'elegant', 'modern-sidebar'],
    highlightFields: ['portfolio'],
    tips: ['Lead with your portfolio / gallery link.', 'Mention your specialities (portraits, events, products).', 'List publications or exhibitions where your work appeared.'],
  },
  {
    name: 'Social Media Manager', slug: 'social-media-manager', icon: 'Share2', color: '#e11d48', group: 'Marketing',
    description: 'Grow brand communities across social platforms with strategy, content planning and analytics.',
    skills: {
      technical: ['Social Media Strategy', 'Facebook', 'Instagram', 'TikTok', 'LinkedIn', 'Content Planning', 'Analytics', 'Meta Business Suite', 'Canva', 'Hootsuite', 'Community Management', 'Influencer Marketing'],
      professional: ['Content Calendars', 'Brand Voice', 'Paid Social', 'Reporting', 'Trend Research'],
      soft: ['Creativity', 'Communication', 'Adaptability', 'Organisation', 'Customer Empathy'],
    },
    summaries: [
      'Social Media Manager with [X] years of experience growing brand communities on Instagram, TikTok, LinkedIn and Facebook through strategic content and analytics.',
      'Creative, data-aware social media professional skilled in content calendars, community management and paid social.',
      'Social Media Manager who blends trend awareness with brand strategy to build engaged audiences.',
    ],
    objectives: ['Seeking a Social Media Manager role to grow engaged communities and brand awareness.'],
    experienceExamples: [
      { title: 'Social Media Manager', bullets: ['Managed [X] social accounts across Instagram, TikTok and LinkedIn.', 'Planned monthly content calendars and coordinated with designers.', 'Analysed performance and reported insights to stakeholders.', 'Grew follower base by [X]% in [X] months (replace with your verified result).'] },
    ],
    projectConfig: { title: 'Campaigns', singular: 'Campaign', nameLabel: 'Campaign / Brand', techLabel: 'Platforms', urlLabel: 'Link', showGithub: false, showImage: true, metricLabel: 'Results (reach, engagement)', descriptionPlaceholder: 'Goal, content approach and outcome.' },
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['colorful-creative', 'marketing-professional', 'modern-sidebar', 'creative'],
    highlightFields: ['linkedin', 'portfolio'],
    tips: ['Name the platforms and account sizes you managed.', 'Show engagement metrics you can verify.', 'Link to standout campaigns.'],
  },
  {
    name: 'Freelancer', slug: 'freelancer', icon: 'Briefcase', color: '#0891b2', group: 'Business',
    description: 'Showcase independent client work, versatile skills and a strong portfolio of delivered projects.',
    skills: {
      technical: ['Client Management', 'Project Management', 'Communication', 'Portfolio', 'Freelance Projects', 'Upwork', 'Fiverr', 'Invoicing', 'Trello', 'Notion'],
      professional: ['Proposal Writing', 'Scope Management', 'Deadline Management', 'Negotiation', 'Client Retention'],
      soft: ['Self-Motivation', 'Reliability', 'Adaptability', 'Problem Solving', 'Professionalism'],
    },
    summaries: [
      'Independent professional with [X] years of freelance experience delivering [services] for clients in [industries]. Known for reliable communication, clear scoping and on-time delivery.',
      'Self-driven freelancer experienced in managing multiple clients and projects end-to-end, from proposal to final delivery.',
      'Freelancer with a portfolio of completed client projects and strong client-management skills.',
    ],
    objectives: ['Seeking new freelance or full-time opportunities where I can apply my client-delivery experience.'],
    experienceExamples: [
      { title: 'Freelance [Your Service]', bullets: ['Completed [X] projects for clients on [platforms / direct].', 'Managed scope, timelines and communication independently.', 'Maintained a [X]-star rating across [X] reviews (replace with your verified figures).', 'Built long-term relationships with repeat clients.'] },
    ],
    projectConfig: { title: 'Freelance Projects', singular: 'Project', nameLabel: 'Project / Client', techLabel: 'Skills / Tools Used', urlLabel: 'Project Link', showGithub: false, showImage: true, metricLabel: 'Client Outcome', descriptionPlaceholder: 'Client need, what you delivered and the result.' },
    recommendedSections: ['projects', 'references'],
    recommendedTemplates: ['modern-sidebar', 'professional-two-column', 'modern-professional', 'compact-resume'],
    highlightFields: ['portfolio', 'website'],
    tips: ['Treat major clients like employers in your experience section.', 'Add client references with their permission.', 'Link a portfolio of delivered projects.'],
  },
  {
    name: 'Data Analyst', slug: 'data-analyst', icon: 'BarChart3', color: '#0284c7', group: 'Data',
    description: 'Turn raw data into insights and dashboards that help teams make better decisions.',
    skills: {
      technical: ['Excel', 'SQL', 'Python', 'Power BI', 'Tableau', 'Data Visualization', 'Data Cleaning', 'Pandas', 'Statistics', 'Google Sheets', 'Looker Studio', 'R'],
      professional: ['Dashboard Design', 'KPI Reporting', 'A/B Test Analysis', 'Data Storytelling', 'Requirements Gathering'],
      soft: ['Analytical Thinking', 'Attention to Detail', 'Communication', 'Curiosity', 'Problem Solving'],
    },
    summaries: [
      'Data Analyst with [X] years of experience using SQL, Python and Power BI to clean data, build dashboards and deliver insights to stakeholders.',
      'Analytical professional skilled in data cleaning, visualisation and statistical analysis, with a focus on clear, decision-ready reporting.',
      'Data Analyst who enjoys translating complex datasets into simple stories that drive action.',
    ],
    objectives: ['Seeking a Data Analyst role to turn data into actionable business insights.'],
    experienceExamples: [
      { title: 'Data Analyst', bullets: ['Wrote SQL queries to extract and analyse data from [database].', 'Built Power BI / Tableau dashboards tracking [X] KPIs.', 'Cleaned and transformed datasets using Python (Pandas).', 'Presented findings and recommendations to stakeholders.'] },
    ],
    projectConfig: devProject('Data Projects', { singular: 'Data Project', techLabel: 'Tools / Languages', urlLabel: 'Dashboard / Report Link', metricLabel: 'Key Insight / Impact' }),
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['ats-friendly', 'tech-professional', 'professional-two-column', 'compact-resume'],
    highlightFields: ['github', 'linkedin'],
    tips: ['Link public dashboards or notebooks.', 'Mention dataset sizes and business questions answered.', 'Add certifications (Google, Microsoft, etc.).'],
  },
  {
    name: 'Mobile App Developer', slug: 'mobile-app-developer', icon: 'Smartphone', color: '#059669', group: 'Development',
    description: 'Build smooth, high-performance mobile apps for Android and iOS.',
    skills: {
      technical: ['React Native', 'Flutter', 'Kotlin', 'Swift', 'Android Development', 'iOS Development', 'Dart', 'Firebase', 'REST APIs', 'Expo', 'Jetpack Compose', 'SwiftUI', 'Git'],
      professional: ['App Store Deployment', 'Mobile UI/UX', 'Performance Optimization', 'Push Notifications', 'Offline Storage'],
      soft: ['Problem Solving', 'Attention to Detail', 'Teamwork', 'Communication', 'Continuous Learning'],
    },
    summaries: [
      'Mobile App Developer with [X] years of experience building cross-platform apps with React Native and Flutter, and native features in Kotlin and Swift.',
      'Mobile engineer focused on smooth performance, clean UI and reliable releases to the Google Play Store and Apple App Store.',
      'Mobile App Developer who enjoys building user-friendly apps and integrating APIs, Firebase and device features.',
    ],
    objectives: ['Seeking a Mobile App Developer role to build high-quality Android and iOS applications.'],
    experienceExamples: [
      { title: 'Mobile App Developer', bullets: ['Developed cross-platform apps using React Native / Flutter.', 'Integrated REST APIs, Firebase authentication and push notifications.', 'Published and maintained [X] apps on Google Play and the App Store.', 'Optimised app startup time and reduced crashes.'] },
    ],
    projectConfig: devProject('Apps & Projects', { singular: 'App', nameLabel: 'App Name', urlLabel: 'Play Store / App Store Link' }),
    recommendedSections: ['projects'],
    recommendedTemplates: ['tech-professional', 'developer-portfolio', 'modern-sidebar', 'ats-friendly'],
    highlightFields: ['github', 'portfolio'],
    tips: ['Link to published apps on the stores.', 'Mention platforms and frameworks clearly.', 'Include download counts or ratings only if verifiable.'],
  },
  {
    name: 'Software Engineer', slug: 'software-engineer', icon: 'Code2', color: '#4f46e5', group: 'Development',
    description: 'Design, build and test reliable software systems using strong engineering fundamentals.',
    skills: {
      technical: ['Data Structures', 'Algorithms', 'Object-Oriented Programming', 'Software Development', 'Testing', 'System Design', 'Git', 'Java', 'Python', 'C++', 'JavaScript', 'SQL', 'Linux', 'Cloud (AWS / Azure / GCP)'],
      professional: ['Code Review', 'Agile / Scrum', 'CI/CD', 'Debugging', 'Technical Documentation'],
      soft: ['Problem Solving', 'Collaboration', 'Communication', 'Ownership', 'Mentoring'],
    },
    summaries: [
      'Software Engineer with [X] years of experience designing and building reliable software using strong fundamentals in data structures, algorithms and OOP.',
      'Engineer focused on clean, tested and maintainable code, with experience in system design, code reviews and agile delivery.',
      'Software Engineer who enjoys solving complex problems and collaborating across teams to ship high-quality products.',
    ],
    objectives: ['Seeking a Software Engineer role to build scalable, well-tested software and grow as an engineer.'],
    experienceExamples: [
      { title: 'Software Engineer', bullets: ['Designed and implemented features in [language / framework].', 'Wrote unit and integration tests, raising coverage to [X]%.', 'Participated in code reviews and system design discussions.', 'Improved performance of [component] by optimising algorithms and queries.'] },
    ],
    projectConfig: devProject('Projects'),
    recommendedSections: ['projects', 'certifications'],
    recommendedTemplates: ['ats-friendly', 'tech-professional', 'classic-professional', 'experienced-professional'],
    highlightFields: ['github', 'linkedin'],
    tips: ['Lead with impact and the scale of the systems you built.', 'Keep layout ATS-friendly for large companies.', 'Mention languages and system design experience.'],
  },
];

export default categories.map((c, i) => ({ ...c, order: i + 1 }));
