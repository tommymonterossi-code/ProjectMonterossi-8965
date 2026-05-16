import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ─── SCOUT PROFILE (extends better-auth user) ───────────────────────────────
export const scoutProfiles = sqliteTable("scout_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  organization: text("organization"),
  role: text("role").default("scout"),
  country: text("country"),
  language: text("language").default("it"),
  plan: text("plan").default("free"), // free | pro
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});


// ─── COACH PROFILES ────────────────────────────────────────────────────────
export const coachProfiles = sqliteTable("coach_profiles", {
  id: text("id").primaryKey(),
  scoutId: text("scout_id").notNull(),
  name: text("name").notNull(),
  currentClub: text("current_club"),
  league: text("league"),
  nationality: text("nationality"),
  preferredFormation: text("preferred_formation"),
  styleOfPlay: text("style_of_play"),
  communicationStyle: text("communication_style"),
  leadership: real("leadership"),
  discipline: real("discipline"),
  adaptability: real("adaptability"),
  matchReading: real("match_reading"),
  pressIntensity: real("press_intensity"),
  tacticalFlexibility: real("tactical_flexibility"),
  developmentFocus: real("development_focus"),
  emotionalControl: real("emotional_control"),
  groupManagement: real("group_management"),
  strengths: text("strengths"),
  criticalPoints: text("critical_points"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── PLAYERS ────────────────────────────────────────────────────────────────
export const players = sqliteTable("players", {
  id: text("id").primaryKey(),
  scoutId: text("scout_id").notNull(), // owner scout
  // Anagrafica
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: text("date_of_birth"),
  nationality: text("nationality"),
  secondNationality: text("second_nationality"),
  // Fisica attuale
  height: real("height"), // cm
  weight: real("weight"), // kg
  wingspan: real("wingspan"), // cm apertura braccia
  foot: text("foot").default("right"), // right | left | both
  somatotipo: text("somatotipo"), // ectomorfo | mesomorfo | endomorfo | ecto-meso | meso-endo
  // Ruolo
  primaryPosition: text("primary_position").notNull(), // GK, CB, RB, LB, CDM, CM, CAM, RW, LW, ST
  secondaryPosition: text("secondary_position"),
  // Club
  currentClub: text("current_club"),
  league: text("league"),
  contractExpiry: text("contract_expiry"),
  // Valori scout
  overallRating: real("overall_rating"), // 1-10
  potentialRating: real("potential_rating"), // 1-10
  marketValue: real("market_value"), // in euro
  // Status
  status: text("status").default("active"), // active | inactive | transferred
  isWatchlisted: integer("is_watchlisted", { mode: "boolean" }).default(false),
  photoUrl: text("photo_url"),
  notes: text("notes"),

  // ── SVILUPPO AUXOLOGICO ──────────────────────────────────────────────────
  auxAltezzaPadre: real("aux_altezza_padre"),           // cm
  auxAltezzaMadre: real("aux_altezza_madre"),           // cm
  auxAltezzaPredetta: real("aux_altezza_predetta"),     // cm (Khamis-Roche o simile)
  auxEtaBiologica: real("aux_eta_biologica"),           // anni decimali
  auxEtaCronologica: real("aux_eta_cronologica"),       // anni decimali
  auxStadioTanner: integer("aux_stadio_tanner"),        // 1-5
  auxMaturazione: text("aux_maturazione"),              // precoce | nella_norma | tardiva
  auxPotenzialeCrescita: real("aux_potenziale_crescita"), // cm stimati ancora da crescere
  auxNote: text("aux_note"),

  // ── CAPACITÀ MOTORIE (test oggettivi) ────────────────────────────────────
  motVelocita10m: real("mot_velocita_10m"),             // secondi
  motVelocita30m: real("mot_velocita_30m"),             // secondi
  motSaltoVerticale: real("mot_salto_verticale"),       // cm
  motSaltoLungo: real("mot_salto_lungo"),               // cm
  motYoyoLevel: real("mot_yoyo_level"),                 // livello Yo-Yo test
  motForzaIsomet: real("mot_forza_isomet"),             // kg (pressa o equivalente)
  motAgilita505: real("mot_agilita_505"),               // secondi (505 agility test)
  motNote: text("mot_note"),

  // ── TECNICA (1-10) ───────────────────────────────────────────────────────
  techPrimoControllo: real("tech_primo_controllo"),
  techPassaggioCorto: real("tech_passaggio_corto"),
  techPassaggioLungo: real("tech_passaggio_lungo"),
  techDribbling: real("tech_dribbling"),
  techTiro: real("tech_tiro"),
  techCross: real("tech_cross"),
  techColpoTesta: real("tech_colpo_testa"),
  techPiedeDebole: real("tech_piede_debole"),
  techGuidaPalla: real("tech_guida_palla"),
  techDifesaPalla: real("tech_difesa_palla"),
  techContrasto: real("tech_contrasto"),
  techUnoControUno: real("tech_uno_contro_uno"),
  techScore: real("tech_score"),
  techNote: text("tech_note"),

  // ── TATTICA (1-10) ───────────────────────────────────────────────────────
  tactPosizionamento: real("tact_posizionamento"),
  tactLetturaGioco: real("tact_lettura_gioco"),
  tactPressing: real("tact_pressing"),
  tactTransizioni: real("tact_transizioni"),
  tactMovimentoSenzaPalla: real("tact_movimento_senza_palla"),
  tactFaseDifensiva: real("tact_fase_difensiva"),
  tactMarcamento: real("tact_marcamento"),
  tactInserimentoOffensivo: real("tact_inserimento_offensivo"),
  tactScore: real("tact_score"),
  tactNote: text("tact_note"),

  // ── MENTALE / CARATTERIALE (1-10) ────────────────────────────────────────
  mentLeadership: real("ment_leadership"),
  mentAggressivita: real("ment_aggressivita"),
  mentConcentrazione: real("ment_concentrazione"),
  mentGestionePressione: real("ment_gestione_pressione"),
  mentDeterminazione: real("ment_determinazione"),
  mentCoraggio: real("ment_coraggio"),
  mentSpiritoSacrificio: real("ment_spirito_sacrificio"),
  mentAtteggiamento: text("ment_atteggiamento"), // scontroso | lamentoso | normale | timido
  mentScore: real("ment_score"),
  mentNote: text("ment_note"),

  // ── COGNITIVO (1-10) ─────────────────────────────────────────────────────
  cogIntelligenzaTattica: real("cog_intelligenza_tattica"),
  cogVisioneGioco: real("cog_visione_gioco"),
  cogDecisioneVelocita: real("cog_decisione_velocita"),
  cogApprendimento: real("cog_apprendimento"),
  cogGestioneErrore: real("cog_gestione_errore"),
  cogScore: real("cog_score"),
  cogNote: text("cog_note"),

  // ── PRECEDENTI DISCIPLINARI ──────────────────────────────────────────────
  discEspulsioni: integer("disc_espulsioni").default(0),
  discSqualifiche: integer("disc_squalifiche").default(0),
  discGiornateStop: integer("disc_giornate_stop").default(0),
  discPrecedentiExtra: text("disc_precedenti_extra"),    // condanne, fatti extrafield
  discNote: text("disc_note"),

  // ── STORICO INFORTUNI (JSON array) ───────────────────────────────────────
  // [{tipo, data, gravita: lieve|moderata|grave, recupero_gg, ricaduta: bool, note}]
  infortuni: text("infortuni").default("[]"),

  // ── NOTE SCOUT ───────────────────────────────────────────────────────────
  noteScout: text("note_scout"),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── PLAYER EVALUATIONS (scheda tecnica completa) ───────────────────────────
export const playerEvaluations = sqliteTable("player_evaluations", {
  id: text("id").primaryKey(),
  playerId: text("player_id").notNull(),
  scoutId: text("scout_id").notNull(),
  matchId: text("match_id"), // optional link to a match
  evaluationDate: text("evaluation_date").notNull(),
  context: text("context").default("match"), // match | training | video

  // ── TECNICA (1-10) ──
  techPrimoControllo: real("tech_primo_controllo"),
  techPassaggioCort: real("tech_passaggio_corto"),
  techPassaggioLungo: real("tech_passaggio_lungo"),
  techDribbling: real("tech_dribbling"),
  techTiro: real("tech_tiro"),
  techCross: real("tech_cross"),
  techColpoTesta: real("tech_colpo_testa"),
  techPiedelDebole: real("tech_piedel_debole"),
  techGuidaPalla: real("tech_guida_palla"),
  techDifesaPalla: real("tech_difesa_palla"),
  techContrasto: real("tech_contrasto"),
  techUnoControUno: real("tech_uno_contro_uno"),
  techScore: real("tech_score"),
  techNote: text("tech_note"), // media automatica

  // ── TATTICA (1-10) ──
  tactPosizionamento: real("tact_posizionamento"),
  tactLetturaGioco: real("tact_lettura_gioco"),
  tactPressing: real("tact_pressing"),
  tactTransizioni: real("tact_transizioni"),
  tactMovimentoSenzaPalla: real("tact_movimento_senza_palla"),
  tactCompOrdineFase: real("tact_comp_ordine_fase"),
  tactMarcamento: real("tact_marcamento"),
  tactInserimentoOffensivo: real("tact_inserimento_offensivo"),
  tactScore: real("tact_score"),

  // ── FISICA (1-10) ──
  physVelocita: real("phys_velocita"),
  physAccelerazione: real("phys_accelerazione"),
  physForza: real("phys_forza"),
  physResistenza: real("phys_resistenza"),
  physSalto: real("phys_salto"),
  physAgilita: real("phys_agilita"),
  physCoordinazione: real("phys_coordinazione"),
  physRapidita: real("phys_rapidita"),
  physProgressione: real("phys_progressione"),
  physRecupero: real("phys_recupero"),
  physScore: real("phys_score"),

  // ── MENTALE / PSICOLOGICA (1-10) ──
  mentPersonalita: real("ment_personalita"),
  mentLeadership: real("ment_leadership"),
  mentCoraggio: real("ment_coraggio"),
  mentConcentrazione: real("ment_concentrazione"),
  mentGestionePressione: real("ment_gestione_pressione"),
  mentDeterminazione: real("ment_determinazione"),
  mentScore: real("ment_score"),

  // ── PORTIERE (solo GK) (1-10) ──
  gkPresa: real("gk_presa"),
  gkUsciteBasse: real("gk_uscite_basse"),
  gkUsciteAlte: real("gk_uscite_alte"),
  gkRinvii: real("gk_rinvii"),
  gkRiflessi: real("gk_riflessi"),
  gkComunicazione: real("gk_comunicazione"),
  gkPiedi: real("gk_piedi"),
  gkScore: real("gk_score"),

  // ── AUXOLOGICO ──
  auxAltezzaStimata: real("aux_altezza_stimata"), // cm proiezione adulto
  auxMaturazioneBiologica: text("aux_maturazione_biologica"), // precoce | nella norma | tardiva
  auxPotenzialeCrescita: real("aux_potenziale_crescita"), // 1-10
  auxNote: text("aux_note"),

  // ── EXTRA CAMPO ──
  extraComportamento: real("extra_comportamento"), // 1-10
  extraAttitudine: real("extra_attitudine"),
  extraContestoFamiliare: text("extra_contesto_familiare"),
  extraGestioneMedia: real("extra_gestione_media"),
  extraDisponibilita: real("extra_disponibilita"),
  extraNote: text("extra_note"),

  // ── VALUTAZIONE GLOBALE ──
  globalRating: real("global_rating"), // 1-10 complessivo scout
  recommendation: text("recommendation"), // firma | segui | scarta | rivaluta
  summary: text("summary"), // testo libero

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── MATCH REPORTS ──────────────────────────────────────────────────────────
export const matchReports = sqliteTable("match_reports", {
  id: text("id").primaryKey(),
  scoutId: text("scout_id").notNull(),
  // Info partita
  date: text("date").notNull(),
  competition: text("competition").notNull(),
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  venue: text("venue"),
  referee: text("referee"),
  // Moduli
  homeFormation: text("home_formation"), // es. 4-3-3
  awayFormation: text("away_formation"),
  // Condizioni
  weather: text("weather"), // sole | nuvolo | pioggia | neve | vento
  fieldCondition: text("field_condition"), // ottimo | buono | mediocre | pessimo
  crowd: text("crowd"), // freddo | normale | caldo | ostile
  attendance: integer("attendance"),
  // Analisi tattica
  homeGameplan: text("home_gameplan"), // descrizione schema principale
  awayGameplan: text("away_gameplan"),
  setPiecesHome: text("set_pieces_home"), // palle inattive casa
  setPiecesAway: text("set_pieces_away"),
  pressureStyle: text("pressure_style"), // alto | medio | basso | misto
  // Comportamento allenatori
  homeCoachBehavior: text("home_coach_behavior"),
  awayCoachBehavior: text("away_coach_behavior"),
  // Note generali
  matchNotes: text("match_notes"),
  globalRating: real("global_rating"), // valutazione partita 1-10
  // Media
  videoUrl: text("video_url"),
  photoUrls: text("photo_urls"), // JSON array
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── MATCH PLAYERS (calciatori osservati in una partita) ────────────────────
export const matchPlayers = sqliteTable("match_players", {
  id: text("id").primaryKey(),
  matchId: text("match_id").notNull(),
  playerId: text("player_id").notNull(),
  scoutId: text("scout_id").notNull(),
  team: text("team"), // home | away
  shirtNumber: integer("shirt_number"),
  minutesPlayed: integer("minutes_played"),
  goals: integer("goals").default(0),
  assists: integer("assists").default(0),
  yellowCards: integer("yellow_cards").default(0),
  redCards: integer("red_cards").default(0),
  quickNote: text("quick_note"),
  matchRating: real("match_rating"), // voto in quella partita 1-10
});

// ─── SCOUTING REPORTS (sostituisce player_evaluations) ─────────────────────
export const scoutingReports = sqliteTable("scouting_reports", {
  id: text("id").primaryKey(),
  playerId: text("player_id").notNull(),
  scoutId: text("scout_id").notNull(),
  matchId: text("match_id"), // optional
  reportDate: text("report_date").notNull(),
  context: text("context").default("match"), // match | training | video | dal_vivo

  // ── TECNICA (1-10) ──
  techPrimoControllo: real("tech_primo_controllo"),
  techPassaggioCorto: real("tech_passaggio_corto"),
  techPassaggioLungo: real("tech_passaggio_lungo"),
  techDribbling: real("tech_dribbling"),
  techTiro: real("tech_tiro"),
  techCross: real("tech_cross"),
  techColpoTesta: real("tech_colpo_testa"),
  techPiedeDébole: real("tech_piede_debole"),
  techGuidaPalla: real("tech_guida_palla"),
  techDifesaPalla: real("tech_difesa_palla"),
  techContrasto: real("tech_contrasto"),
  techUnoControUno: real("tech_uno_contro_uno"),
  techScore: real("tech_score"),

  // ── TATTICA (1-10) ──
  tactPosizionamento: real("tact_posizionamento"),
  tactLetturaGioco: real("tact_lettura_gioco"),
  tactPressing: real("tact_pressing"),
  tactTransizioni: real("tact_transizioni"),
  tactMovimentoSenzaPalla: real("tact_movimento_senza_palla"),
  tactCompOrdineFase: real("tact_comp_ordine_fase"),
  tactMarcamento: real("tact_marcamento"),
  tactInserimentoOffensivo: real("tact_inserimento_offensivo"),
  tactScore: real("tact_score"),
  tactNote: text("tact_note"),

  // ── FISICA (1-10) ──
  physVelocita: real("phys_velocita"),
  physAccelerazione: real("phys_accelerazione"),
  physForza: real("phys_forza"),
  physResistenza: real("phys_resistenza"),
  physSalto: real("phys_salto"),
  physAgilita: real("phys_agilita"),
  physCoordinazione: real("phys_coordinazione"),
  physRapidita: real("phys_rapidita"),
  physProgressione: real("phys_progressione"),
  physRecupero: real("phys_recupero"),
  physScore: real("phys_score"),
  physVelocitaMax: real("phys_velocita_max"),
  physDistanzaKm: real("phys_distanza_km"),
  physSprintCount: integer("phys_sprint_count"),
  physNote: text("phys_note"),

  // ── MENTALE (1-10) ──
  mentPersonalita: real("ment_personalita"),
  mentLeadership: real("ment_leadership"),
  mentCoraggio: real("ment_coraggio"),
  mentConcentrazione: real("ment_concentrazione"),
  mentGestionePressione: real("ment_gestione_pressione"),
  mentDeterminazione: real("ment_determinazione"),
  mentScore: real("ment_score"),
  mentNote: text("ment_note"),

  // ── PORTIERE (solo GK) ──
  gkPresa: real("gk_presa"),
  gkUsciteBasse: real("gk_uscite_basse"),
  gkUsciteAlte: real("gk_uscite_alte"),
  gkRinvii: real("gk_rinvii"),
  gkRiflessi: real("gk_riflessi"),
  gkComunicazione: real("gk_comunicazione"),
  gkPiedi: real("gk_piedi"),
  gkScore: real("gk_score"),

  // ── AUXOLOGICO ──
  auxAltezzaAttuale: real("aux_altezza_attuale"),         // cm ora
  auxAltezzaStimata: real("aux_altezza_stimata"),          // cm proiezione adulto
  auxPesoAttuale: real("aux_peso_attuale"),
  auxMaturazioneBiologica: text("aux_maturazione_biologica"), // precoce | nella_norma | tardiva
  auxEtaBiologica: text("aux_eta_biologica"),              // es. "13 anni e 4 mesi"
  auxPotenzialeCrescita: real("aux_potenziale_crescita"),  // 1-10
  auxNote: text("aux_note"),

  // ── EXTRA CAMPO ──
  extraComportamento: real("extra_comportamento"),         // 1-10
  extraAttitudine: real("extra_attitudine"),               // 1-10
  extraGestioneMedia: real("extra_gestione_media"),        // 1-10
  extraDisponibilita: real("extra_disponibilita"),         // 1-10
  extraPuntiDeboliCaratteriali: text("extra_punti_deboli_caratteriali"),
  extraNote: text("extra_note"),

  // ── FAMIGLIA & AMBIENTE ──
  famigliaContesto: text("famiglia_contesto"),             // testo libero
  famigliaAmbiente: text("famiglia_ambiente"),             // positivo | neutro | negativo
  famigliaNomePadre: text("famiglia_nome_padre"),
  famigliaNomeMadre: text("famiglia_nome_madre"),
  famigliaNumFratelli: integer("famiglia_num_fratelli"),
  famigliaChiDecide: text("famiglia_chi_decide"),          // padre | madre | entrambi | giocatore | agente
  famigliaTel: text("famiglia_tel"),
  famigliaNote: text("famiglia_note"),

  // ── INFORTUNI (JSON array) ──
  // [{data, tipo, gravita: lieve|moderata|grave, recupero_gg, note}]
  infortuni: text("infortuni").default("[]"),

  // ── CONTESTO PARTITA ──
  matchHomeTeam: text("match_home_team"),
  matchAwayTeam: text("match_away_team"),
  matchScore: text("match_score"),
  matchMinutes: integer("match_minutes"),
  matchFormation: text("match_formation"),
  matchRole: text("match_role"),
  matchCompetition: text("match_competition"),
  matchConditions: text("match_conditions"),

  // ── FASE POSSESSO ──
  fasePossCostruzioneBasso: real("fase_poss_costruzione_basso"),
  fasePossProgressione: real("fase_poss_progressione"),
  fasePossAmpiezza: real("fase_poss_ampiezza"),
  fasePossProfonditaCorsa: real("fase_poss_profondita_corsa"),
  fasePossLastPass: real("fase_poss_last_pass"),
  fasePossFinalizzazione: real("fase_poss_finalizzazione"),
  fasePossNoteLibere: text("fase_poss_note_libere"),

  // ── FASE NON POSSESSO ──
  faseNonPossPressingAlto: real("fase_non_poss_pressing_alto"),
  faseNonPossDuelliDif: real("fase_non_poss_duelli_dif"),
  faseNonPossCopertura: real("fase_non_poss_copertura"),
  faseNonPossAggressivita: real("fase_non_poss_aggressivita"),
  faseNonPossOrdineFase: real("fase_non_poss_ordine_fase"),
  faseNonPossRiconquista: real("fase_non_poss_riconquista"),
  faseNonPossNoteLibere: text("fase_non_poss_note_libere"),

  // ── TRANSIZIONE POSITIVA ──
  transPosVelocitaReazione: real("trans_pos_velocita_reazione"),
  transPosScattoProfonditaTrans: real("trans_pos_scatto_profondita"),
  transPosDecisione: real("trans_pos_decisione"),
  transPosNoteLibere: text("trans_pos_note_libere"),

  // ── TRANSIZIONE NEGATIVA ──
  transNegPressingImm: real("trans_neg_pressing_imm"),
  transNegRientro: real("trans_neg_rientro"),
  transNegOrg: real("trans_neg_org"),
  transNegNoteLibere: text("trans_neg_note_libere"),

  // ── CALCI PIAZZATI ──
  cpAngoli: real("cp_angoli"),
  cpPunizioni: real("cp_punizioni"),
  cpRigori: real("cp_rigori"),
  cpNoteLibere: text("cp_note_libere"),

  // ── MOVIMENTI RIPETUTI ──
  movRipetuti: text("mov_ripetuti"),
  movRipetutiNote: text("mov_ripetuti_note"),

  // ── TRATTATIVA ──
  trattativaStato: text("trattativa_stato").default("osservato"),
  // osservato | interesse | contattato | proposta | accordo | chiuso_pos | chiuso_neg
  agenteNome: text("agente_nome"),
  agenteTel: text("agente_tel"),
  agenteEmail: text("agente_email"),
  trattativaNote: text("trattativa_note"),

  // ── MEDIA ──
  // [{tipo: foto|video, url, caption}]
  mediaUploads: text("media_uploads").default("[]"),
  // [{piattaforma: youtube|drive|altro, url, caption}]
  mediaLinks: text("media_links").default("[]"),

  // ── VALUTAZIONE GLOBALE ──
  globalRating: real("global_rating"),                     // 1-10
  recommendation: text("recommendation"),                  // firma | segui | scarta | rivaluta
  summary: text("summary"),

  // ── CONDIVISIONE ──
  shareToken: text("share_token"),                         // UUID univoco per link pubblico
  shareEnabled: integer("share_enabled", { mode: "boolean" }).default(false),

  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── WATCHLIST ───────────────────────────────────────────────────────────────
export const watchlist = sqliteTable("watchlist", {
  id: text("id").primaryKey(),
  scoutId: text("scout_id").notNull(),
  playerId: text("player_id").notNull(),
  priority: text("priority").default("normal"), // high | normal | low
  notes: text("notes"),
  addedAt: integer("added_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// Auth schema
export * from "./auth-schema";
