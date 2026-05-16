# T-ScoutID — Audit Bug & Falle

## ✅ RISOLTI

- [x] **Errori auth in italiano** — sign-in/sign-up mappano errori inglese→italiano
- [x] **Pricing page** — rimossi prezzi, bottone "Contattaci per il Pro" (mailto)
- [x] **DELETE fake ID** → ora 404 (players, reports, matches)
- [x] **Pagina `/players/:id/edit`** — creata con SomatotipoCard, validazione, PUT API
- [x] **Route edit in app.tsx** — `/players/:id/edit` registrata prima di `/players/:id`
- [x] **Somatotipo in DB** — colonna `somatotipo TEXT` confermata su Turso
- [x] **Filtri h/w/somatotipo** — già in players/index.tsx e reports/index.tsx
- [x] **SomatotipoCard read-only** — in players/[id].tsx
- [x] **Validazione form client-side** — nome/cognome/posizione obbligatori in new.tsx e edit.tsx

---

## 🟡 NOTE / NON BLOCCANTI

- **height/weight null** su giocatori seed — si aggiornano via /edit. Filtri funzionano ma non filtrano nulla finché non compilati.
- **Email verifica** — `emailVerified: false` su tutti. Non bloccante.
- **Watchlist** — funziona correttamente (era falso positivo nel test).

---

## 📋 BACKLOG (feature future)

- Comparazione giocatori side-by-side
- Heatmap posizioni
- Video clip allegati
- Dashboard stats aggregate
