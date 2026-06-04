## ShopCo Frontend

This Vite + React app powers the customer-facing experience for ShopCo. It consumes the Node/Express backend in `/Backend` and relies on a configurable API base URL so you can switch between local and deployed servers without touching the code.

### Prerequisites

- Node.js 18+
- npm 9+

### Quick start

1. Install dependencies:

	```bash
	npm install
	```

2. Copy the environment template and adjust the backend URL as needed:

	```bash
	cp .env.example .env
	# Edit .env and set VITE_API_BASE_URL (defaults to http://localhost:3000)
	```

3. Run the dev server:

	```bash
	npm run dev
	```

4. Build for production:

	```bash
	npm run build
	```

### Environment variables

| Name                | Description                                            | Default               |
| ------------------- | ------------------------------------------------------ | --------------------- |
| `VITE_API_BASE_URL` | Base URL for the backend REST API (no trailing slash). | `http://localhost:3000` |

When you deploy the backend elsewhere (e.g., Vercel), update this value so all API calls automatically target the correct database.
