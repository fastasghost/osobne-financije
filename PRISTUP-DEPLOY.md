# Pristup za GitHub i Netlify

Na ovom računalu deploy **već radi** bez `.env` datoteke ako su CLI alati prijavljeni.

## Trenutno stanje

| Servis | Kako je spojeno | Račun |
|--------|-----------------|--------|
| **GitHub** | `gh auth login` (token u keyringu) | `fastasghost` |
| **Netlify** | `netlify login` (config na disku) | Antonio Karaula |

**Live URL:** https://osobne-financije-antonio.netlify.app  
**GitHub repo:** https://github.com/fastasghost/osobne-financije  

## Provjera pristupa (terminal u mapi projekta)

```powershell
gh auth status
npx netlify-cli status
```

Ako oba pokazuju prijavu, možeš:

```powershell
git push origin github-main:main
npx netlify-cli deploy --prod
```

## Ako pristup istekne

### GitHub

```powershell
gh auth login -h github.com -p https -w
```

### Netlify

```powershell
npx netlify-cli login
npx netlify-cli link
```

(Projekt je već povezan; `link` samo ako promijeniš mapu ili račun.)

## Osobni tokeni (opcionalno, za CI ili drugi PC)

1. **Netlify:** [Personal access tokens](https://app.netlify.com/user/applications#personal-access-tokens) → kreiraj token → u `.env` kao `NETLIFY_AUTH_TOKEN` (vidi `.env.example`).
2. **GitHub:** [Fine-grained ili classic PAT](https://github.com/settings/tokens) sa `repo` — bolje koristi `gh auth login` lokalno.

**Nikad** ne stavljaj prave tokene u git. Datoteka `.env` je u `.gitignore`.

## Preimenovanje (što je gdje)

| Što | Gdje se mijenja |
|-----|------------------|
| Naslov u aplikaciji | `src/App.tsx`, `index.html` → push na GitHub |
| npm ime | `package.json` |
| Netlify adresa (`*.netlify.app`) | Netlify admin ili `netlify api updateSite` |
| Ime GitHub repozitorija | GitHub → Settings → Repository name |

Netlify subdomena koristi **mala slova** (`osobne-financije-antonio`), ne `Antonio` s velikim slovom.