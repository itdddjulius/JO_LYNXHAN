# LYNXHAN_DOCKER - local Docker Compose

From the extracted LYNXHAN_DOCKER directory, run docker compose up and open http://localhost:8080. The service builds Dockerfile, serves dist/ using FrankenPHP/PHP 8.4 and checks /health. Run docker compose down to stop it. Run docker compose up --build after application changes. See README for background mode, logs and alternative ports.

Docker Engine and the Compose v2 plugin must be installed and running. The first build needs Internet access to download the base image. Existing Vercel deployment instructions follow and remain separate from local Compose execution.

---

# Deploy LYNXHAN to Vercel

Prepared 30 November 2026 for https://vercel.com/itdddjuliusgmailcoms-projects.

## Deployment layout

The repository root must contain Dockerfile.vercel, Caddyfile, vercel.json and dist/. Select the Container framework preset. Dockerfile.vercel packages FrankenPHP with PHP 8.4, copies the static application and starts its HTTP server. Caddy serves dist/ and executes PHP entry routes. Vercel terminates public HTTPS. PORT defaults to 80 inside the image.

Vercel's current Container runtime is beta. Confirm that it is available in the selected account and review its billing in that account. This package follows the documented Container preset. Its Docker build and a real Vercel deployment have not been executed in this workspace. The archived community vercel-php runtime is not needed by this deployment.

Sources checked 30 November 2026:
https://vercel.com/kb/guide/deploy-php-on-vercel-with-docker
https://vercel.com/changelog/deploy-a-container-from-a-plain-dockerfile

## Deploy with the Vercel CLI

Install the current Vercel CLI using its official instructions. The CLI is deployment tooling, separate from the PHP application runtime. In the extracted LYNXHAN directory, run:

    vercel login
    vercel link --scope itdddjuliusgmailcoms-projects

Select or create the lynxhan project in that scope when prompted. The account must have access to this scope. Inspect the resulting project link and keep the project root set to this directory, not dist/. The local .vercel directory is account-specific and is deliberately absent from the deliverable.

Run a preview deployment:

    vercel deploy --scope itdddjuliusgmailcoms-projects

Inspect the returned preview URL, its /health route, uploads, demo, document workers and AI settings. When satisfied, deploy production:

    vercel deploy --prod --scope itdddjuliusgmailcoms-projects

These commands are instructions to execute with your own signed-in account. No Vercel account changes, repository push or deployment were performed during packaging.

CLI reference: https://vercel.com/docs/cli/link
Scope reference: https://vercel.com/docs/cli/global-options

## Deploy through Git integration

Commit the generated LYNXHAN project to the repository/branch you intend to deploy. In your Vercel project dashboard choose Add New > Project, import that Git repository and select the requested team. Set Root Directory to the directory containing Dockerfile.vercel and vercel.json. Framework must be Container. The Docker build owns the build and start commands. An Output Directory override of dist is inappropriate for this container deployment. No npm or Composer dependency installation is required by the application image.

Keep vendor/ and sample/ inside dist/. PDF.js needs its worker at vendor/pdf.worker.min.js. PDF, XLSX and PPTX parsing are browser operations; original uploads and review overlays are not written to a Vercel filesystem.

## Local PHP execution

Install PHP 8.4 or newer. From the extracted project root:

    php -S 127.0.0.1:8080 -t dist router.php

Open http://localhost:8080. Check http://localhost:8080/health for JSON identifying LYNXHAN and the PHP runtime. The PHP development server is for local verification; Vercel uses FrankenPHP/Caddy.

To test the container on a machine with Docker:

    docker build -f Dockerfile.vercel -t lynxhan .
    docker run --rm -p 8080:80 lynxhan

Open the same local URL and /health. The container is stateless. No database, PHP session store or server upload directory is required for existing behaviour.

## AI settings and environment variables

No shared provider key is needed to start the application. Users choose their AI provider and enter their own key in the existing interface. Requests go directly from the browser to that provider, as in the original repository. This deployment does not add a proxy or change provider billing. Models, account access and CORS remain controlled by external providers. Custom engines retain their existing chat/Responses compatibility and endpoint trust confirmation.

Do not add provider keys to Git, the Dockerfile, the static JavaScript or a public Vercel environment variable. A future centrally funded service would need a separately designed authenticated server-side integration.

## Deployment acceptance checklist

1. Root returns the LYNXHAN HTML page. /health returns status ok. A missing path returns 404.
2. Load example displays three fictional documents and six evidence records.
3. Upload the sample searchable PDF, PPTX and XLSX separately and as a batch.
4. Open Evidence, inspect a record, save a labelled review overlay, append content and export it.
5. Open Sheet calculator and verify an original numeric calculation.
6. Configure an engine with your own key and send a question. Inspect exact source quotations.
7. Confirm question history, draft reuse, clipboard fallback and transcript export.
8. Confirm both documentation bars, Contact, language selection, PDF guide and original design PDF.
9. Production /qa/ and /qa-ai/models return 404. Those local fictional routes are absent from the Docker image.

## Maintenance

Update the bundled Markdown with php bundle-docs.php after editing documentation. Run node --test tests/*.cjs for JavaScript and HTTP regression checks. PHP HTTP checks use the installed php command or the explicit PHP_BINARY environment variable. Node is only an optional development test runner. Application startup and container operation use PHP with HTML/CSS/JavaScript assets.
