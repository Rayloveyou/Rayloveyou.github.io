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

## Cloudflare Pages

```bash
npx wrangler pages deploy . --project-name=nxd-portfolio
```

Build command: *(none)*. Output directory: `/`.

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
