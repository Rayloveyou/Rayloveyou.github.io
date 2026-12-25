# Deployment Guide

Plain static files — no build step. Serve the repository root.

## GitHub Pages

This repository is named `Rayloveyou.github.io`, so GitHub Pages serves it at
the account root with no subpath:

```bash
git push origin main      # that is the whole deploy
```

Settings → Pages → Source: `main` / root. For a custom domain, add a `CNAME`
file containing the domain and point a CNAME record at `rayloveyou.github.io`.

## Cloudflare Pages (free)

Static requests on Cloudflare Pages are free and unlimited on every plan. This site has no server code, so the monthly bill is $0. The only optional cost is a custom domain.

### Connect the repository once

1. Sign in at dash.cloudflare.com with a free account.
2. Open Workers & Pages, then Create, then the Pages tab, then Connect to Git.
3. Authorize the Cloudflare GitHub app on the `Rayloveyou` account and pick `Rayloveyou.github.io`.
4. Fill in the build settings:

| Field | Value |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `mkdir -p dist && cp -R index.html css js assets dist/` |
| Build output directory | `dist` |

The build command copies only the site files, so `docs/`, `tools/` and `README.md` stay off the public URL.

5. Save and deploy. The site goes live at `https://<project>.pages.dev`.

After that, every push to `main` deploys production. Every other branch and every pull request gets its own preview URL, which is a good place to check a change before merging.

### Custom domain (optional)

- Buy the domain through Cloudflare Registrar, which charges the registry price with no markup, or move the DNS of an existing domain to Cloudflare.
- In the Pages project open Custom domains, add the domain, and accept the DNS record Cloudflare proposes. The TLS certificate is issued for you.
- Update `canonical` and `og:url` in `index.html` to the new domain.

### Deploy from the terminal instead

Use this only if you do not want the Git integration:

```bash
mkdir -p dist && cp -R index.html css js assets dist/
npx wrangler pages deploy dist --project-name=nxd-portfolio
```

## S3 + CloudFront

```bash
aws s3 sync . s3://$BUCKET --delete \
  --exclude ".git/*" --exclude "docs/screenshots/*"

# Long cache for fingerprint-free assets, none for the entry document.
aws s3 cp s3://$BUCKET s3://$BUCKET --recursive --exclude "*" \
  --include "assets/*" --include "css/*" --include "js/*" \
  --metadata-directive REPLACE --cache-control "public,max-age=31536000"
aws s3 cp index.html s3://$BUCKET/index.html \
  --cache-control "public,max-age=0,must-revalidate"

aws cloudfront create-invalidation --distribution-id $DIST --paths "/*"
```

## nginx / Docker

```dockerfile
FROM nginx:1.27-alpine
COPY . /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;

  # ES modules must be served with the correct MIME type.
  types { application/javascript js; text/css css; }

  location ~* \.(css|js|jpg|png|svg|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
  location = /index.html {
    add_header Cache-Control "no-cache";
  }
  gzip on;
  gzip_types text/css application/javascript image/svg+xml;
}
```

## Before going live

- [x] `canonical`, `og:url` and `og:image` point at https://rayloveyou.github.io
- [ ] Confirm `assets/cv/*.pdf` is the current résumé
- [ ] Verify theme toggle persists across reload
- [ ] Test on a real phone — the mobile sheet locks body scroll

## Notes

- `css/main.css` pulls 17 partials via `@import`. They resolve in parallel once
  `main.css` parses, so HTTP/2 handles it fine (measured FCP 256ms). If you ever
  serve over HTTP/1.1 at high latency, concatenate them into one file.
- No external JS or CSS dependencies. Only Google Fonts is fetched remotely —
  self-host the woff2 files if you need zero third-party requests.
