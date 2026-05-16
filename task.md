# Task: Upgrade scouting system

## User wants:
1. **Scheda giocatore completa stile FBA** — player detail page (`players/[id].tsx`) with:
   - Full calcio stats (already in DB)
   - Extra campo: personalità, famiglia, contesto
   - Everything visible in a comprehensive scouting card
   
2. **Filtri nella lista giocatori** — add to `players/index.tsx`:
   - Scadenza contratto filter
   - Valore di mercato filter (range)
   - Valutazione finale filter
   
3. **Change recommendation labels** from:
   - `firma | segui | scarta | rivaluta`
   TO:
   - `da_prendere | da_rivedere | da_non_prendere | da_rivedere_prospettiva`
   
   Files to update:
   - `reports/new.tsx` (form select)
   - `reports/[id].tsx` (display colors)
   - `players/[id].tsx` (getRecommendationStyle)
   - `demo.tsx` (sample data + recStyle)
   - DB schema default value for `trattativaStato` or `recommendation`

## Plan:
1. Update recommendation values everywhere
2. Add scadenza/valore/valutazione filters to players/index.tsx
3. Enhance players/[id].tsx with comprehensive FBA-style scouting card
