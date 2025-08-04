# Zoki Reset – statički sajt
Minimalan sajt bez build-a (čisti HTML/CSS/JS). Spreman za **drag & drop** deploy na Vercel/Netlify/Cloudflare Pages.

## Podešavanje teksta
Sve tekstove menjaš u `content.json`.

## Deploy (Vercel – najbrže)
1. Otvori https://vercel.com → New Project → Drag & drop **ceo folder** ovog sajta.
2. Nema build komandе (statički fajlovi). Klik **Deploy**.

## Domen
U Vercel projektu → Settings → Domains → dodaj npr. `dgnaksmi.manus.space` i u DNS dodaj CNAME `dgnaksmi → cname.vercel-dns.com`.

## Lokalno pokretanje
Otvori `index.html` u browseru (dvoklik). Nema servera.

## Napomene
- Oura, Dnevnik i Check lista se čuvaju **lokalno** u tvom browseru (LocalStorage).
- Izvoz dnevnika: klik na **Izvezi (JSON)** i pošalji fajl.


## Serverless (sakriven API ključ)
Dodato `/api/gemini.js`. Na Vercel-u podesi **Environment Variable** `GEMINI_API_KEY`.
Front-end sada zove `/api/gemini` i ključ ne curi u browser.


## Kontakt forma (serverless)
- Endpoint: `/api/contact` (POST JSON: name, email, subject?, message, company[honeypot])
- Potrebno u Vercel Environment Variables: `RESEND_API_KEY`, `TO_EMAIL`, opciono `FROM_EMAIL`
- Rate limiting preko Upstash (opciono): `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`

## PDF resursi
- `assets/ugovor-sa-sobom.pdf`
- `assets/dopamin-detoks-poster.pdf`
