# LYNXHAN_DOCKERqa

## Visit LIVE at - https://jolynxhan-bgqs6w44u-itdddjuliusgmailcoms-projects.vercel.app

## Vercel registry-push failure

The supplied log fails during buildah push to vcr.vercel.com with exit 125. It stops before the detailed cause, so authentication, registry availability, network or image-format causes cannot be distinguished. This QA version avoids that failing stage by deploying the browser application as static assets. It does not repair Vercel's registry service itself.

All document parsing, review overlays, AI integrations, citations, calculations, URL exploration and history remain in the existing browser modules. PHP remains the Docker/local HTTP runtime. On Vercel, HTML and assets are delivered directly; /health and /api/health return generated static JSON reporting runtime static. PHP is not executed or exposed there. The build script uses Node only as deployment tooling, without external dependencies.

## Deploy the replacement to Vercel

Replace the old deployed project files with this version. Delete the obsolete root Dockerfile and Dockerfile.vercel from the old repository: copying the new ZIP on top does not remove old files. The sole Dockerfile in this release is docker/Dockerfile for Compose.

In your Vercel jo_lynxhan project under itdddjuliusgmailcoms-projects, open Settings > Build and Deployment. Change Framework Preset from Container to Other. Set Root Directory to the folder containing this vercel.json, not dist or docker. The committed vercel.json sets build command node scripts/build-vercel.mjs, output .vercel-static and an empty install command. Clear obsolete container-specific overrides. Deploy a NEW deployment from the updated commit; retrying the old deployment uses the old configuration.

Optional CLI from this project root:

    vercel link --scope itdddjuliusgmailcoms-projects
    vercel deploy --scope itdddjuliusgmailcoms-projects

Select the existing jo_lynxhan project when linking. Check the preview before production:

    vercel deploy --prod --scope itdddjuliusgmailcoms-projects

The new build must log Built .vercel-static and must not invoke buildah or push an image. If it still does, the project is using an old commit, wrong root or Container preset. Check those settings. This release has not been deployed to your account here.

## Docker Compose remains supported

With Docker running, open this extracted folder and run:

    docker compose up

Open http://localhost:8080. To stop, run docker compose down. To rebuild after updates, run docker compose up --build. Set LYNXHAN_PORT=8081 in .env to use a different host port. The PHP health endpoint remains available in Docker. The image uses docker/Dockerfile with the repository root as its build context.

## Verification and limits

See QA-results.txt and Tests for current regression results. Local static-build checks cover complete asset copying, exclusion of PHP source, static health metadata and preservation of original browser assets. Docker/PHP and a live Vercel account deployment are unavailable in this workspace. No provider keys are included. Model access and URL extraction remain subject to provider and destination CORS policies. Export evidence before closing the browser; reviews remain session-only.

The bundled LYNXHAN-Guide.pdf describes the earlier release. Its Container/Vercel instructions are superseded by this README and Deployment document. The original design PDF is retained unchanged.

Official configuration reference: https://vercel.com/docs/project-configuration/vercel-json
Official build reference: https://vercel.com/docs/builds/configure-a-build
