export type HttpMethod = 'GET' | 'POST';

export type PlaygroundPreset = {
	label: string;
	body: string;
};

export type PlaygroundEndpoint = {
	id: string;
	method: HttpMethod;
	path: string;
	label: string;
	description: string;
	body?: string;
	supportsProjectQuery?: boolean;
	presets?: PlaygroundPreset[];
};

export const endpoints: PlaygroundEndpoint[] = [
	{
		id: 'projects',
		method: 'GET',
		path: '/api/v1/projects',
		label: 'GET /api/v1/projects',
		description:
			'List public case-study metadata with optional tag and limit filters. Read limit: 60/min per IP.',
		supportsProjectQuery: true
	},
	{
		id: 'echo',
		method: 'POST',
		path: '/api/v1/echo',
		label: 'POST /api/v1/echo',
		description:
			'Validate and echo a JSON body. Write limit: 10/min per IP; body limit: 8 KB; unknown fields rejected.',
		body: '{\n  "message": "Hello from the playground",\n  "count": 3\n}',
		presets: [
			{
				label: 'Valid payload',
				body: '{\n  "message": "Hello from the playground",\n  "count": 3\n}'
			},
			{
				label: 'Unknown field (422)',
				body: '{\n  "message": "Strict schema test",\n  "count": 1,\n  "unexpected": true\n}'
			},
			{
				label: 'Empty message (422)',
				body: '{\n  "message": "   ",\n  "count": 1\n}'
			}
		]
	},
	{
		id: 'status',
		method: 'GET',
		path: '/api/v1/status',
		label: 'GET /api/v1/status',
		description:
			'Check the application and configured dependencies (cached 15s, singleflight deduplicated). Status limit: 30/min.'
	},
	{
		id: 'health',
		method: 'GET',
		path: '/api/health',
		label: 'GET /api/health',
		description: 'Fast liveness probe used by the deployment health check.'
	},
	{
		id: 'openapi',
		method: 'GET',
		path: '/openapi.json',
		label: 'GET /openapi.json',
		description: 'The OpenAPI 3.1 document for these endpoints.'
	}
];

export function defaultBody(endpoint: PlaygroundEndpoint): string {
	return endpoint.body ?? '';
}
