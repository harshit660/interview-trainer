# Security policy

## Reporting a vulnerability

Please do not open a public issue for a potential security vulnerability. Instead, contact the repository owner privately with a clear description, reproduction steps, and any suggested mitigation.

## Supported versions

Security fixes are applied to the latest version on `main`.

## Safe deployment checklist

- Keep `.env` outside version control.
- Set `NODE_ENV=production` and serve the site over HTTPS.
- Use a restricted provider key and rotate it if exposed.
- Limit access to any exported interview-session data.
