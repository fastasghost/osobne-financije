# Osobne financije Antonio

Jednostavna web aplikacija za praćenje osobnih financija na **dnevnoj**, **mjesečnoj** i **godišnjoj** razini.

**Live (Netlify):** https://osobne-financije-antonio.netlify.app

## Značajke

- Unos troškova i primitaka s datumom
- **Mjesečno**: upozorenje ako potrošnja premašuje plaću (raspoloživo u minusu)
- **Dnevni limit**: standardno najviše 200 €; iznad toga traži potvrdu
- Blokada novih troškova kad je dnevni limit iscrpljen
- Podaci se čuvaju u pregledniku (localStorage)
- Izgled u tonovima GSK (ljubičasta / narančasta), ikona €

## Pokretanje

**Jednim klikom (Windows):** dvaput kliknite datoteku **`Pokreni aplikaciju.bat`** u mapi projekta. Preglednik će se sam otvoriti.

Ili u terminalu:

```bash
npm install
npm start
```

(`npm run dev` radi isto, ali ne otvara preglednik automatski.)

## Produkcijski build

```bash
npm run build
npm run preview
```

## GitHub

Projekt je lokalni **git** repozitorij (grana `main`).

**Povezivanje jednim klikom:** dvaput kliknite **`Povezi-GitHub.bat`**.

1. Ako niste prijavljeni, otvorit će se **https://github.com/login/device** — unesite kod iz terminala i odobrite pristup.
2. Skripta kreira javni repo **`osobne-financije`** (ako ime već postoji, promijenite `REPO_NAME` u `.bat` datoteci) i pošalje kod.

Ručno (nakon `gh auth login`):

```bash
gh repo create osobne-financije --public --source=. --remote=origin --push
```

### Javna stranica (GitHub Pages)

U repozitoriju: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Svaki push na `main` pokreće workflow **Deploy GitHub Pages**. Aplikacija je na:

`https://<vaš-github-korisnik>.github.io/osobne-financije/`

## Netlify (javni deploy)

Datoteka **`netlify.toml`** definira build (`npm run build`, mapa `dist`).

### Način A — jednim klikom (CLI)

1. Dvaput kliknite **`Povezi-Netlify.bat`**
2. Prijavite se na Netlify u pregledniku (prvi put)
3. Netlify će ispisati **javni URL** (npr. `https://nešto.netlify.app`)

Ručno:

```bash
npx netlify-cli login
npx netlify-cli deploy --build --prod
```

### Način B — povezivanje s GitHubom (preporuka za stalni deploy)

1. Otvorite [https://app.netlify.com](https://app.netlify.com) i prijavite se (možete **Sign up with GitHub**).
2. **Add new site** → **Import an existing project** → **GitHub**.
3. Odaberite repozitorij **`osobne-financije`**.
4. Postavke (već u `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `dist`
5. **Deploy site**. Svaki push na `main` automatski objavljuje novu verziju.

Javni link dijelite s drugima; u **Site configuration → Domain management** možete promijeniti ime (npr. `osobne-financije.netlify.app`).

**Trenutni live URL:** https://osobne-financije-antonio.netlify.app  

Pristup za deploy: vidi **`PRISTUP-DEPLOY.md`** i **`.env.example`**.