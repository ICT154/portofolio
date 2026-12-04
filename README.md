# Portfolio

Backend engineering portfolio built with SvelteKit, Svelte 5, and adapter-node. It includes project case studies, technical writing, a live API playground, an OpenAPI document, service status, and documented security controls.

## Stack

- SvelteKit 3, Svelte 5, TypeScript, Vite
- mdsvex for project and writing content
- adapter-node for live API routes and health checks
- Zod for request validation
- Vitest for unit tests
- Docker, Nginx, GitHub Actions

## Local development

```sh
npm install
npm run dev
```

Open `http://localhost:5173`.

## Verification

```sh
npm run check
npm run lint
npm run test:unit -- --run
npm run test:e2e
npm run build
```

The production build uses adapter-node. A static host cannot serve the live API endpoints; the app needs a Node runtime.

## Configuration

Copy the environment template and replace the placeholders:

```sh
cp .env.example .env
```

| Variable          | Purpose                                                         |
| ----------------- | --------------------------------------------------------------- |
| `PORT`            | Node server port. Defaults to `3000`.                           |
| `ORIGIN`          | Public origin, including scheme. Required behind a proxy.       |
| `ADDRESS_HEADER`  | Trusted client IP header from Nginx (`x-real-ip`).              |
| `PROTOCOL_HEADER` | Trusted protocol header from Nginx (`x-forwarded-proto`).       |
| `BODY_SIZE_LIMIT` | Adapter-node request body ceiling.                              |
| `APP_VERSION`     | Version returned by `/api/health` and `/openapi.json`.          |
| `STATUS_TARGETS`  | JSON array of `{ "name": "...", "url": "https://..." }`, max 5. |

`STATUS_TARGETS` example:

```json
[{ "name": "API", "url": "https://api.example.com/health" }]
```

## Content

- Site identity, links, stack, and security copy: `src/lib/config/site.ts`
- Projects: `src/content/projects/*.md`
- Writing: `src/content/writing/*.md`

Replace all placeholder identity, links, metrics, and project descriptions before publishing. Project entries are filtered out when required frontmatter fields are missing or invalid. Keep `timeframe` as a quoted string in frontmatter.

## API

| Endpoint           | Purpose                                   |
| ------------------ | ----------------------------------------- |
| `/api/health`      | Liveness, uptime, version, timestamp      |
| `/api/v1/status`   | Cached, singleflight dependency status    |
| `/api/v1/projects` | Project list, validated `tag` and `limit` |
| `/api/v1/echo`     | Validated POST echo for the playground    |
| `/openapi.json`    | Dynamic OpenAPI 3.1 document              |
| `/rss.xml`         | RSS 2.0 feed for technical writing        |

The status and echo endpoints are rate limited in memory. The limit is per Node process; use a shared store if you run multiple instances.

## Docker

```sh
docker compose up -d --build
```

The app binds to `127.0.0.1:3000`. The container runs as a non-root user with a read-only root filesystem, a health check, and bounded JSON logs.

## VPS deployment

Assumptions: Ubuntu or Debian VPS, DNS already points at the server, and the repository can be cloned on the server.

```sh
git clone https://github.com/ICT154/portofolio.git /srv/portofolio
cd /srv/portofolio
cp .env.example .env
```

Edit `.env` and set the real `ORIGIN`, `STATUS_TARGETS`, and `APP_VERSION`.

```sh
docker compose up -d --build
sudo cp deploy/nginx.conf /etc/nginx/sites-available/portfolio
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/portfolio
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d ahmadghozali.my.id
```

Confirm `server_name` in `deploy/nginx.conf` and the Certbot command match `ahmadghozali.my.id`.

## GitHub Actions

`ci.yml` runs on pushes and pull requests:

- install from the lockfile
- type check
- format and lint
- unit tests
- production build
- Playwright browser smoke tests

`deploy.yml` runs after a successful `main` CI run, or manually. It connects to the VPS and runs:

```sh
git reset --hard "$GITHUB_SHA"
docker compose up -d --build
docker image prune -f
```

Configure these repository secrets:

| Secret                | Value                                                                |
| --------------------- | -------------------------------------------------------------------- |
| `VPS_HOST`            | Server hostname or IP                                                |
| `VPS_USER`            | SSH user with Docker access                                          |
| `VPS_SSH_KEY`         | Private SSH key for that user                                        |
| `VPS_SSH_KNOWN_HOSTS` | Optional pinned `known_hosts` entry (recommended over `ssh-keyscan`) |
| `VPS_APP_DIR`         | Absolute clone path, for example `/srv/portofolio`                   |

The deploy workflow discards local changes in the VPS clone. Keep runtime configuration in `.env`, never in tracked files.

## Operations

- Health check: `curl http://127.0.0.1:3000/api/health`
- Container logs: `docker compose logs -f app`
- Restart: `docker compose restart app`
- Rebuild: `docker compose up -d --build`
- Rollback: reset the VPS clone to a previous commit and rebuild

## Before publishing

- Confirm `ORIGIN=https://ahmadghozali.my.id` matches the public HTTPS URL
- Configure `STATUS_TARGETS` in `.env` if you want external health probes
- Configure GitHub Actions secrets (`VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_SSH_KNOWN_HOSTS`, `VPS_APP_DIR`)
