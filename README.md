# vb-info.fr

Site vitrine statique (Astro), sans JavaScript côté client.

## Commandes
- `npm install` puis `npm run dev` : développement sur http://localhost:4321
- `npm run build` : génère `dist/`
- `npm run preview` : teste le build

## Déploiement (Cloudflare Workers, branché à GitHub)
- Build command : `npm run build`
- Deploy command : `npx wrangler deploy` (lit `wrangler.jsonc`, publie `dist/`)
- Variable de build : `NODE_VERSION` = `22`
- Le nom dans `wrangler.jsonc` doit être identique au nom du Worker dans Cloudflare.
- Le fichier `public/_headers` applique la CSP et les en-têtes de sécurité.
- Domaine : Settings → Domains & Routes → ajouter `vb-info.fr`.

## Sur GitHub
- Protéger `main` (PR obligatoire, CI verte), activer 2FA, secret scanning et Dependabot.

## Avant mise en ligne
- Remplacer tous les `[… À REMPLACER]` (`grep -rn "REMPLACER" src`).
- Tester https://securityheaders.com et le Mozilla Observatory, et n’afficher une note que si elle est obtenue.
