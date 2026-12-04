export const site = {
	name: 'Ahmad Ghozali',
	monogram: 'AG',
	role: 'Backend Engineer',
	shortBio:
		'I design, build, and operate backend systems that stay predictable under load — from ERP transactions and decoupled REST APIs to Linux, Nginx, Docker, and database replication.',
	description:
		'Backend engineer based in Bandung, Indonesia focused on reliable APIs, ERP transaction modelling, Linux/Nginx infrastructure, and production operations.',
	url: 'https://ahmadghozali.my.id',
	email: 'radengozal@gmail.com',
	location: 'Bandung, Indonesia',
	availability: 'Open to backend and platform engineering work.',
	version: '0.1.0',
	repoUrl: 'https://github.com/ICT154/portofolio',
	githubUrl: 'https://github.com/ICT154',
	linkedinUrl: 'https://www.linkedin.com/in/ahmad-ghozali-112821209/',
	heroStack: 'TypeScript · Bun / Node.js · PHP / Laravel · MySQL · Nginx · Docker'
} as const;

export const navigation = [
	{ href: '/', label: 'Home' },
	{ href: '/projects', label: 'Projects' },
	{ href: '/writing', label: 'Writing' },
	{ href: '/playground', label: 'API' },
	{ href: '/security', label: 'Security' },
	{ href: '/about', label: 'About' }
] as const;

export type StackGroup = {
	title: string;
	kicker: string;
	items: string[];
	detail: string;
};

export const stackGroups: StackGroup[] = [
	{
		title: 'Languages & Frameworks',
		kicker: 'Production',
		items: [
			'TypeScript',
			'PHP / Laravel',
			'Bun / Node.js',
			'Elysia',
			'Next.js / Svelte 5',
			'Python'
		],
		detail:
			'Typed boundaries, clean service layers, and maintainable web and API codebases built to evolve cleanly.'
	},
	{
		title: 'Databases & API Design',
		kicker: 'Data layer',
		items: [
			'MySQL / MariaDB',
			'PostgreSQL',
			'SQL Server',
			'DB Replication',
			'REST APIs',
			'Webhooks & SSE'
		],
		detail:
			'Transactional schema design for ERP and financial workflows, cross-server replication, and real-time event delivery.'
	},
	{
		title: 'Infrastructure & Operations',
		kicker: 'Operations',
		items: ['Linux (Ubuntu)', 'Nginx', 'Docker', 'Certbot SSL', 'GitHub Actions', 'QA & Security'],
		detail:
			'Reverse proxy routing, automated TLS, containerized deployments, structured logs, and pre-release security testing.'
	}
];

export type ExperienceItem = {
	role: string;
	company: string;
	period: string;
	summary: string;
	highlights: string[];
	stack: string[];
};

export const experience: ExperienceItem[] = [
	{
		role: 'Web Application Developer (Backend Focus)',
		company: 'Footprint IT',
		period: 'Jan 2024 – Present',
		summary:
			'Core ERP transaction systems, decoupled retail APIs, and Ubuntu/Nginx production infrastructure.',
		highlights: [
			'Designed and built core ERP modules — Purchase Invoice, Purchase Return, Sales Order/Invoice, Stock Opname, and Transfer Stock — using PHP/Laravel and MySQL/MariaDB.',
			'Built Glup Management System with a decoupled Laravel 11 admin/API backend and a Next.js seller application synchronized in real time over authenticated REST APIs.',
			'Managed Ubuntu Linux servers, Nginx reverse-proxy configuration, automated SSL provisioning, and cross-server database replication for high availability.'
		],
		stack: ['PHP', 'Laravel 11', 'MySQL / MariaDB', 'Next.js', 'Nginx', 'Ubuntu']
	},
	{
		role: 'Web Application Developer',
		company: 'PT Lintas Teknologi Madani',
		period: 'Nov 2020 – Dec 2023',
		summary:
			'End-to-end custom client web applications across healthcare, finance, and public-sector operations, plus hospital QA and security testing.',
		highlights: [
			'Delivered 11+ client web applications from database schema and architecture design through production deployment — including a hospital management system (SIMRS), an investment fund management app, a national tuberculosis statistics dashboard, and E-Office systems.',
			'Improved production reliability through structured error handling, root-cause debugging, and SQL query/performance tuning across MySQL and SQL Server.',
			'Led Quality Assurance and Security Testing for the HASRAT hospital information system to verify module stability and security prior to release.'
		],
		stack: [
			'PHP',
			'Laravel',
			'CodeIgniter 3',
			'JavaScript',
			'MySQL',
			'SQL Server',
			'QA & Security Testing'
		]
	},
	{
		role: 'Independent & Open-Source Backend Engineer',
		company: 'Selected Projects',
		period: '2025 – Present',
		summary:
			'Self-hosted infrastructure tooling and lightweight messaging services built with Bun and TypeScript.',
		highlights: [
			'Built LitePanel, a self-hosted server control panel using Bun, TypeScript, and Svelte 5 with automated Nginx routing, Certbot SSL integration, SSE live log streaming, and 200+ automated tests.',
			'Authored Elysia WhatsApp Bot API, a multi-session REST API and webhook gateway built on Bun, ElysiaJS, Baileys, and Docker.'
		],
		stack: ['TypeScript', 'Bun', 'Elysia', 'Svelte 5', 'Nginx', 'Docker']
	}
];

export type CredentialItem = {
	title: string;
	issuer: string;
	period: string;
	note?: string;
	kind: 'Education' | 'Certification';
};

export const credentials: CredentialItem[] = [
	{
		kind: 'Education',
		title: 'D3 Manajemen Informatika',
		issuer: 'Politeknik Praktisi Bandung',
		period: '2022 – 2024'
	},
	{
		kind: 'Education',
		title: 'Software Engineering (RPL)',
		issuer: 'SMK TI Garuda Nusantara Cimahi',
		period: '2019 – 2021',
		note: 'Started working professionally as a web developer in Nov 2020 prior to graduation.'
	},
	{
		kind: 'Certification',
		title: 'AWS AI Academy 2026',
		issuer: 'Cloud Architecture, Python & Machine Learning Scholarship',
		period: '2026'
	},
	{
		kind: 'Certification',
		title: 'Google Maps Platform Innovator',
		issuer: 'Google Developer Program',
		period: '2024'
	},
	{
		kind: 'Certification',
		title: 'Pengantar Akuntansi',
		issuer: 'MySkill',
		period: '2023',
		note: 'Domain foundation for ERP purchasing, inventory, and financial ledger logic.'
	}
];

export type ArchivedProject = {
	year: number;
	title: string;
	client: string;
	category: 'Operational System' | 'Company Profile';
	domain: string;
	summary: string;
};

export const archivedProjects: ArchivedProject[] = [
	{
		year: 2023,
		title: 'Hospital Management Information System (SIMRS)',
		client: 'Regional Public Hospital, Riau Islands',
		category: 'Operational System',
		domain: 'Healthcare',
		summary:
			'Hospital operational modules supporting clinical administration, patient records, and service workflows.'
	},
	{
		year: 2023,
		title: 'National Tuberculosis Statistics Dashboard',
		client: 'National Public Health Consortium',
		category: 'Operational System',
		domain: 'Public Health',
		summary:
			'Reporting dashboard aggregating regional tuberculosis program metrics and operational indicators.'
	},
	{
		year: 2023,
		title: 'Water & Sanitation Program System',
		client: 'International Development Water Program',
		category: 'Operational System',
		domain: 'Public Sector',
		summary:
			'Program tracking and data management web application for regional water and sanitation initiatives.'
	},
	{
		year: 2023,
		title: 'Health Foundation Portal',
		client: 'National Health Foundation',
		category: 'Company Profile',
		domain: 'Healthcare',
		summary:
			'Public-facing institutional website and content management interface for health advocacy programs.'
	},
	{
		year: 2023,
		title: 'Police General Hospital Website',
		client: 'Regional Police Hospital, Bandung',
		category: 'Company Profile',
		domain: 'Healthcare',
		summary: 'Institutional web portal presenting hospital services, schedules, and public updates.'
	},
	{
		year: 2023,
		title: 'Health Consortium Website',
		client: 'National Public Health Consortium',
		category: 'Company Profile',
		domain: 'Public Health',
		summary:
			'Organizational web portal publishing consortium publications, field programs, and public resources.'
	},
	{
		year: 2022,
		title: 'Investment Fund Management Application',
		client: 'National Credit Rating Agency',
		category: 'Operational System',
		domain: 'Finance',
		summary:
			'Internal web application for recording, tracking, and reporting structured investment fund operations.'
	},
	{
		year: 2022,
		title: 'E-Office Administration System',
		client: 'Municipal Wastewater Utility',
		category: 'Operational System',
		domain: 'Government',
		summary:
			'Digital correspondence, internal document routing, and administrative workflow application.'
	},
	{
		year: 2022,
		title: 'Municipal Utility Public Portal',
		client: 'Municipal Wastewater Utility',
		category: 'Company Profile',
		domain: 'Government',
		summary: 'Public information website covering municipal utility services and customer guidance.'
	},
	{
		year: 2021,
		title: 'Waqf Land Management & Mapping System',
		client: 'Regional Civic Organization',
		category: 'Operational System',
		domain: 'Civic',
		summary:
			'Asset registry and geographic mapping application for cataloging and monitoring waqf land parcels.'
	},
	{
		year: 2021,
		title: 'VPS & Cloud Marketplace Platform',
		client: 'Local Cloud Hosting Provider',
		category: 'Operational System',
		domain: 'Cloud',
		summary:
			'Web marketplace and order management portal for provisioning virtual private servers and cloud packages.'
	}
];

export type SecurityPractice = {
	title: string;
	detail: string;
	source: string;
};

export const securityPractices: SecurityPractice[] = [
	{
		title: 'Security headers & CSP',
		detail:
			'Content Security Policy with script hashes and frame-ancestors none, HSTS on HTTPS, frame denial, and strict referrer and permissions policies.',
		source: 'src/hooks.server.ts'
	},
	{
		title: 'Input validation',
		detail:
			'JSON body size limits, strict media-type checks, full-origin verification, and Zod schema validation before any handler runs.',
		source: 'src/lib/server/http.ts'
	},
	{
		title: 'Abuse resistance',
		detail:
			'Bounded per-IP sliding-window counter rate limits with Retry-After responses, backed by separate Nginx edge zones in production.',
		source: 'src/lib/server/rate-limit.ts'
	},
	{
		title: 'Secrets & dependencies',
		detail:
			'Runtime configuration through environment variables, no secrets in source control, and lockfile-based installs in CI.',
		source: '.env.example'
	},
	{
		title: 'Container hardening',
		detail:
			'Non-root runtime user, read-only root filesystem, log rotation, and a health check used by the deployment pipeline.',
		source: 'Dockerfile'
	},
	{
		title: 'Operational visibility',
		detail:
			'Structured request logs with request IDs and latency, plus a cached, singleflight-deduplicated status endpoint for configured services.',
		source: 'src/lib/server/status.ts'
	}
];

export function sourceUrl(path: string): string {
	return `${site.repoUrl}/blob/main/${path}`;
}
