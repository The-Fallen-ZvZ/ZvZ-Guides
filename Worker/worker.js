/* ============================================================================
   THE-FALLEN · Cloudflare Worker (komplett)
   ----------------------------------------------------------------------------
   Diese Datei ist die einzige Quelle zum Kopieren in Cloudflare.
   Enthalten:
     - Feedback (POST /, GET /?key=…)
     - Live-Editor (/content GET/POST/DELETE)
     - Roster-Brain:
         GET  /roster?event=<64-hex>&key=<mod-key>
         POST /comp     { key, eventKey, content, changes } -> Comp-Nachricht anlegen/aktualisieren
         POST /notify   { key, type:'pin', link }
         GET  /changes?event=<64-hex>&limit=40&key=<mod-key>   (Spiegel der Discord-Meldungen)
         GET  /final?event=<64-hex>&force=1&key=<mod-key>      (finale AlbionZvZ-Zuweisung jetzt uebertragen)
         GET  /deaths?guild=<id>&names=A,B,C&days=30&key=<mod-key>
         GET  /guild?guild=<id>&key=<mod-key>
         GET  /guildstats?guild=<id>&window=7d|30d|90d|all&force=1&key=<mod-key>
         GET  /guildrecent?guild=<id>&force=1&key=<mod-key>
         GET  /alerts?guild=<id>&notify=0|1&force=1&key=<mod-key>
         GET  /deaths/detail?guild=<id>&name=<name>&key=<mod-key>
        - Prio & Discord-Anmeldung (Mod-Key, nur bei Bedarf - kein Cron, kein Auto-Sync):
             GET  /prio?key=<mod-key>[&sync=1]     (Prio 0-10, Waffen, Anmeldezahlen, Runde;
                                                    Discord-Reaktionen nur mit sync=1)
             POST /prio?key=<mod-key> { action:"save"|"remove"|"sync"|"newRound" }
        - Manuelle Zuteilung (Mod-Key; Overrides pro Event, gelten auch fuer die finale Nachricht):
             GET  /manual?event=<64-hex>&key=<mod-key>
             POST /manual?key=<mod-key> { action:"save"|"clear"|"syncDiscord", eventKey, items? }
             (Discord-Befehle stehen im Kanal mit "zuordnung" im Namen, z. B. "Relgok = 1H Mace")
        - Discord-Interaktionen (Comp-Nachricht mit Rollen-Dropdown, Anmeldung direkt auf der Comp):
             POST /discord/interactions      (Ed25519-Signatur, DISCORD_PUBLIC_KEY; PING, Slash-Befehl /lfg,
                                              Select "tf_signup" (ZvZ-Anmeldung), "tf_ping" (Rolle/Ping sofort an/aus))
             GET/POST /roles?key=<mod-key>   (Rollen & Content-Pings per Reaktion: status | sync | enable | disable; KV rb:roleroles:v1)
        - Auto-Gast (neue Mitglieder ohne Rolle bekommen automatisch die Gast-Rolle):
             GET/POST /autorole?key=<mod-key> (Status | sync | enable | disable; KV rb:autorole:v1)
             braucht das Privileged Intent SERVER MEMBERS INTENT (Developer Portal) und einen Cron-Trigger.
        - Regear-Lager (oeffentlich lesbar):
             GET  /regear                      (ohne Key)
             POST /regear                      (X-Lead-Name, X-Lead-Code; ohne LEAD_*: ?key=<mod-key>)
             POST /regear/auth                 { name, code }
        - Dodge-Training (oeffentliche Wochen-Bestenliste, Montag 00:00 Europe/Berlin):
             GET  /dodge                       (Top 50 der aktuellen Woche, Vorwoche, Countdown-Zeiten)
             GET  /dodge?week=YYYY-MM-DD       (Archiv einer Woche)
             POST /dodge                       { action:"start" } -> signiertes Run-Token (KI-/Bot-Schutz)
             POST /dodge                       { name, score, time, token, guard }
        - Pixel Runner / Jump & Run (öffentliche Wochen-Bestenliste, schnellste Zeit):
             GET  /runner                      (Top 50 der aktuellen Woche, Vorwoche, Countdown-Zeiten)
             GET  /runner?week=YYYY-MM-DD      (Archiv einer Woche)
             POST /runner                      { action:"start" } -> signiertes Run-Token
             POST /runner                      { name, score, time, token, guard }
        - Pixel Runner – Endlos-Bestenliste (Mehr-Mechaniken-Punkte, Preise 3/2/1 Mio. Silver):
             GET  /endless                    (Top 50 nach Punkten, Vorwoche, Preise, Zeiten)
             GET  /endless?week=YYYY-MM-DD    (Archiv einer Woche)
             GET  /endless?ghost=1            (Positionsproben des Wochen-Platz-1 als Geist)
             POST /endless                    { action:"start" } -> Run-Token (en1., KI-/Bot-Schutz)
             POST /endless                    { name, score, time, distance, coins, combo, passages, deaths, token, guard, ghost? }
        - Minigame-Verwaltung (aktuelles Minispiel, KV minigame:state:v1):
             GET  /minigame                    (öffentlich: aktuelles/geplantes Minispiel)
             GET  /minigame?key=<mod-key>      (Verwaltung: Zustand, Spiele, Verlauf)
             POST /minigame?key=<mod-key>      { action:"set", game:"dodge"|"runner", startAt?, by? } | { action:"reset" }
       - Cron (scheduled), hoechstens 1x pro Stunde (Rollen/Auto-Gast laufen
         bei jedem Trigger, mindestens 2 Minuten Abstand):
           1. Rollen/Pings per Reaktion abgleichen (nur wenn in /roles aktiv)
           2. Auto-Gast: neue Mitglieder ohne Rolle bekommen "Gast"
           3. letzte 3 Battles auf Mehrfach-Tode pruefen
           4. finale Zuweisung von AlbionZvZ in die Comp-Nachricht uebernehmen
              (ueberschreibt dabei den Vorschlag der Seite)

   Bindings:
     MOD_KEY            (Pflicht, Moderatoren-Key)
     DISCORD_TOKEN      (Pflicht für Meldungen)
     DISCORD_CHANNEL_ID (Pflicht, einziger Zielkanal für Feedback/Anmeldungen/Comp/Todeswarnungen)
     DISCORD_EXTRA_CHANNELS wird NICHT mehr verwendet (alte Extra-/Fallback-Kanäle werden nicht
                            mehr bespielt; Variable in Cloudflare bei Bedarf leeren/löschen).
     DISCORD_USER_ID    (optional, nur Fallback-DM wenn keine Kanal-ID gesetzt ist)
     DISCORD_GUILD_ID   (optional, Server-ID; sonst aus DISCORD_CHANNEL_ID abgeleitet)
     DISCORD_GAST_ROLE_ID (optional, feste Rollen-ID fuer Auto-Gast; sonst Rolle "Gast" per Name)
     ALERT_GUILD        (optional, Gilden-ID für den Cron; Standard ist The-Fallen)
     FEEDBACK_TF        (Pflicht, KV; dient auch als Cache für Tode)
     LEAD_RELGOK        (optional, SHA-256-Hex des Leitungscodes)
     LEAD_AMAYANA       (optional, SHA-256-Hex des Leitungscodes)
     LEAD_TAKUMOTO      (optional, SHA-256-Hex des Leitungscodes)
     Hinweis: Sind keine LEAD_*-Secrets gesetzt, darf der Mod-Key schreiben.
              Sobald mindestens eines gesetzt ist, gilt nur noch der Leitungs-Code.
   ========================================================================== */

/* ============================================================
   ROSTER-BRAIN · Hilfsfunktionen
   ============================================================ */

const AZ_BASE = 'https://www.albionzvz.com';
const META_TTL_MS = 5 * 60 * 1000;          // Event-Seite 5 Minuten cachen
const META_CACHE = new Map();               // token -> { at, data } (pro Isolate)

const ROSTER_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json'
};

function rosterJson(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: ROSTER_HEADERS });
}

/* ---------- Event-Seite parsen ------------------------------------------- */

function extractRsc(html) {
  const chunks = [];
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    try { chunks.push(JSON.parse('"' + m[1] + '"')); }
    catch (e) { /* unvollständiger Chunk */ }
  }
  return chunks.join('\n');
}

function sliceBalanced(text, start) {
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else {
      if (c === '"') inStr = true;
      else if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth === 0) return text.slice(start, i + 1);
      }
    }
  }
  return null;
}

/** Schneidet ab start ein JSON-Array oder -Objekt aus (Strings werden beachtet). */
function sliceJson(text, start) {
  const open = text[start];
  const close = open === '[' ? ']' : '}';
  if (open !== '[' && open !== '{') return null;

  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else {
      if (c === '"') inStr = true;
      else if (c === open) depth++;
      else if (c === close) {
        depth--;
        if (depth === 0) return text.slice(start, i + 1);
      }
    }
  }
  return null;
}

function parseEventHtml(html) {
  const rsc = extractRsc(html);
  if (!rsc) return null;

  const roles = {};
  const roleRe = /"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})":\{"name":"([^"]+)","playstyle":"([^"]+)"\}/g;
  let m;
  while ((m = roleRe.exec(rsc)) !== null) {
    roles[m[1]] = { name: m[2], playstyle: m[3] };
  }
  if (!Object.keys(roles).length) return null;

  const anchor = rsc.indexOf('"cosmeticsUiEnabled"');
  if (anchor < 0) return null;
  const raw = sliceBalanced(rsc, rsc.lastIndexOf('{', anchor));
  if (!raw) return null;

  let data;
  try { data = JSON.parse(raw); } catch (e) { return null; }
  if (!data || !Array.isArray(data.parties)) return null;

  const roleName = id => (roles[id] ? roles[id].name : null);
  const playerName = id => {
    const p = (data.players || []).find(x => x.id === id);
    return p ? p.displayName : null;
  };

  const parties = data.parties.map(pt => ({
    title: pt.title || 'Party',
    slots: (pt.slots || []).map(s => {
      const weapons = (s.roleOptionIds || []).map(roleName).filter(Boolean);
      return { weapons, player: s.assignedPlayerId ? playerName(s.assignedPlayerId) : null };
    })
  }));

  const playstyles = {};
  const roleNames = {};
  Object.values(roles).forEach(r => { playstyles[r.name] = r.playstyle; });
  Object.entries(roles).forEach(([id, r]) => { roleNames[id] = r.name; });

  const ev = data.event || {};
  return {
    event: {
      id: ev.id || null,
      title: ev.title || 'Event',
      startsAt: ev.startsAt || null,
      status: ev.status || null,
      shotCaller: ev.shotCallerDisplayName || null
    },
    parties,
    playstyles,
    roleNames
  };
}

/** Players-Tabelle aus der öffentlichen Gildenseite (view=players). */
function parseGuildPlayers(html) {
  const rsc = extractRsc(html);
  if (!rsc) return null;

  const marker = '"players":[';
  const i = rsc.indexOf(marker);
  if (i < 0) return null;

  const start = i + marker.length - 1;
  const raw = sliceJson(rsc, start);
  if (!raw) return null;

  let arr;
  try { arr = JSON.parse(raw); } catch (e) { return null; }
  if (!Array.isArray(arr)) return null;

  return arr
    .filter(p => p && p.name)
    .map(p => ({
      name: p.name,
      battles: p.battles || 0,
      kills: p.kills || 0,
      deaths: p.deaths || 0,
      fame: p.killFame || 0,
      lastSeen: p.lastSeenMs || 0
    }));
}

/** Spielerstatistik der Gilde für ein Zeitfenster (7d/30d/90d/all), 12 h gecacht. */
async function guildPlayers(env, guildId, windowKey, force) {
  const key = 'rb:gp:' + guildId + ':' + windowKey;
  if (!force) {
    const cached = await kvGet(env, key);
    if (cached && cached.at && Date.now() - cached.at < 12 * 60 * 60 * 1000) return cached;
  }

  const url = AZ_BASE + '/guilds/europe/' + encodeURIComponent(guildId)
    + '?view=players'
    + '&minMass=' + ZVZ_MASS_MIN
    + '&maxMass=' + ZVZ_MASS_MAX
    + '&window=' + encodeURIComponent(windowKey);

  const res = await fetch(url, {
    headers: { 'Accept': 'text/html', 'User-Agent': ALBION_UA }
  });
  if (!res.ok) throw new Error('guild players HTTP ' + res.status);

  const html = await res.text();
  const players = parseGuildPlayers(html);
  if (!players) throw new Error('guild players not parseable');

  const out = { at: Date.now(), window: windowKey, players };
  await kvPut(env, key, out, 43200);
  return out;
}

/** Gesamtübersicht: alle Spieler eines Fensters. */
async function handleGuildStats(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const guild = (url.searchParams.get('guild') || '').trim();
  if (!/^[A-Za-z0-9_-]{10,30}$/.test(guild)) {
    return rosterJson({ error: 'bad_guild' }, 400);
  }

  const windowKey = (url.searchParams.get('window') || '30d').toLowerCase();
  const force = url.searchParams.get('force') === '1';

  let gp;
  try { gp = await guildPlayers(env, guild, windowKey, force); }
  catch (e) { return rosterJson({ error: 'guild_players_unreachable', detail: String(e && e.message || e) }, 502); }

  const players = gp.players.map(p => ({
    name: p.name,
    battles: p.battles,
    kills: p.kills,
    deaths: p.deaths,
    kd: p.deaths ? Math.round((p.kills / p.deaths) * 100) / 100 : null,
    fame: p.fame,
    lastSeen: p.lastSeen
  }));

  return rosterJson({
    guild,
    window: windowKey,
    fetchedAt: new Date(gp.at).toISOString(),
    players
  });
}

/** 3-Tage-Auswertung aus den ZvZ-Battles, 12 h gecacht. */
async function handleGuildRecent(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const guild = (url.searchParams.get('guild') || '').trim();
  if (!/^[A-Za-z0-9_-]{10,30}$/.test(guild)) {
    return rosterJson({ error: 'bad_guild' }, 400);
  }

  const force = url.searchParams.get('force') === '1';
  const key = 'rb:recent3:' + guild;

  if (!force) {
    const cached = await kvGet(env, key);
    if (cached && cached.at && Date.now() - cached.at < 12 * 60 * 60 * 1000) return rosterJson(cached);
  } else {
    await kvDelete(env, 'rb:zvz:' + guild);
  }

  let battles = [];
  try { battles = await zvzAggregate(env, guild, 3, ZVZ_AGG_MAX); }
  catch (e) { return rosterJson({ error: 'battles_unreachable', detail: String(e && e.message || e) }, 502); }

  const map = new Map();
  battles.forEach(bt => {
    (bt.players || []).forEach(p => {
      if (p.guildId !== guild) return;
      const row = map.get(p.name) || { name: p.name, battles: 0, kills: 0, deaths: 0, last: 0 };
      row.battles++;
      row.kills += p.kills || 0;
      row.deaths += p.deaths || 0;
      row.last = Math.max(row.last, bt.t);
      map.set(p.name, row);
    });
  });

  const players = [...map.values()]
    .map(p => ({
      name: p.name,
      battles: p.battles,
      kills: p.kills,
      deaths: p.deaths,
      kd: p.deaths ? Math.round((p.kills / p.deaths) * 100) / 100 : null,
      lastSeen: p.last,
      risk: p.deaths >= 4 ? 'high' : p.deaths >= 2 ? 'mid' : 'low'
    }))
    .sort((a, b) => b.deaths - a.deaths || b.kills - a.kills);

  const out = {
    at: Date.now(),
    guild,
    days: 3,
    battles: battles.length,
    truncated: battles.length >= ZVZ_AGG_MAX,
    fetchedAt: new Date().toISOString(),
    players
  };
  await kvPut(env, key, out, 43200);
  return rosterJson(out);
}

/** Battles der letzten Tage: Gegner, Ergebnis und Battleboard-Link. */
async function handleBattles(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const guild = (url.searchParams.get('guild') || '').trim();
  if (!/^[A-Za-z0-9_-]{10,30}$/.test(guild)) {
    return rosterJson({ error: 'bad_guild' }, 400);
  }

  const days = Math.min(90, Math.max(1, parseInt(url.searchParams.get('days'), 10) || 14));
  const force = url.searchParams.get('force') === '1';

  let list;
  try { list = await guildZvzBattles(env, guild, force); }
  catch (e) { return rosterJson({ error: 'battles_unreachable', detail: String(e && e.message || e) }, 502); }

  const cutoff = Date.now() - days * 86400000;
  const battles = (list.rows || [])
    .filter(r => r.t >= cutoff)
    .map(r => {
      const gs = r.guilds || [];
      const us = gs.find(g => g.id === guild) || { mass: r.mass, kills: r.kills, deaths: r.deaths, alliance: null };
      const others = gs.filter(g => g.id !== guild);
      const enemies = others.filter(g => !us.alliance || g.alliance !== us.alliance);
      const opp = (enemies.length ? enemies : others).slice().sort((a, b) => (b.mass || 0) - (a.mass || 0));
      const ordered = gs.slice().sort((a, b) =>
        (b.id === guild ? 1 : 0) - (a.id === guild ? 1 : 0) || (b.mass || 0) - (a.mass || 0));
      const kills = us.kills != null ? us.kills : r.kills;
      const deaths = us.deaths != null ? us.deaths : r.deaths;
      return {
        id: r.id,
        start: new Date(r.t).toISOString(),
        end: r.end ? new Date(r.end).toISOString() : null,
        mass: us.mass || r.mass || 0,
        kills: kills || 0,
        deaths: deaths || 0,
        result: (kills || 0) > (deaths || 0) ? 'win' : (kills || 0) < (deaths || 0) ? 'loss' : 'even',
        opponents: opp.map(g => ({ name: g.name, mass: g.mass, kills: g.kills, deaths: g.deaths, alliance: g.alliance })),
        guilds: ordered.map(g => ({
          id: g.id,
          name: g.name,
          mass: g.mass,
          kills: g.kills,
          deaths: g.deaths,
          alliance: g.alliance || null,
          us: g.id === guild
        })),
        allGuilds: ordered.map(g => g.name),
        url: 'https://www.albionzvz.com/battles/' + r.id,
        combinedBase: 'https://www.albionzvz.com/battles/combined?server=europe&guildId='
          + encodeURIComponent(guild) + '&guildName=' + encodeURIComponent((us && us.name) || 'The-Fallen')
      };
    })
    .sort((a, b) => new Date(b.start) - new Date(a.start));

  return rosterJson({
    guild,
    days,
    fetchedAt: new Date(list.at).toISOString(),
    battles
  });
}

async function loadEventMeta(token) {
  const hit = META_CACHE.get(token);
  if (hit && Date.now() - hit.at < META_TTL_MS) return hit.data;

  const res = await fetch(AZ_BASE + '/e/' + token, {
    headers: {
      'Accept': 'text/html,application/xhtml+xml',
      'User-Agent': 'The-Fallen-Roster/1.0 (+https://the-fallen-zvz.github.io/)'
    }
  });
  if (!res.ok) throw new Error('event page HTTP ' + res.status);

  const html = await res.text();
  const meta = parseEventHtml(html);
  if (!meta) throw new Error('event page not parseable');

  META_CACHE.set(token, { at: Date.now(), data: meta });
  return meta;
}

async function loadEventRoster(token) {
  const res = await fetch(AZ_BASE + '/api/events/public/' + token + '/roster', {
    headers: { 'Accept': 'application/json' },
    cf: { cacheTtl: 0 }
  });
  if (!res.ok) throw new Error('roster HTTP ' + res.status);
  return res.json();
}

/* ---------- Roster -------------------------------------------------------- */

async function handleRoster(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const token = (url.searchParams.get('event') || '').trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(token)) {
    return rosterJson({ error: 'bad_event', hint: 'Token = die 64 Zeichen aus /e/...' }, 400);
  }

  /* Kein Queue-Flush mehr: Meldungen gehen sofort raus, Doppelungen blockt der Ledger. */

  let meta, roster;
  try { meta = await loadEventMeta(token); }
  catch (e) { return rosterJson({ error: 'event_unreachable', detail: String(e && e.message || e) }, 502); }
  try { roster = await loadEventRoster(token); }
  catch (e) { return rosterJson({ error: 'roster_unreachable', detail: String(e && e.message || e) }, 502); }

  /* Fuer den Cron merken – so laeuft die finale Uebernahme auch, wenn
     niemand die Seite offen hat (14 Tage, pro Event). */
  await rememberEvent(env, token, (meta.event || {}).title, (meta.event || {}).status);

  const players = (roster.players || [])
    .filter(p => p && p.signedUp)
    .map(p => ({
      name: p.displayName,
      prefs: (p.preferenceRoleIds || []).filter(Boolean).map(id => meta.roleNames[id] || null).filter(Boolean),
      tentative: !!p.isTentative,
      note: p.comment || ''
    }));

  /* Discord-Anmeldungen direkt von der Comp-Nachricht (Dropdown) als Spieler ergaenzen. */
  let discordSignups = [];
  try {
    const scope = 'ev-' + token.slice(0, 24);
    discordSignups = await compSignups(env, scope);
    const have = new Set(players.map(p => String(p.name || '').trim().toLowerCase()));
    discordSignups.forEach(ds => {
      const key = String(ds.name || '').trim().toLowerCase();
      if (!key || have.has(key)) return;
      have.add(key);
      players.push({ name: ds.name, prefs: ds.value ? [ds.value] : [], tentative: false, note: '', discord: true });
    });
  } catch (e) { discordSignups = []; }

  /* Finale Zuweisung von AlbionZvZ sofort in Discord nachziehen - der Cron
     macht dasselbe zusaetzlich jede Stunde, auch ohne offene Seite. */
  let final = null;
  try { final = await syncOneFinal(env, token, false, { meta, roster }); }
  catch (e) { final = null; }

  /* Manuelle Zuteilungen dieses Events (Website + Discord-Befehle). */
  let manualItems = [];
  try {
    const mst = await manualLoad(env, manualScopeFromToken(token));
    manualItems = mst.items || [];
  } catch (e) { manualItems = []; }

  return rosterJson({
    event: meta.event,
    parties: meta.parties,
    playstyles: meta.playstyles,
    players,
    manual: manualItems,
    discordSignups: discordSignups.map(x => ({ name: x.name, value: x.value })),
    final: final ? {
      assigned: final.assigned || 0,
      updated: !!final.updated,
      created: !!final.created,
      skipped: final.skipped || null,
      message: final.message || null
    } : null,
    fetchedAt: new Date().toISOString()
  });
}

/* ---------- Discord ------------------------------------------------------- */

const DISCORD_API = 'https://discord.com/api/v10';
let LAST_DISCORD = null;                     // letzter Discord-Fehler (nur Diagnose)
const WORKER_VERSION = '2026-12-29-4';      // erscheint in /health - zeigt, ob der Deploy aktuell ist
const SEND_CLAIM_TTL = 10 * 60;              // Anspruch auf einen Text (Sekunden)
const SEND_CLAIM_WAIT_MS = 300;              // so lange warten, bis parallele Aufrufe den Anspruch sehen
const SEND_LEDGER_TTL = 30 * 60;             // derselbe Text geht 30 Min nur einmal raus (Sekunden)
const CRON_MIN_GAP_MS = 55 * 60 * 1000;      // Cron arbeitet hoechstens 1x pro Stunde (24 Laeufe/Tag)

function hashText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function discordAuth(env) {
  return {
    'Authorization': 'Bot ' + env.DISCORD_TOKEN,
    'Content-Type': 'application/json'
  };
}

/** Zielkanal: ausschliesslich DISCORD_CHANNEL_ID (kein Extra-/Fallback-Kanal mehr). */
function channelIds(env) {
  const main = String(env.DISCORD_CHANNEL_ID || '').trim();
  return /^\d{5,25}$/.test(main) ? [main] : [];
}

/** Eine Nachricht in einen Kanal posten (Text und/oder Embeds). 1 = ok, 0 = fehlgeschlagen. */
async function postChannel(env, channelId, content, embeds) {
  if (!env.DISCORD_TOKEN || !channelId) return 0;
  try {
    const payload = { content: String(content || '').slice(0, 1900) };
    if (embeds && embeds.length) {
      payload.embeds = embeds.slice(0, 10);
      if (!payload.content) delete payload.content;
    }
    const res = await fetch(DISCORD_API + '/channels/' + channelId + '/messages', {
      method: 'POST',
      headers: discordAuth(env),
      body: JSON.stringify(payload)
    });
    if (res.ok) return 1;
    LAST_DISCORD = {
      at: new Date().toISOString(),
      status: res.status,
      body: (await res.text()).slice(0, 300),
      channel: channelId
    };
    return 0;
  } catch (e) {
    LAST_DISCORD = { at: new Date().toISOString(), status: 0, body: String(e && e.message || e), channel: channelId };
    return 0;
  }
}

/** Fallback: DM an alle Moderatoren. */
async function dmMods(env, content, embeds) {
  const ids = String(env.DISCORD_USER_ID || '').split(',').map(s => s.trim()).filter(Boolean);
  let sent = 0;
  for (const id of ids) {
    try {
      const dm = await fetch(DISCORD_API + '/users/@me/channels', {
        method: 'POST',
        headers: discordAuth(env),
        body: JSON.stringify({ recipient_id: id })
      });
      if (!dm.ok) continue;
      const ch = await dm.json();
      if (await postChannel(env, ch.id, content, embeds)) sent++;
    } catch (e) { /* nächster Empfänger */ }
  }
  return sent;
}

/** Alle Meldungen gehen in alle Zielkanaele; ohne Kanal-ID als DM. */
async function notifyMods(env, content, embeds) {
  if (!env.DISCORD_TOKEN) return 0;
  const ids = channelIds(env);
  if (!ids.length) return dmMods(env, content, embeds);
  let sent = 0;
  for (const id of ids) sent += await postChannel(env, id, content, embeds);
  return sent;
}

/** Merker "dieser Text ist raus" (pro Kanal-Set und Text-Hash). */
function sentKey(env, hash) {
  return 'rb:sent:' + (channelIds(env).join(',') || 'dm') + ':' + hash;
}

/**
 * Anspruch auf einen Text: erst schreiben, kurz warten, dann zuruecklesen.
 * Von mehreren gleichzeitigen Aufrufen (mehrere Tabs, Roster-Poll, Cron)
 * gewinnt dadurch genau einer – alle anderen sehen den fremden Anspruch.
 */
async function claimSend(env, content, embeds) {
  const hash = hashText(String(content || '') + '\n--\n' + JSON.stringify(embeds || []));
  const key = sentKey(env, hash);

  const prev = await kvGet(env, key);
  if (prev) return { hash, key, token: null, state: prev.state || 'sent', at: prev.at || 0 };

  const token = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  await kvPut(env, key, { state: 'claim', at: Date.now(), token, hash }, SEND_CLAIM_TTL);
  await sleep(SEND_CLAIM_WAIT_MS);
  const back = await kvGet(env, key);

  if (back && back.state === 'claim' && back.token === token) {
    return { hash, key, token, state: 'claim', at: back.at || Date.now() };
  }
  return { hash, key, token: null, state: (back && back.state) || 'claim', at: (back && back.at) || 0 };
}

/**
 * Sendet einen Text hoechstens einmal pro SEND_LEDGER_TTL.
 * Damit kann derselbe Text nicht mehrfach rausgehen, auch wenn mehrere
 * Geraete/Tabs denselben Request im selben Moment schicken.
 */
async function sendOnce(env, content, embeds) {
  const claim = await claimSend(env, content, embeds);
  if (!claim.token) {
    return { sent: 0, duplicate: true, state: claim.state, at: claim.at };
  }
  const sent = await notifyMods(env, content, embeds);
  if (sent > 0) {
    await kvPut(env, claim.key, { state: 'sent', at: Date.now(), hash: claim.hash }, SEND_LEDGER_TTL);
  } else {
    await kvDelete(env, claim.key);   // Fehlversuch gibt den Text wieder frei
  }
  return { sent, duplicate: false, state: sent > 0 ? 'sent' : 'failed', at: Date.now() };
}

/* ---------- Log und Meldungen --------------------------------------------- */

/** Letzte Entscheidungen pro Event mitschreiben (fuer /changes und /health). */
async function logNotify(env, scope, entry) {
  try {
    const key = 'rb:notifylog:' + (env.DISCORD_CHANNEL_ID || 'dm') + ':' + scope;
    const prev = await kvGet(env, key);
    const list = Array.isArray(prev) ? prev : [];
    list.unshift(Object.assign({ at: Date.now(), scope }, entry));
    await kvPut(env, key, list.slice(0, 40), 604800);   // 7 Tage, 40 Meldungen
  } catch (e) { /* Log ist optional */ }
}

/* ---------- Anmeldungen melden -------------------------------------------- */

async function handleNotify(request, env) {
  if (request.method !== 'POST') return rosterJson({ error: 'method_not_allowed' }, 405);

  let body;
  try { body = await request.json(); }
  catch (e) { return rosterJson({ error: 'bad_json' }, 400); }

  if (!env.MOD_KEY || body.key !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const link = (typeof body.link === 'string' && /^https:\/\//.test(body.link))
    ? body.link
    : 'https://the-fallen-zvz.github.io/ZvZ-Guides/#admin-roster';

  const auth = discordAuth(env);

  /* Link in alle Zielkanaele posten und anpinnen */
  if (body.type === 'pin') {
    const ids = channelIds(env);
    if (!ids.length) {
      return rosterJson({ error: 'no_channel', hint: 'DISCORD_CHANNEL_ID fehlt (Variable im Worker anlegen)' }, 400);
    }
    const results = [];
    for (const ch of ids) {
      const send = await fetch('https://discord.com/api/v10/channels/' + ch + '/messages', {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({ content: '**Roster-Brain**\nManuelle Anpassung: ' + link })
      });
      if (!send.ok) {
        results.push({ channel: ch, error: 'send_failed', detail: (await send.text()).slice(0, 200) });
        continue;
      }
      const msg = await send.json();
      if (!msg || !msg.id) {
        results.push({ channel: ch, error: 'no_message_id' });
        continue;
      }
      const pin = await fetch('https://discord.com/api/v10/channels/' + ch + '/pins/' + msg.id, {
        method: 'PUT',
        headers: { 'Authorization': 'Bot ' + env.DISCORD_TOKEN }
      });
      if (!pin.ok) {
        results.push({ channel: ch, error: 'pin_failed', detail: (await pin.text()).slice(0, 200), id: msg.id });
        continue;
      }
      results.push({ channel: ch, ok: true, id: msg.id });
    }
    if (!results.some(r => r.ok)) {
      return rosterJson({ error: 'pin_failed', detail: results, hint: 'Bot braucht SEND_MESSAGES und MANAGE_MESSAGES' }, 502);
    }
    return rosterJson({ ok: true, pinned: true, channels: results });
  }

  return rosterJson({ error: 'unknown_type', hint: "type:'pin' oder POST /comp" }, 400);
}

/* ---------- Comp-Nachricht: einmal posten, danach editieren --------------- */

/** Scope des Events (Token, sonst Titel) – gleiche Logik wie in handleChanges. */
function eventScope(body){
  const raw = String((body && body.eventKey) || '').toLowerCase();
  if (/^[0-9a-f]{64}$/.test(raw)) return 'ev-' + raw.slice(0, 24);
  const title = String((body && body.event) || 'default').toLowerCase();
  return title.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'default';
}

function compMsgKey(channel, scope){
  return 'rb:compmsg:' + (channel || 'dm') + ':' + scope;
}

/** Discord-Payload der Comp: Embed-Karte, erste fette Zeile wird der Titel. */
function compPayload(content){
  const text = String(content || '');
  const head = text.match(/^\*\*([^*\n]+)\*\*\s*\n?/);
  if (head) {
    return {
      allowed_mentions: { parse: [] },
      embeds: [{
        title: ('⚔️ ' + head[1]).slice(0, 250),
        description: (text.slice(head[0].length) || text).slice(0, 4096),
        color: 0xc4a1ff,
        footer: { text: 'The-Fallen · automatisch aktualisiert' },
        timestamp: new Date().toISOString()
      }]
    };
  }
  return { content: text.slice(0, 1990), allowed_mentions: { parse: [] } };
}

/** Eine Comp-Nachricht in genau einem Kanal anlegen/aktualisieren. */
async function upsertOneComp(env, channel, scope, body, opts){
  const key = compMsgKey(channel, scope);
  const prev = await kvGet(env, key);
  const token = (opts && opts.token) || null;

  if (prev && prev.id) {
    const res = await fetch(DISCORD_API + '/channels/' + channel + '/messages/' + prev.id, {
      method: 'PATCH', headers: discordAuth(env), body
    });
    if (res.ok) {
      await kvPut(env, key, { id: prev.id, at: Date.now() }, 30 * 86400);
      try { await kvPut(env, 'rb:compmap:' + prev.id, { scope, token, channel, at: Date.now() }, 30 * 86400); } catch (e) { /* egal */ }
      return { ok: true, updated: true, id: prev.id };
    }
    const detail = (await res.text()).slice(0, 300);
    if (res.status !== 404) {
      LAST_DISCORD = { at: new Date().toISOString(), status: res.status, body: detail, channel };
      return { error: 'edit_failed', detail };
    }
    await kvDelete(env, key);      /* Nachricht wurde im Discord geloescht -> neu posten */
  }

  const send = await fetch(DISCORD_API + '/channels/' + channel + '/messages', {
    method: 'POST', headers: discordAuth(env), body
  });
  if (!send.ok) {
    const detail = (await send.text()).slice(0, 300);
    LAST_DISCORD = { at: new Date().toISOString(), status: send.status, body: detail, channel };
    return { error: 'send_failed', detail };
  }
  const msg = await send.json();
  if (!msg || !msg.id) return { error: 'no_message_id' };
  await kvPut(env, key, { id: msg.id, at: Date.now() }, 30 * 86400);
  try { await kvPut(env, 'rb:compmap:' + msg.id, { scope, token, channel, at: Date.now() }, 30 * 86400); } catch (e) { /* egal */ }
  return { ok: true, created: true, id: msg.id };
}

/* ---------- Discord-Anmeldung direkt auf der Comp-Nachricht (Dropdown) ------- */

/** Discord-Anmeldungen fuer einen Event-Scope: [{ id, name, value, at }] */
async function compSignups(env, scope) {
  const ds = await kvGet(env, 'rb:dsignup:' + scope);
  const users = ds && ds.users && typeof ds.users === 'object' ? ds.users : {};
  return Object.entries(users).map(([id, u]) => ({
    id, name: String((u && u.name) || ''), value: String((u && u.value) || ''), at: Number((u && u.at) || 0)
  })).filter(x => x.name);
}

async function compSignupSummary(env, scope) {
  const list = await compSignups(env, scope);
  if (!list.length) return '';
  const names = list.map(u => '**' + u.name + '**' + (u.value ? ' (' + u.value + ')' : ''));
  const shown = names.slice(0, 20).join(', ');
  return '📝 **Discord-Anmeldungen (' + list.length + '):** ' + shown.slice(0, 900) + (list.length > 20 ? ' … (+' + (list.length - 20) + ')' : '');
}

function signupOptionsFromList(list) {
  const out = []; const seen = new Set();
  (Array.isArray(list) ? list : []).slice(0, 24).forEach(o => {
    if (!o) return;
    const value = String(o.value !== undefined ? o.value : (o.label || '')).trim().slice(0, 100);
    const label = String(o.label !== undefined ? o.label : (o.value || '')).trim().slice(0, 100);
    if (!value || !label || seen.has(value)) return;
    seen.add(value);
    out.push({ label, value });
  });
  return out;
}

function signupOptionsFromMeta(meta) {
  const out = []; const seen = new Set();
  (meta && meta.parties ? meta.parties : []).forEach(pt => (pt.slots || []).forEach(sl => {
    const ws = sl.weapons || [];
    if (!ws.length) return;
    const w = ws[0];
    if (!w || seen.has(w)) return;
    seen.add(w);
    const role = slotRoleShort(meta, sl);
    out.push({ label: (role + ' · ' + ws.join(' / ')).slice(0, 100), value: String(w).slice(0, 100) });
  }));
  return out.slice(0, 24);
}

function signupComponentsFromOptions(options) {
  if (!Array.isArray(options) || !options.length) return null;
  const list = []; const seen = new Set();
  options.forEach(o => {
    if (!o) return;
    const value = String(o.value || o.label || '').trim().slice(0, 100);
    const label = String(o.label || o.value || '').trim().slice(0, 100);
    if (!value || !label || seen.has(value)) return;
    seen.add(value);
    list.push({ label, value });
  });
  if (!list.length) return null;
  list.push({ label: '❌ Abmelden / Eintrag entfernen', value: '__out__' });
  return [{
    type: 1,
    components: [{
      type: 3,
      custom_id: 'tf_signup',
      placeholder: 'Rolle / Waffe für ZvZ wählen …',
      min_values: 1,
      max_values: 1,
      options: list.slice(0, 25)
    }]
  }];
}

/** Comp-Payload inkl. Discord-Anmelde-Liste (Text) und Dropdown (Components). */
async function buildCompPayload(env, scope, content) {
  const payload = compPayload(content);
  const sum = await compSignupSummary(env, scope);
  if (sum) {
    if (payload.embeds && payload.embeds[0]) {
      const e = payload.embeds[0];
      e.description = ((e.description || '') + '\n\n' + sum).slice(0, 4096);
    } else if (payload.content) {
      payload.content = (payload.content + '\n\n' + sum).slice(0, 1990);
    }
  }
  const opts = await kvGet(env, 'rb:dsignupopts:' + scope);
  const comps = signupComponentsFromOptions(opts);
  if (comps) payload.components = comps;
  return JSON.stringify(payload);
}

/** Eine Comp-Nachricht pro Event und Zielkanal. */
async function upsertCompMessage(env, scope, content, opts){
  opts = opts || {};
  const channels = channelIds(env);
  if (!env.DISCORD_TOKEN || !channels.length) return { error: 'no_channel' };

  try { await kvPut(env, 'rb:compcontent:' + scope, String(content || ''), 30 * 86400); } catch (e) { /* egal */ }
  if (Array.isArray(opts.signupOptions) && opts.signupOptions.length) {
    const cleanOpts = signupOptionsFromList(opts.signupOptions);
    if (cleanOpts.length) { try { await kvPut(env, 'rb:dsignupopts:' + scope, cleanOpts, 30 * 86400); } catch (e) { /* egal */ } }
  }

  const body = await buildCompPayload(env, scope, content);
  const results = [];
  for (const channel of channels) {
    const r = await upsertOneComp(env, channel, scope, body, { token: opts.token || null });
    results.push(Object.assign({ channel }, r));
  }

  const okOnes = results.filter(r => r.ok);
  if (!okOnes.length) {
    const bad = results.find(r => r.error) || {};
    return { error: bad.error || 'send_failed', detail: bad.detail || null, channels: results };
  }
  return {
    ok: true,
    updated: okOnes.some(r => r.updated),
    created: okOnes.some(r => r.created),
    id: okOnes[0].id,
    channels: results,
    partial: okOnes.length !== results.length
  };
}

/**
 * POST /comp { key, event, eventKey, content, changes? }
 * content = fertige Comp (Party 1 + Party 2). Beim ersten Aufruf wird gepostet,
 * danach ausschliesslich dieselbe Nachricht aktualisiert.
 */
async function handleComp(request, env){
  if (request.method !== 'POST') return rosterJson({ error: 'method_not_allowed' }, 405);

  let body;
  try { body = await request.json(); }
  catch (e) { return rosterJson({ error: 'bad_json' }, 400); }

  if (!env.MOD_KEY || body.key !== env.MOD_KEY) return rosterJson({ error: 'unauthorized' }, 401);

  const content = String(body.content || '').trim();
  if (!content) return rosterJson({ error: 'no_content' }, 400);

  const scope = eventScope(body);

  /* Event registrieren, damit der Cron die finale Zuweisung auch ohne
     geoeffnete Seite weiterpflegen kann. */
  const eventToken = String(body.eventKey || '').trim().toLowerCase();
  if (isEventToken(eventToken)) await rememberEvent(env, eventToken, body.event, '');

  const changes = Array.isArray(body.changes)
    ? body.changes.slice(0, 25).map(c => ({
        name: String(c.name || '').slice(0, 40),
        role: String(c.role || '').slice(0, 60),
        manual: !!c.manual
      }))
    : [];

  /* Finale Zuweisung von AlbionZvZ gewinnt: ein Vorschlag ueberschreibt sie nicht. */
  const finalState = await kvGet(env, finalKey(env, scope));
  if (finalState && finalState.sig && body.final !== true) {
    if (changes.length) {
      await logNotify(env, scope, {
        event: String(body.event || '').slice(0, 80),
        changes, count: changes.length,
        result: 'cooldown'          /* im Spiegel als "Sperre" sichtbar */
      });
    }
    return rosterJson({
      ok: true, updated: false, created: false,
      id: finalState.id || null, final: true, skipped: 'final_active'
    });
  }

  const out = await upsertCompMessage(env, scope, content, {
    token: isEventToken(eventToken) ? eventToken : null,
    signupOptions: Array.isArray(body.signupOptions) ? body.signupOptions : undefined
  });
  if (out.error === 'no_channel') {
    return rosterJson({ error: 'no_channel', hint: 'DISCORD_CHANNEL_ID fehlt (Variable im Worker anlegen)' }, 400);
  }
  if (out.error) {
    return rosterJson({ error: out.error, detail: out.detail || null, hint: 'Bot braucht SEND_MESSAGES und MANAGE_MESSAGES (fuer Edits)' }, 502);
  }

  if (changes.length) {
    await logNotify(env, scope, {
      event: String(body.event || '').slice(0, 80),
      changes, count: changes.length,
      result: out.updated ? 'updated' : 'sent'
    });
  }

  return rosterJson({
    ok: true,
    updated: !!out.updated,
    created: !!out.created,
    id: out.id,
    channels: out.channels || null,
    partial: !!out.partial
  });
}

/**
 * GET /changes?key=.&event=<64-hex>[&limit=40]
 * Liefert die zuletzt per Discord gemeldeten An-/Abmeldungen (Spiegel fuer die Seite).
 */
async function handleChanges(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '40', 10)));
  const prefix = 'rb:notifylog:' + (env.DISCORD_CHANNEL_ID || 'dm') + ':';
  const token = (url.searchParams.get('event') || '').trim().toLowerCase();
  const only = /^[0-9a-f]{64}$/.test(token) ? 'ev-' + token.slice(0, 24) : '';

  let list;
  try { list = await env.FEEDBACK_TF.list({ prefix }); }
  catch (e) { return rosterJson({ entries: [], error: 'kv_unavailable', detail: String(e && e.message || e) }); }

  const entries = [];
  for (const k of list.keys) {
    const scope = k.name.slice(prefix.length);
    if (only && scope !== only) continue;
    const v = await kvGet(env, k.name);
    if (!Array.isArray(v)) continue;
    v.forEach(e => { if (e && e.at) entries.push(Object.assign({ scope }, e)); });
  }

  entries.sort((a, b) => b.at - a.at);
  return rosterJson({ entries: entries.slice(0, limit), version: WORKER_VERSION, now: new Date().toISOString() });
}

/* ---------- Event-Register (damit der Cron ohne offene Seite arbeitet) ----- */

const EVENT_TTL = 14 * 86400;               // so lange bleibt ein verbundenes Event bekannt
const FINAL_MAX_EVENTS = 6;                 // pro Cron-Lauf hoechstens so viele Events pruefen
const FINAL_END_GRACE_MS = 2 * 86400000;    // 2 Tage nach Eventstart nicht mehr pruefen

function isEventToken(s) {
  return /^[0-9a-f]{64}$/.test(String(s || '').trim().toLowerCase());
}

/** Event merken, damit der Cron es auch ohne geoeffnete Seite weiterpflegt. */
async function rememberEvent(env, token, title, status) {
  const tok = String(token || '').trim().toLowerCase();
  if (!isEventToken(tok)) return;
  await kvPut(env, 'rb:event:' + tok, {
    token: tok,
    title: String(title || '').slice(0, 120),
    status: status ? String(status).slice(0, 24) : null,
    at: Date.now()
  }, EVENT_TTL);
}

/** Zuletzt verbundene Events, neueste zuerst. */
async function knownEvents(env) {
  const out = [];
  try {
    const list = await env.FEEDBACK_TF.list({ prefix: 'rb:event:' });
    for (const k of list.keys) {
      const v = await kvGet(env, k.name);
      if (v && isEventToken(v.token)) out.push(v);
    }
  } catch (e) { /* KV nicht verfuegbar */ }
  out.sort((a, b) => (b.at || 0) - (a.at || 0));
  return out.slice(0, FINAL_MAX_EVENTS);
}

/* ---------- Finale Zuweisung von AlbionZvZ -------------------------------- */

const PLAYSTYLE_SHORT = {
  caller:'Call', offtank:'Tank', dtank:'Tank', tank:'Tank',
  support:'Supp', dps:'DPS', healer:'Heal', battlemount:'BM'
};

/** Wie in der Seite: Klammerzusatz weg, lange Namen kuerzen. */
function shortWeaponName(w) {
  const s = String(w || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  if (s.length <= 18) return s;
  const first = s.split(' ')[0];
  return first.length >= 5 ? first : s.slice(0, 17) + '…';
}

/** Kurzrolle eines Slots aus dem Playstyle der AlbionZvZ-Rolle. */
function slotRoleShort(meta, slot) {
  const w = ((slot && slot.weapons) || [])[0] || '';
  if (!w) return '';
  const ps = (meta.playstyles || {})[w];
  return PLAYSTYLE_SHORT[ps] || 'DPS';
}

/** Name -> "Rolle Waffe" aus der finalen Zuweisung (Relgok auf AlbionZvZ). */
function finalRoleMap(meta) {
  const map = {};
  (meta.parties || []).forEach(pt => (pt.slots || []).forEach(sl => {
    if (!sl.player) return;
    const w = (sl.weapons || [])[0] || '';
    map[sl.player] = (slotRoleShort(meta, sl) + ' ' + shortWeaponName(w)).trim();
  }));
  return map;
}

/** Fingerabdruck der finalen Zuweisung + Anmeldungen ("nichts geaendert"). */
function finalSignature(meta, roster) {
  const slots = [];
  (meta.parties || []).forEach((pt, pi) => (pt.slots || []).forEach((sl, si) => {
    if (!sl.player) return;
    slots.push(pi + ':' + si + '=' + (sl.weapons || []).join('/') + ':' + String(sl.player).toLowerCase());
  }));
  const names = (roster.players || []).filter(p => p && p.signedUp)
    .map(p => String(p.displayName || '').toLowerCase()).filter(Boolean).sort();
  return hashText(slots.join('|') + '#' + names.join(','));
}

function finalStamp(ms) {
  const d = new Date(ms);
  try {
    return d.toLocaleString('de-DE', {
      timeZone: 'Europe/Berlin',
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    });
  } catch (e) {
    return d.toISOString().slice(5, 16).replace('T', ' ');
  }
}

function roleIcon(role) {
  const map = { Call:'📣', Tank:'🛡️', Heal:'❤️', Supp:'🔮', DPS:'⚔️', BM:'🐻', Bank:'🪑' };
  return map[role] || '•';
}

function compSlotLine(r) {
  return roleIcon(r.role) + ' ' + r.role + ' · '
    + (r.name ? '**' + r.name + '**' : '*frei*') + ' · ' + r.weapon;
}

/**
 * Text der finalen Comp-Nachricht direkt aus AlbionZvZ.
 * null = noch nichts zugewiesen (dann bleibt der Vorschlag stehen).
 */
function finalCompText(meta, roster, stamp, manual) {
  const parties = (meta.parties || []).map((pt, pi) => ({
    name: pt.title || ('Party ' + (pi + 1)),
    rows: (pt.slots || []).map((sl, si) => {
      const weapons = sl.weapons || [];
      if (!weapons.length) return null;
      return {
        role: slotRoleShort(meta, sl),
        weapon: shortWeaponName(weapons[0]),
        name: sl.player || '',
        si
      };
    }).filter(Boolean)
  })).filter(pt => pt.rows.length);
  if (!parties.length) return null;

  /* Manuelle Zuteilungen (Website oder Discord-Befehle) ueberschreiben die finale Zuteilung. */
  if (Array.isArray(manual) && manual.length) {
    const low = s => String(s || '').trim().toLowerCase();
    const names = new Set();
    const assigns = [];
    manual.forEach(it => {
      const nm = low(it && it.player); if (!nm) return;
      names.add(nm);
      if (it.pi !== null && it.pi !== undefined && it.si !== null && it.si !== undefined) assigns.push(it);
    });
    parties.forEach(pt => pt.rows.forEach(r => { if (r.name && names.has(low(r.name))) r.name = ''; }));
    assigns.forEach(it => {
      const pt = parties[it.pi]; if (!pt) return;
      const row = pt.rows.find(r => r.si === Number(it.si)); if (!row) return;
      row.name = String(it.player || '');
    });
  }

  const signed = (roster.players || []).filter(p => p && p.signedUp);
  const placed = new Set();
  parties.forEach(pt => pt.rows.forEach(r => { if (r.name) placed.add(r.name); }));

  const assigned = parties.reduce((n, pt) => n + pt.rows.filter(r => r.name).length, 0);
  if (!assigned) return null;

  const title = (meta.event && meta.event.title) || 'ZvZ-Event';
  const out = [
    '**THE-FALLEN · ' + title + '**',
    '✅ **Final aus AlbionZvZ** · 🗓 ' + stamp + ' · 👥 ' + signed.length + ' angemeldet · ✅ ' + assigned + ' gesetzt'
  ];

  /* Alle Parties, pro Slot eine Zeile mit Rollen-Icon. */
  parties.forEach(pt => {
    out.push('', '👥 **' + pt.name + '**');
    pt.rows.forEach(r => out.push(compSlotLine(r)));
  });

  /* Noch nicht besetzte Slots und angemeldete Spieler ohne Slot */
  const openBy = {};
  let openCount = 0;
  parties.forEach(pt => pt.rows.forEach(r => {
    if (r.name) return;
    openCount++;
    openBy[r.role] = (openBy[r.role] || 0) + 1;
  }));
  if (openCount) {
    out.push('');
    out.push('🕳️ **Offen (' + openCount + '):** '
      + Object.entries(openBy).map(([r, n]) => r + ' ' + n).join(' · '));
  }

  const bank = signed.map(p => p.displayName).filter(n => n && !placed.has(n));
  if (bank.length) {
    out.push('');
    out.push('🪑 **Bank (' + bank.length + '):** '
      + bank.slice(0, 20).join(', ')
      + (bank.length > 20 ? ' … und ' + (bank.length - 20) + ' weitere' : ''));
  }

  let text = out.join('\n');
  if (text.length > 1950) text = text.slice(0, 1900) + '\n… (gekuerzt)';
  return text;
}

function finalKey(env, scope) {
  return 'rb:final:' + (env.DISCORD_CHANNEL_ID || 'dm') + ':' + scope;
}

/** Ein Event pruefen: steht dort eine finale Zuweisung, geht sie in die Comp-Nachricht. */
async function syncOneFinal(env, token, force, pre) {
  const scope = 'ev-' + token.slice(0, 24);
  const stateKey = finalKey(env, scope);
  const label = token.slice(0, 8);

  let meta = (pre && pre.meta) || null;
  let roster = (pre && pre.roster) || null;

  if (!meta) {
    try { meta = await loadEventMeta(token); }
    catch (e) { return { event: label, ok: false, error: 'event_unreachable', detail: String(e && e.message || e) }; }
  }

  const title = String((meta.event && meta.event.title) || '').slice(0, 80);
  const startsAt = meta.event && meta.event.startsAt ? new Date(meta.event.startsAt).getTime() : 0;
  if (startsAt && Date.now() - startsAt > FINAL_END_GRACE_MS) {
    return { event: label, title, ok: true, final: null, skipped: 'ended' };
  }

  if (!roster) {
    try { roster = await loadEventRoster(token); }
    catch (e) { return { event: label, title, ok: false, error: 'roster_unreachable', detail: String(e && e.message || e) }; }
  }

  const roleMap = finalRoleMap(meta);
  const assigned = Object.keys(roleMap).length;
  const prev = await kvGet(env, stateKey);

  /* (Noch) nichts zugewiesen bzw. alles geleert -> Vorschlag darf wieder ran */
  if (!assigned) {
    if (prev) {
      await kvDelete(env, stateKey);
      return { event: label, title, ok: true, final: false, cleared: true };
    }
    return { event: label, title, ok: true, final: false, skipped: 'no_assignment' };
  }

  const manualState = await manualLoad(env, scope);
  const manualSig = hashText(JSON.stringify(manualState.items || []));
  const sig = finalSignature(meta, roster) + ':' + manualSig;
  const same = !!(prev && prev.sig === sig);
  /* Unveraendert: nur einmal pro Tag wirklich nachfassen, damit eine im
     Discord geloeschte Nachricht spaetestens dann neu angelegt wird. */
  const VERIFY_MS = 24 * 60 * 60 * 1000;
  if (same && !force && prev.verifiedAt && Date.now() - prev.verifiedAt < VERIFY_MS) {
    return { event: label, title, ok: true, final: true, skipped: 'unchanged', assigned, message: prev.id || null };
  }

  const at = same && prev && prev.at ? prev.at : Date.now();
  const text = finalCompText(meta, roster, finalStamp(at), manualState.items);
  if (!text) return { event: label, title, ok: true, final: false, skipped: 'no_content' };

  const out = await upsertCompMessage(env, scope, text, { token, signupOptions: signupOptionsFromMeta(meta) });
  if (out.error) {
    return { event: label, title, ok: false, error: out.error, detail: out.detail || null, assigned };
  }

  const changes = [];
  if (prev && prev.map) {
    Object.entries(roleMap).forEach(([name, role]) => {
      if (prev.map[name] !== role) changes.push({ name, role });
    });
    Object.keys(prev.map).forEach(name => {
      if (!(name in roleMap)) changes.push({ name, role: '—' });
    });
  }

  await kvPut(env, stateKey, {
    sig, at, id: out.id || (prev && prev.id) || null,
    title, assigned, map: roleMap, scope, verifiedAt: Date.now()
  }, 30 * 86400);

  if (changes.length) {
    await logNotify(env, scope, {
      event: title,
      changes: changes.slice(0, 25),
      count: changes.length,
      result: 'updated'
    });
  }

  return {
    event: label, title, ok: true, final: true,
    updated: !!out.updated, created: !!out.created,
    assigned, changes: changes.length, message: out.id || null
  };
}

/** Alle bekannten Events pruefen (Cron). */
async function syncFinalAssignments(env) {
  const events = await knownEvents(env);
  const results = [];
  for (const ev of events) {
    try { results.push(await syncOneFinal(env, ev.token, false)); }
    catch (e) { results.push({ event: String(ev.token || '').slice(0, 8), ok: false, error: String(e && e.message || e) }); }
  }
  return results;
}

/**
 * GET /final?key=…[&event=<64-hex>][&force=1]
 * Uebertraegt die finale AlbionZvZ-Zuweisung sofort in die Comp-Nachricht.
 * Ohne event werden alle zuletzt verbundenen Events geprueft.
 */
async function handleFinal(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const raw = (url.searchParams.get('event') || '').trim().toLowerCase();
  if (raw && !isEventToken(raw)) {
    return rosterJson({ error: 'bad_event', hint: 'Token = die 64 Zeichen aus /e/...' }, 400);
  }
  const force = url.searchParams.get('force') === '1';

  let events;
  try {
    if (raw) {
      const one = await syncOneFinal(env, raw, force);
      events = [one];
      if (one.title) await rememberEvent(env, raw, one.title, '');
    } else {
      events = await syncFinalAssignments(env);
    }
  } catch (e) {
    return rosterJson({ error: 'final_failed', detail: String(e && e.message || e) }, 502);
  }

  return rosterJson({
    ok: true,
    events,
    known: (await knownEvents(env)).map(e => ({
      token: String(e.token || '').slice(0, 8) + '…',
      title: e.title || null,
      at: e.at ? new Date(e.at).toISOString() : null
    })),
    checkedAt: new Date().toISOString(),
    version: WORKER_VERSION
  });
}

/* ---------- Tode / Aktivität (offizielle Albion-API) ---------------------- */

const ALBION_BASE = 'https://gameinfo-ams.albiononline.com/api/gameinfo';
const DEATH_TTL_MS = 12 * 60 * 60 * 1000;
const ZVZ_MIN_GROUP = 10;   // Fallback, falls die Battle-Liste nicht erreichbar ist
const ZVZ_MASS_MIN = 15;    // unsere typische ZvZ-Größe
const ZVZ_MASS_MAX = 60;    // Comp hat 34 Slots – 29 hat echte Fights (z. B. Masse 32) verschluckt
const ZVZ_LIST_TTL_MS = 15 * 60 * 1000; // neue Battles max. 15 Min. später sichtbar (vorher 12 h)
const ZVZ_AGG_MAX = 40;     // Subrequest-Limit der Free-Instanz (max. 50 pro Aufruf) schonen
const ALERT_MIN_DEATHS = 2; // ab 2 Toden in einem Battle -> Erinnerung
const ALERT_BATTLES = 3;    // die letzten 3 ZvZ-Battles prüfen
const ALERT_SETTLE_MS = 45 * 60 * 1000; // erst melden, wenn der Killfeed final ist
const ALERT_TTL = 30 * 86400; // Merker 30 Tage (Battles sind unveränderlich)
const BATTLE_SETTLE_MS = 4 * 60 * 60 * 1000; // Battle-Daten erst 4 h nach Ende endgültig cachen
const ALBION_UA = 'The-Fallen-Roster/1.0 (+https://the-fallen-zvz.github.io/)';

/**
 * ZvZ-Erkennung.
 * Primär: BattleId muss in der ZvZ-Battle-Liste der Gilde stehen (Masse 15–29).
 * Fallback (Liste nicht verfügbar): große eigene Gruppe oder viele Gegner.
 */
function isZvzEvent(d, zvzSet) {
  if (zvzSet) return !!(d.BattleId && zvzSet.has(d.BattleId));
  return (d.groupMemberCount || 0) >= ZVZ_MIN_GROUP
      || (d.numberOfParticipants || 0) >= ZVZ_MIN_GROUP;
}

/** Battle-IDs der ZvZ-Fights unserer Gilde (Masse 15–60), 15 Min. gecacht. */
async function guildZvzBattles(env, guildId, force) {
  const key = 'rb:zvz:' + guildId;
  const cached = await kvGet(env, key);
  if (!force && cached && cached.at && Date.now() - cached.at < ZVZ_LIST_TTL_MS) return cached;

  const now = Date.now();
  const from = now - 90 * 86400000;
  const url = AZ_BASE + '/api/guild-profile/battles'
    + '?server=europe'
    + '&guildId=' + encodeURIComponent(guildId)
    + '&fromMs=' + from + '&toMs=' + now
    + '&minMass=' + ZVZ_MASS_MIN + '&maxMass=' + ZVZ_MASS_MAX
    + '&massMode=guild&fetchAll=1';

  const res = await fetch(url, {
    headers: { 'Accept': 'application/json', 'User-Agent': ALBION_UA }
  });
  if (!res.ok) throw new Error('zvz battles HTTP ' + res.status);

  const data = await res.json();
  const rows = Array.isArray(data.rows) ? data.rows : [];
  const ids = rows.map(r => r.id).filter(Boolean);
  const slim = rows.map(r => ({
    id: r.id,
    t: new Date(r.startTime).getTime(),
    end: new Date(r.endTime).getTime(),
    mass: r.mass,
    kills: r.kills,
    deaths: r.deaths,
    participants: r.totalParticipants,
    guilds: (r.guildMasses || []).map(g => ({
      id: g.guildId,
      name: g.name,
      mass: g.mass,
      kills: g.kills,
      deaths: g.deaths,
      alliance: g.allianceName || null
    })),
    url: r.killboardUrl || ('https://www.albionzvz.com/battles/' + r.id)
  }));

  const out = { at: Date.now(), ids, rows: slim, count: ids.length };
  await kvPut(env, key, out);
  return out;
}

/** Einzelnes Battle mit Spielerstatistik und Killfeed, 30 Tage gecacht (Battles sind unveränderlich). */
async function battleData(env, battleId) {
  const key = 'rb:battle2:' + battleId;
  const cached = await kvGet(env, key);
  if (cached) {
    /* Nur vollständige, abgesetzte Battles aus dem Cache bedienen. Unvollständige
       Daten (Killfeed noch nicht final) würden sonst 30 Tage falsch stehen. */
    const ended = cached.end ? new Date(cached.end).getTime() : 0;
    if (cached.complete !== false && ended && Date.now() - ended > BATTLE_SETTLE_MS) return cached;
  }

  const url = AZ_BASE + '/api/dev/battle-board/battle/events?server=europe&battleId=' + battleId;
  const res = await fetch(url, {
    headers: { 'Accept': 'application/json', 'User-Agent': ALBION_UA }
  });
  if (!res.ok) throw new Error('battle HTTP ' + res.status);

  const d = await res.json();
  const players = (d.playerStats || []).map(p => ({
    id: p.playerId,
    name: p.name,
    guildId: p.guildId,
    kills: p.kills || 0,
    deaths: p.deaths || 0
  }));
  const kills = (d.killFeed || []).map(k => ({
    t: k.timeStamp,
    killer: k.killer && k.killer.name ? k.killer.name : '',
    killerId: k.killer && k.killer.id ? k.killer.id : '',
    killerGuildId: k.killer && k.killer.guildId ? k.killer.guildId : '',
    killerGuild: k.killer && k.killer.guildName ? k.killer.guildName : '',
    victim: k.victim && k.victim.name ? k.victim.name : '',
    victimId: k.victim && k.victim.id ? k.victim.id : '',
    victimGuildId: k.victim && k.victim.guildId ? k.victim.guildId : '',
    weapon: k.killer && k.killer.mainHand && k.killer.mainHand.itemId ? k.killer.mainHand.itemId : '',
    ip: Math.round((k.killer && k.killer.averageItemPower) || 0)
  }));

  /* 1:1-Prüfung: Summe der Spieler-Tode muss dem Killfeed entsprechen.
     Weicht es ab, ist der Killfeed noch nicht final -> nur kurz cachen. */
  const statDeaths = players.reduce((s, p) => s + (p.deaths || 0), 0);
  const complete = kills.length === statDeaths;
  const end = d.endTime || null;
  const ended = end ? new Date(end).getTime() : 0;
  const age = ended ? Date.now() - ended : 0;
  const ttl = complete && age > BATTLE_SETTLE_MS ? 2592000 : (age > 7 * 86400000 ? 86400 : 600);

  const out = { at: Date.now(), start: d.startTime, end, players, kills, complete, statDeaths, feedDeaths: kills.length };
  await kvPut(env, key, out, ttl);
  return out;
}

/** Alle ZvZ-Battles der letzten Tage mit Spieler- und Killdaten. */
async function zvzAggregate(env, guildId, days, limit, force) {
  const b = await guildZvzBattles(env, guildId, force);
  const cutoff = Date.now() - days * 86400000;
  let rows = (b.rows || []).filter(r => r.t >= cutoff).sort((a, b) => b.t - a.t);
  if (limit && rows.length > limit) rows = rows.slice(0, limit);

  const battles = [];
  for (const r of rows) {
    try {
      const bd = await battleData(env, r.id);
      battles.push({
        id: r.id,
        t: new Date(bd.start).getTime(),
        end: bd.end,
        mass: r.mass,
        guilds: r.guilds || [],
        url: r.url || ('https://www.albionzvz.com/battles/' + r.id),
        players: bd.players,
        kills: bd.kills,
        complete: bd.complete !== false
      });
    } catch (e) { /* Battle überspringen */ }
    await sleep(250);
  }
  return battles;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Todes-Erinnerung (letzte 3 Battles) ---------------------------- */

function alertKey(guild, a) {
  return 'rb:alert:' + guild + ':' + a.battleId + ':' + String(a.name || '').toLowerCase();
}

/** Spieler mit mindestens 2 Toden in den letzten 3 ZvZ-Battles (pro Battle, nicht kumuliert). */
async function collectDeathAlerts(env, guild) {
  const battles = await zvzAggregate(env, guild, 90, ALERT_BATTLES);
  const alerts = [];
  const totals = new Map();
  const now = Date.now();

  battles.forEach(bt => {
    /* Noch nicht final: weder melden noch mitzählen. */
    const ended = bt.end ? new Date(bt.end).getTime() : bt.t;
    if (now - ended < ALERT_SETTLE_MS) return;
    if (bt.complete === false) return;

    const others = (bt.guilds || []).filter(g => g.id !== guild)
      .sort((a, b) => (b.mass || 0) - (a.mass || 0));
    const opp = others.slice(0, 3).map(g => g.name).join(', ');

    (bt.players || []).forEach(p => {
      if (p.guildId !== guild) return;

      const row = totals.get(p.name) || { name: p.name, deaths: 0, kills: 0, matches: 0 };
      row.deaths += p.deaths || 0;
      row.kills += p.kills || 0;
      totals.set(p.name, row);

      if ((p.deaths || 0) < ALERT_MIN_DEATHS) return;
      row.matches++;
      alerts.push({
        name: p.name,
        deaths: p.deaths,
        kills: p.kills || 0,
        battleId: bt.id,
        t: bt.t,
        mass: bt.mass,
        opp
      });
    });
  });

  return { alerts, totals, battles: battles.length };
}

/** Eine gemeinsame Nachricht, gruppiert nach Battle – exakte Werte des jeweiligen Fights. */
async function sendDeathAlerts(env, fresh) {
  if (!fresh.length) return 0;

  const byBattle = new Map();
  for (const a of fresh) {
    const key = String(a.battleId);
    if (!byBattle.has(key)) byBattle.set(key, { id: a.battleId, t: a.t, mass: a.mass, opp: a.opp, rows: [] });
    byBattle.get(key).rows.push(a);
  }

  const groups = [...byBattle.values()].sort((x, y) => y.t - x.t);

  const embeds = groups.map(b => {
    const when = new Date(b.t).toLocaleString('de-DE', {
      timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    });
    const sorted = b.rows.slice().sort((x, y) => y.deaths - x.deaths || y.kills - x.kills);
    const fields = sorted.slice(0, 24).map(a => ({
      name: String(a.name || '?').slice(0, 250),
      value: '**' + a.deaths + '** Tode · ' + a.kills + ' Kills',
      inline: true
    }));
    if (sorted.length > 24) {
      fields.push({ name: '…', value: '+' + (sorted.length - 24) + ' weitere', inline: true });
    }
    const embed = {
      title: '☠️ ' + when + ' Uhr' + (b.mass ? ' · ' + b.mass + ' Mann' : ''),
      color: 0xff6b6b,
      fields,
      footer: { text: 'The-Fallen · ' + sorted.length + ' Spieler mit 2+ Toden' }
    };
    if (b.opp) embed.description = 'Gegner: **' + b.opp + '**';
    if (b.id) embed.url = 'https://www.albionzvz.com/battles/' + b.id;
    return embed;
  });

  const content = '**☠️ Todes-Warnung** · ' + groups.length + (groups.length === 1 ? ' Fight' : ' Fights');

  /* Cron und manuelle Abfrage koennen gleichzeitig laufen – nur einer sendet */
  const out = await sendOnce(env, content, embeds);
  return out.sent;
}

/**
 * Prüft die letzten Battles und meldet neue Mehrfach-Tode.
 * Merker pro Battle+Spieler verhindert Wiederholungen.
 */
async function checkDeathAlerts(env, guild, opts = {}) {
  const { alerts, totals, battles } = await collectDeathAlerts(env, guild);

  const fresh = [];
  for (const a of alerts) {
    if (await kvGet(env, alertKey(guild, a))) continue;
    fresh.push(a);
  }

  let sent = 0;
  if (fresh.length && opts.notify !== false) {
    sent = await sendDeathAlerts(env, fresh);
    if (sent > 0) {
      for (const a of fresh) await kvPut(env, alertKey(guild, a), 1, ALERT_TTL);
    }
  }

  return { alerts, battles, total: alerts.length, fresh: fresh.length, sent };
}

/** Löscht die Merker (optional nur für einen Namen), damit ein echter Test erneut meldet. */
async function resetAlertMarks(env, guild, name) {
  const prefix = 'rb:alert:' + guild + ':';
  const list = await env.FEEDBACK_TF.list({ prefix });
  const needle = name ? ':' + name.toLowerCase() : '';
  let removed = 0;
  for (const k of list.keys) {
    if (needle && !k.name.endsWith(needle)) continue;
    await env.FEEDBACK_TF.delete(k.name);
    removed++;
  }
  return removed;
}

/** Manueller/Client-Aufruf: /alerts?guild=…&key=…[&notify=0][&force=1] */
async function handleAlerts(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const name = (url.searchParams.get('name') || '').trim();

  const guild = (url.searchParams.get('guild') || '').trim();
  if (!/^[A-Za-z0-9_-]{10,30}$/.test(guild)) {
    return rosterJson({ error: 'bad_guild' }, 400);
  }

  if (url.searchParams.get('force') === '1') await kvDelete(env, 'rb:zvz:' + guild);

  let reset = 0;
  if (url.searchParams.get('reset') === '1') {
    try { reset = await resetAlertMarks(env, guild, name); }
    catch (e) { reset = 0; }
  }

  /* Einmal-Bericht: aktuellen Stand der letzten 3 Battles posten, ohne Merker zu ändern. */
  if (url.searchParams.get('report') === '1') {
    let rep;
    try { rep = await collectDeathAlerts(env, guild); }
    catch (e) { return rosterJson({ error: 'alerts_unreachable', detail: String(e && e.message || e) }, 502); }
    const sent = url.searchParams.get('notify') === '0' ? 0 : await sendDeathAlerts(env, rep.alerts);
    return rosterJson({
      guild,
      report: true,
      battles: rep.battles,
      minDeaths: ALERT_MIN_DEATHS,
      total: rep.alerts.length,
      sent,
      details: rep.alerts.slice(0, 60).map(a => ({
        name: a.name,
        deaths: a.deaths,
        kills: a.kills,
        battleId: a.battleId,
        time: new Date(a.t).toISOString(),
        mass: a.mass
      })),
      checkedAt: new Date().toISOString()
    });
  }

  let res;
  try { res = await checkDeathAlerts(env, guild, { notify: url.searchParams.get('notify') !== '0' }); }
  catch (e) { return rosterJson({ error: 'alerts_unreachable', detail: String(e && e.message || e) }, 502); }

  return rosterJson({
    guild,
    battles: res.battles,
    minDeaths: ALERT_MIN_DEATHS,
    total: res.total,
    fresh: res.fresh,
    sent: res.sent,
    reset,
    details: res.alerts.slice(0, 60).map(a => ({
      name: a.name,
      deaths: a.deaths,
      kills: a.kills,
      battleId: a.battleId,
      time: new Date(a.t).toISOString(),
      mass: a.mass
    })),
    checkedAt: new Date().toISOString()
  });
}

/* ---------- Diagnose ------------------------------------------------------ */

/** GET /health?key=… – Version, Bindings, Sperren und letzter Cron-Lauf (nur lesend). */
async function handleHealth(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const out = {
    version: WORKER_VERSION,
    channel: env.DISCORD_CHANNEL_ID || null,
    channels: channelIds(env),
    token: !!env.DISCORD_TOKEN,
    alertGuild: env.ALERT_GUILD || 'p9uAFij9ReO0BhIhHlVa8g',
    locks: [],
    now: new Date().toISOString()
  };

  try {
    const list = await env.FEEDBACK_TF.list({ prefix: 'rb:notifylast:' });
    for (const k of list.keys) {
      const v = await kvGet(env, k.name);
      out.locks.push({
        key: k.name,
        at: v && v.at ? new Date(v.at).toISOString() : null,
        ageSec: v && v.at ? Math.round((Date.now() - v.at) / 1000) : null,
        hash: v && v.hash ? v.hash : null
      });
    }
  } catch (e) {
    out.locksError = String(e && e.message || e);
  }

  try {
    const logList = await env.FEEDBACK_TF.list({ prefix: 'rb:notifylog:' });
    out.logs = [];
    for (const k of logList.keys) {
      const v = await kvGet(env, k.name);
      if (Array.isArray(v)) out.logs.push({ key: k.name, entries: v.slice(0, 5) });
    }
  } catch (e) {
    out.logsError = String(e && e.message || e);
  }

  out.lastDiscord = LAST_DISCORD;

  try {
    const fList = await env.FEEDBACK_TF.list({ prefix: 'rb:final:' });
    out.finals = [];
    for (const k of fList.keys) {
      const v = await kvGet(env, k.name);
      if (!v) continue;
      out.finals.push({
        key: k.name,
        title: v.title || null,
        assigned: v.assigned || 0,
        message: v.id || null,
        at: v.at ? new Date(v.at).toISOString() : null
      });
    }
  } catch (e) { out.finalsError = String(e && e.message || e); }

  try {
    const evList = await env.FEEDBACK_TF.list({ prefix: 'rb:event:' });
    out.events = [];
    for (const k of evList.keys) {
      const v = await kvGet(env, k.name);
      if (!v || !v.token) continue;
      out.events.push({ token: String(v.token).slice(0, 8) + '…', title: v.title || null, at: v.at ? new Date(v.at).toISOString() : null });
    }
  } catch (e) { out.eventsError = String(e && e.message || e); }

  try {
    const raw = await env.FEEDBACK_TF.get('rb:cron');
    out.cronRaw = raw || null;
    const c = raw ? JSON.parse(raw) : null;
    out.cron = c && c.at
      ? { at: new Date(c.at).toISOString(), when: c.when || null, ageSec: Math.round((Date.now() - c.at) / 1000) }
      : null;
  } catch (e) { out.cron = null; out.cronRaw = 'error: ' + String(e && e.message || e); }

  try {
    const pst = await prioLoad(env);
    out.prio = {
      players: Object.keys(pst.players || {}).length,
      signupRound: pst.signup.round || 0,
      reactors: (pst.signup.reactors || []).length,
      signupMessage: pst.signup.messageId || null,
      syncedAt: pst.signup.syncedAt || null
    };
  } catch (e) { out.prio = { error: String(e && e.message || e) }; }

  try {
    const ast = await autoroleGetState(env);
    out.autorole = {
      enabled: ast.enabled !== false,
      roleId: ast.roleId || null,
      cursor: ast.cursor || null,
      lastRun: ast.lastRun || null,
      assignedTotal: Array.isArray(ast.lastAssigned) ? ast.lastAssigned.length : 0,
      lastError: ast.lastError || null
    };
  } catch (e) { out.autorole = { error: String(e && e.message || e) }; }

  return rosterJson(out);
}

/* ---------- Discord-Rechte prüfen ---------------------------------------- */

const DISCORD_PERM = {
  ADMINISTRATOR: 1n << 3n,
  VIEW_CHANNEL: 1n << 10n,
  SEND_MESSAGES: 1n << 11n,
  MANAGE_MESSAGES: 1n << 13n,
  EMBED_LINKS: 1n << 14n,
  READ_MESSAGE_HISTORY: 1n << 16n
};

async function discordApiGet(env, path) {
  const res = await fetch(DISCORD_API + path, { headers: discordAuth(env) });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error('discord HTTP ' + res.status + (data && data.message ? ' ' + data.message : ''));
  return data;
}

/** Effektive Rechte des Bots in einem Kanal (Server-Rollen + Kanal-Overwrites). */
async function checkChannelPerms(env, channelId, me) {
  const channel = await discordApiGet(env, '/channels/' + channelId);
  const guildId = channel.guild_id;
  if (!guildId) {
    return { ok: false, channel: { id: channelId, name: channel.name || null }, error: 'not_guild_channel' };
  }

  const [member, roles] = await Promise.all([
    discordApiGet(env, '/guilds/' + guildId + '/members/' + me.id),
    discordApiGet(env, '/guilds/' + guildId + '/roles')
  ]);

  const everyone = roles.find(r => r.id === guildId);
  let base = everyone ? BigInt(everyone.permissions) : 0n;
  const memberRoles = new Set(member.roles || []);
  for (const r of roles) {
    if (r.id !== guildId && memberRoles.has(r.id)) base |= BigInt(r.permissions);
  }
  if (base & DISCORD_PERM.ADMINISTRATOR) base = ~0n;

  const over = channel.permission_overwrites || [];
  const apply = (bits, ow) => (bits & ~BigInt(ow.deny || 0)) | BigInt(ow.allow || 0);
  const everyoneOw = over.find(o => o.id === guildId && o.type === 0);
  if (everyoneOw) base = apply(base, everyoneOw);
  for (const ow of over) {
    if (ow.type === 0 && memberRoles.has(ow.id)) base = apply(base, ow);
  }
  const memberOw = over.find(o => o.id === me.id && o.type === 1);
  if (memberOw) base = apply(base, memberOw);

  const permissions = {
    viewChannel: !!(base & DISCORD_PERM.VIEW_CHANNEL),
    sendMessages: !!(base & DISCORD_PERM.SEND_MESSAGES),
    embedLinks: !!(base & DISCORD_PERM.EMBED_LINKS),
    readMessageHistory: !!(base & DISCORD_PERM.READ_MESSAGE_HISTORY),
    manageMessages: !!(base & DISCORD_PERM.MANAGE_MESSAGES)
  };
  const missing = Object.entries(permissions).filter(([, v]) => !v).map(([k]) => k);

  return {
    ok: missing.length === 0,
    channel: { id: channelId, name: channel.name || null },
    guild: { id: guildId },
    permissions,
    missing
  };
}

/** GET /discord/check?key=…[&channel=<id>] – Rechte in allen Zielkanälen. */
async function handleDiscordCheck(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }
  if (!env.DISCORD_TOKEN) return rosterJson({ error: 'no_token', hint: 'DISCORD_TOKEN fehlt' }, 400);

  let ids = channelIds(env);
  const only = (url.searchParams.get('channel') || '').trim();
  if (/^\d{5,25}$/.test(only)) ids = [only];
  if (!ids.length) return rosterJson({ error: 'no_channel', hint: 'DISCORD_CHANNEL_ID fehlt' }, 400);

  try {
    const me = await discordApiGet(env, '/users/@me');
    const channels = [];
    for (const id of ids) {
      try { channels.push(await checkChannelPerms(env, id, me)); }
      catch (e) { channels.push({ ok: false, channel: { id, name: null }, error: String(e && e.message || e) }); }
    }

    const ok = channels.every(c => c.ok);
    const out = { ok, bot: { id: me.id, name: me.username || null }, channels };
    if (channels.length === 1) {
      out.channel = channels[0].channel;
      out.permissions = channels[0].permissions;
      out.missing = channels[0].missing;
    }
    out.hint = ok
      ? 'Alle noetigen Rechte vorhanden.'
      : 'Fehlende Rechte stehen pro Kanal unter channels[].missing (embedLinks = Links einbetten).';
    return rosterJson(out);
  } catch (e) {
    return rosterJson({ error: 'discord_check_failed', detail: String(e && e.message || e) }, 502);
  }
}

async function kvGet(env, key) {
  try {
    const v = await env.FEEDBACK_TF.get(key);
    return v ? JSON.parse(v) : null;
  } catch (e) { return null; }
}
async function kvPut(env, key, value, ttl = 43200) {
  try {
    await env.FEEDBACK_TF.put(key, JSON.stringify(value), { expirationTtl: ttl });
  } catch (e) { /* Cache ist optional */ }
}
async function kvDelete(env, key) {
  try { await env.FEEDBACK_TF.delete(key); } catch (e) { /* egal */ }
}

async function albionJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'The-Fallen-Roster/1.0 (+https://the-fallen-zvz.github.io/)'
      }
    });
    if (res.status === 429) { await sleep(4000); continue; }
    if (!res.ok) throw new Error('albion HTTP ' + res.status);
    return res.json();
  }
  throw new Error('albion rate limited');
}

async function guildMembers(env, guildId) {
  const key = 'rb:members:' + guildId;
  const cached = await kvGet(env, key);
  if (cached && Array.isArray(cached)) return cached;

  const list = await albionJson(ALBION_BASE + '/guilds/' + guildId + '/members');
  const slim = (list || [])
    .filter(m => m && m.Id && m.Name)
    .map(m => ({ id: m.Id, name: m.Name }));

  await kvPut(env, key, slim);
  return slim;
}

/** Todes-Ereignisse eines Spielers (Zeit + ZvZ-Flag), 12 h gecacht. */
async function playerDeaths(env, id, zvzSet) {
  const key = 'rb:deaths3:' + id;
  const cached = await kvGet(env, key);
  if (cached && cached.at && Date.now() - cached.at < DEATH_TTL_MS) return cached;

  const events = [];

  for (let offset = 0; offset < 40; offset += 10) {
    const page = await albionJson(ALBION_BASE + '/players/' + id + '/deaths?limit=10&offset=' + offset);
    if (!Array.isArray(page) || !page.length) break;
    page.forEach(d => {
      const t = new Date(d.TimeStamp).getTime();
      if (t) events.push({ t, z: isZvzEvent(d, zvzSet) ? 1 : 0 });
    });
    if (page.length < 10) break;
    await sleep(600);
  }

  const data = { at: Date.now(), events: events.sort((a, b) => b.t - a.t) };
  await kvPut(env, key, data);
  return data;
}

async function handleDeaths(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const guild = (url.searchParams.get('guild') || '').trim();
  if (!/^[A-Za-z0-9_-]{10,30}$/.test(guild)) {
    return rosterJson({ error: 'bad_guild' }, 400);
  }

  const days = Math.min(90, Math.max(1, parseInt(url.searchParams.get('days') || '30', 10)));
  const names = (url.searchParams.get('names') || '')
    .split(',').map(s => s.trim()).filter(Boolean).slice(0, 60);

  const windowKey = days <= 7 ? '7d' : days <= 30 ? '30d' : days <= 90 ? '90d' : 'all';

  let gp;
  try { gp = await guildPlayers(env, guild, windowKey); }
  catch (e) { return rosterJson({ error: 'guild_players_unreachable', detail: String(e && e.message || e) }, 502); }

  const byName = new Map(gp.players.map(p => [p.name.toLowerCase(), p]));
  const players = {};
  const missing = [];
  const wanted = names.length ? names : gp.players.map(p => p.name);

  for (const n of wanted) {
    const p = byName.get(n.toLowerCase());
    if (p) {
      players[n] = {
        deaths: p.deaths,
        zvz: p.deaths,
        deaths7: windowKey === '7d' ? p.deaths : 0,
        zvz7: windowKey === '7d' ? p.deaths : 0,
        kills: p.kills,
        battles: p.battles,
        lastDays: p.lastSeen ? Math.floor((Date.now() - p.lastSeen) / 86400000) : null,
        partial: false
      };
    } else {
      players[n] = { deaths: 0, zvz: 0, deaths7: 0, zvz7: 0, kills: 0, battles: 0, lastDays: null, partial: false };
      if (names.length) missing.push(n);
    }
  }

  return rosterJson({
    guild,
    days,
    window: windowKey,
    players,
    missing,
    zvzMass: [ZVZ_MASS_MIN, ZVZ_MASS_MAX],
    source: 'guild-players'
  });
}

/* ---------- Gildenliste und Todesdetails ---------------------------------- */

async function handleGuild(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const guild = (url.searchParams.get('guild') || '').trim();
  if (!/^[A-Za-z0-9_-]{10,30}$/.test(guild)) {
    return rosterJson({ error: 'bad_guild' }, 400);
  }

  let members;
  try { members = await guildMembers(env, guild); }
  catch (e) { return rosterJson({ error: 'guild_unreachable', detail: String(e && e.message || e) }, 502); }

  const sorted = members.slice().sort((a, b) => a.name.localeCompare(b.name));
  return rosterJson({ guild, count: sorted.length, members: sorted });
}

/** Rohdaten eines Spielers (deaths oder kills) mit ZvZ-Flag, max. 40 Einträge. */
async function fetchPlayerEvents(env, id, kind, zvzSet) {
  const events = [];
  const seen = new Set();

  for (let offset = 0; offset < 40; offset += 10) {
    const page = await albionJson(ALBION_BASE + '/players/' + id + '/' + kind + '?limit=10&offset=' + offset);
    if (!Array.isArray(page) || !page.length) break;

    page.forEach(d => {
      const t = d.TimeStamp;
      if (!t) return;
      if (d.EventId) {
        if (seen.has(d.EventId)) return;
        seen.add(d.EventId);
      }
      const base = {
        t,
        zvz: isZvzEvent(d, zvzSet) ? 1 : 0,
        area: d.KillArea || '',
        group: d.groupMemberCount || 0,
        parts: d.numberOfParticipants || 0,
        fame: d.TotalVictimKillFame || 0,
        battleId: d.BattleId || null
      };

      if (kind === 'deaths') {
        events.push(Object.assign(base, {
          killer: d.Killer && d.Killer.Name ? d.Killer.Name : '',
          killerGuild: d.Killer && d.Killer.GuildName ? d.Killer.GuildName : '',
          killerAlliance: d.Killer && d.Killer.AllianceName ? d.Killer.AllianceName : '',
          weapon: d.Victim && d.Victim.Equipment && d.Victim.Equipment.MainHand
            ? d.Victim.Equipment.MainHand.Type : '',
          ip: Math.round((d.Victim && d.Victim.AverageItemPower) || 0)
        }));
      } else {
        events.push(Object.assign(base, {
          victim: d.Victim && d.Victim.Name ? d.Victim.Name : '',
          victimGuild: d.Victim && d.Victim.GuildName ? d.Victim.GuildName : '',
          weapon: d.Killer && d.Killer.Equipment && d.Killer.Equipment.MainHand
            ? d.Killer.Equipment.MainHand.Type : '',
          ip: Math.round((d.Killer && d.Killer.AverageItemPower) || 0)
        }));
      }
    });

    if (page.length < 10) break;
    await sleep(600);
  }

  return events;
}

/** Tode und Kills eines Spielers, 12 h gecacht. */
async function playerDeathDetail(env, id, zvzSet) {
  const key = 'rb:detail3:' + id;
  const cached = await kvGet(env, key);
  if (cached && cached.at && Date.now() - cached.at < DEATH_TTL_MS) return cached;

  const deaths = await fetchPlayerEvents(env, id, 'deaths', zvzSet);
  const kills = await fetchPlayerEvents(env, id, 'kills', zvzSet);

  const data = { at: Date.now(), deaths, kills };
  await kvPut(env, key, data);
  return data;
}

async function handleDeathDetail(request, env, url) {
  if (request.method !== 'GET') return rosterJson({ error: 'method_not_allowed' }, 405);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rosterJson({ error: 'unauthorized' }, 401);
  }

  const guild = (url.searchParams.get('guild') || '').trim();
  if (!/^[A-Za-z0-9_-]{10,30}$/.test(guild)) {
    return rosterJson({ error: 'bad_guild' }, 400);
  }

  const name = (url.searchParams.get('name') || '').trim();
  if (!name) return rosterJson({ error: 'bad_name' }, 400);

  const windowKey = (url.searchParams.get('window') || '30d').toLowerCase();

  let members;
  try { members = await guildMembers(env, guild); }
  catch (e) { return rosterJson({ error: 'guild_unreachable', detail: String(e && e.message || e) }, 502); }

  let zvzSet = null;
  try {
    const zvz = await guildZvzBattles(env, guild);
    zvzSet = new Set(zvz.ids);
  } catch (e) { zvzSet = null; }

  const member = members.find(m => m.name.toLowerCase() === name.toLowerCase());
  if (!member) {
    return rosterJson({ error: 'unknown_player', hint: 'Name nicht in der Gildenliste' }, 404);
  }

  let detail;
  try { detail = await playerDeathDetail(env, member.id, zvzSet); }
  catch (e) { return rosterJson({ error: 'deaths_unreachable', detail: String(e && e.message || e) }, 502); }

  /* ZvZ-Zahlen exakt aus der Players-Tabelle, Todliste aus den Battle-Killfeeds */
  let gpRow = null;
  try {
    const gp = await guildPlayers(env, guild, windowKey);
    gpRow = gp.players.find(p => p.name.toLowerCase() === name.toLowerCase()) || null;
  } catch (e) { gpRow = null; }

  let battles = [];
  try { battles = await zvzAggregate(env, guild, 90); } catch (e) { battles = []; }

  const nameLc = member.name.toLowerCase();
  const cutoff = windowKey === '7d' ? Date.now() - 7 * 86400000
    : windowKey === '30d' ? Date.now() - 30 * 86400000
    : windowKey === '90d' ? Date.now() - 90 * 86400000
    : 0;
  const zvzDeaths = [];
  const zvzKills = [];
  let zvzBattles = 0;
  let lastSeen = 0;

  battles.forEach(bt => {
    const stat = (bt.players || []).find(p => p.name.toLowerCase() === nameLc && p.guildId === guild);
    if (!stat) return;
    zvzBattles++;
    lastSeen = Math.max(lastSeen, bt.t);
    (bt.kills || []).forEach(k => {
      if (k.victim && k.victim.toLowerCase() === nameLc && k.victimGuildId === guild) {
        zvzDeaths.push({ t: k.t, area: 'BATTLE', killer: k.killer, killerGuild: k.killerGuild, weapon: k.weapon, ip: k.ip, zvz: 1, battleId: bt.id });
      }
      if (k.killer && k.killer.toLowerCase() === nameLc && k.killerGuildId === guild) {
        zvzKills.push({ t: k.t, area: 'BATTLE', victim: k.victim, victimGuild: k.victimGuild, weapon: k.weapon, ip: k.ip, zvz: 1, battleId: bt.id });
      }
    });
  });

  const zDeaths = cutoff ? zvzDeaths.filter(e => new Date(e.t).getTime() >= cutoff) : zvzDeaths;
  const zKills = cutoff ? zvzKills.filter(e => new Date(e.t).getTime() >= cutoff) : zvzKills;
  zDeaths.sort((a, b) => new Date(b.t) - new Date(a.t));
  zKills.sort((a, b) => new Date(b.t) - new Date(a.t));

  return rosterJson({
    guild,
    name: member.name,
    id: member.id,
    zvzMin: ZVZ_MIN_GROUP,
    zvzMass: [ZVZ_MASS_MIN, ZVZ_MASS_MAX],
    zvzCount: zvzSet ? zvzSet.size : null,
    zvzSource: 'battles',
    zvz: gpRow ? {
      window: windowKey,
      battles: gpRow.battles,
      kills: gpRow.kills,
      deaths: gpRow.deaths,
      kd: gpRow.deaths ? Math.round((gpRow.kills / gpRow.deaths) * 100) / 100 : null,
      lastDays: gpRow.lastSeen ? Math.floor((Date.now() - gpRow.lastSeen) / 86400000) : null
    } : { window: windowKey, battles: 0, kills: 0, deaths: 0, kd: null, lastDays: null },
    zvzDeaths: zDeaths.slice(0, 60),
    zvzKills: zKills.slice(0, 60),
    deaths: detail.deaths,
    kills: detail.kills,
    capped: {
      deaths: detail.deaths.length >= 40,
      kills: detail.kills.length >= 40
    },
    fetchedAt: new Date(detail.at).toISOString()
  });
}


/* ============================================================
   REGEAR-LAGER
   ============================================================ */
const RG_TABS = ['rekruten', 'abgabe'];
const RG_MAX_ITEMS = 500;
const RG_MAX_ROWS = 2000;
const RG_MAX_LOG = 200;
const RG_MAX_SEEN = 5000;
const RG_LEAD_NAMES = ['Relgok', 'Amayana', 'Takumoto'];

const RG_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Lead-Name, X-Lead-Code',
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json'
};

function rgJson(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: RG_HEADERS });
}

function rgInt(v, min, max, def) {
  const n = Number(v);
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, Math.round(n)));
}
function rgStr(v, max) {
  return String(v == null ? '' : v).slice(0, max);
}
function rgTab(v) {
  return RG_TABS.includes(v) ? v : null;
}
function rgItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const key = rgStr(raw.key, 160).trim();
  if (!key) return null;
  const groups = Array.isArray(raw.groups)
    ? raw.groups.map(g => rgStr(g, 30).trim()).filter(Boolean).slice(0, 6)
    : [];
  return {
    key,
    name: rgStr(raw.name, 120) || key,
    tier: rgInt(raw.tier, 0, 8, 0),
    ench: rgInt(raw.ench, 0, 4, 0),
    target: raw.target == null || raw.target === '' ? null : rgInt(raw.target, 0, 100000, 0),
    groups
  };
}

async function rgSha256(value) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(value)));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function rgEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function rgLeadSecret(env, name) {
  const n = String(name || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return n ? (env['LEAD_' + n] || null) : null;
}
function rgLeadConfigured(env) {
  return RG_LEAD_NAMES.some(n => !!rgLeadSecret(env, n));
}
async function rgLeadFrom(request, env) {
  const name = request.headers.get('X-Lead-Name') || '';
  const code = request.headers.get('X-Lead-Code') || '';
  const secret = rgLeadSecret(env, name);
  if (!secret || !code) return null;
  const hash = await rgSha256(code);
  return rgEqual(hash.toLowerCase(), String(secret).toLowerCase()) ? name : null;
}

function rgDefaultState() {
  return {
    version: 0,
    tabs: {
      rekruten: { label: 'ZvZ Rekruten', items: [] },
      abgabe: { label: 'ZvZ Abgabe (Mitglieder)', items: [] }
    },
    stock: { rekruten: {}, abgabe: {} },
    baseline: { rekruten: null, abgabe: null },
    filters: [],
    log: [],
    seen: []
  };
}

async function rgLoad(env) {
  const raw = await env.FEEDBACK_TF.get('regear:state:v1');
  let st = null;
  try { st = raw ? JSON.parse(raw) : null; } catch (e) { st = null; }
  const d = rgDefaultState();
  if (!st || typeof st !== 'object') st = d;

  st.version = Number(st.version) || 0;
  st.tabs = st.tabs && typeof st.tabs === 'object' ? st.tabs : d.tabs;
  RG_TABS.forEach(t => {
    if (!st.tabs[t] || typeof st.tabs[t] !== 'object') st.tabs[t] = d.tabs[t];
    if (!Array.isArray(st.tabs[t].items)) st.tabs[t].items = [];
    if (!st.stock) st.stock = {};
    if (!st.stock[t] || typeof st.stock[t] !== 'object') st.stock[t] = {};
  });
  st.baseline = st.baseline && typeof st.baseline === 'object' ? st.baseline : d.baseline;
  st.filters = Array.isArray(st.filters) ? st.filters : [];
  st.log = Array.isArray(st.log) ? st.log : [];
  st.seen = Array.isArray(st.seen) ? st.seen : [];
  return st;
}

async function rgSave(env, st) {
  st.version = (Number(st.version) || 0) + 1;
  if (st.log.length > RG_MAX_LOG) st.log = st.log.slice(-RG_MAX_LOG);
  if (st.seen.length > RG_MAX_SEEN) st.seen = st.seen.slice(-RG_MAX_SEEN);
  const withPlayers = st.log.filter(e => Array.isArray(e.players) && e.players.length).slice(-50);
  const keepPlayers = new Set(withPlayers.map(e => e.id));
  st.log.forEach(e => { if (e.players && !keepPlayers.has(e.id)) delete e.players; });
  await env.FEEDBACK_TF.put('regear:state:v1', JSON.stringify(st));
  return st;
}

function rgPublicState(st) {
  const copy = Object.assign({}, st);
  delete copy.seen;
  copy.log = (st.log || []).map(e => {
    const x = Object.assign({}, e);
    delete x.hashes;
    return x;
  });
  return copy;
}

function rgPushLog(st, entry) {
  const e = Object.assign({
    id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
    ts: new Date().toISOString()
  }, entry);
  st.log.push(e);
  return e;
}

function rgHash(value) {
  let h = 0x811c9dc5;
  const s = String(value);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function rgApplyDelta(st, tab, key, delta) {
  const old = Number(st.stock[tab][key]) || 0;
  let next = old + delta;
  let short = false;
  if (next < 0) { next = 0; short = true; }
  st.stock[tab][key] = next;
  return { old, new: next, short };
}

function rgApplySetup(st, body, by) {
  const tab = rgTab(body.tab);
  if (!tab) throw new Error('Unbekannter Tab.');
  if (!Array.isArray(body.items)) throw new Error('items fehlt.');
  const items = [];
  const seen = new Set();
  body.items.slice(0, RG_MAX_ITEMS).forEach(raw => {
    const it = rgItem(raw);
    if (!it || seen.has(it.key)) return;
    seen.add(it.key);
    items.push(it);
  });
  st.tabs[tab].items = items;
  items.forEach(i => { if (st.stock[tab][i.key] == null) st.stock[tab][i.key] = 0; });
  const keep = new Set(items.map(i => i.key));
  Object.keys(st.stock[tab] || {}).forEach(k => { if (!keep.has(k)) delete st.stock[tab][k]; });
  rgPushLog(st, { tab, type: 'setup', by, count: items.length });
  return { count: items.length };
}

function rgApplyBaseline(st, body, by) {
  const tab = rgTab(body.tab);
  if (!tab) throw new Error('Unbekannter Tab.');
  const counts = body.counts && typeof body.counts === 'object' ? body.counts : {};
  const clean = {};
  st.tabs[tab].items.forEach(it => {
    clean[it.key] = rgInt(counts[it.key], 0, 1000000, 0);
  });
  st.stock[tab] = clean;
  st.baseline[tab] = {
    at: rgStr(body.at, 19) || new Date().toISOString().slice(0, 19),
    by
  };
  rgPushLog(st, { tab, type: 'baseline', by, count: Object.keys(clean).length });
  return { count: Object.keys(clean).length };
}

function rgApplyBook(st, body, by, direction, type) {
  const tab = rgTab(body.tab);
  if (!tab) throw new Error('Unbekannter Tab.');
  const key = rgStr(body.item, 160);
  if (!key) throw new Error('Item fehlt.');
  if (!st.tabs[tab].items.some(i => i.key === key)) throw new Error('Item ist nicht eingerichtet.');
  const qty = rgInt(body.qty, 1, 100000, 1);
  const delta = direction * qty;
  const r = rgApplyDelta(st, tab, key, delta);
  const player = rgStr(body.player, 80);
  const note = rgStr(body.note, 200);
  rgPushLog(st, {
    tab,
    type: type || (direction < 0 ? 'out' : 'in'),
    by, item: key, qty, player, note, short: r.short,
    changes: [{ item: key, delta }]
  });
  return { old: r.old, new: r.new, short: r.short };
}

function rgApplyCount(st, body, by) {
  const tab = rgTab(body.tab);
  if (!tab) throw new Error('Unbekannter Tab.');
  const key = rgStr(body.item, 160);
  if (!key) throw new Error('Item fehlt.');
  if (!st.tabs[tab].items.some(i => i.key === key)) throw new Error('Item ist nicht eingerichtet.');
  const qty = rgInt(body.qty, 0, 1000000, 0);
  const old = Number(st.stock[tab][key]) || 0;
  st.stock[tab][key] = qty;
  rgPushLog(st, { tab, type: 'count', by, item: key, qty, changes: [{ item: key, delta: qty - old }] });
  return { old, new: qty };
}

function rgApplyImport(st, body, by) {
  const tab = rgTab(body.tab);
  if (!tab) throw new Error('Unbekannter Tab.');
  const rows = Array.isArray(body.rows) ? body.rows.slice(0, RG_MAX_ROWS) : [];
  const baseAt = st.baseline[tab] && st.baseline[tab].at ? String(st.baseline[tab].at).slice(0, 19) : null;
  const force = body.forceBeforeBaseline === true;
  const meta = new Map(st.tabs[tab].items.map(i => [i.key, i]));

  (Array.isArray(body.items) ? body.items : []).forEach(raw => {
    const it = rgItem(raw);
    if (!it || meta.has(it.key)) return;
    if (!it.groups.length && tab === 'abgabe') it.groups = ['loot'];
    if (st.tabs[tab].items.length < RG_MAX_ITEMS) st.tabs[tab].items.push(it);
    meta.set(it.key, it);
  });

  const seen = new Set(st.seen);
  const hashes = [];
  const actors = new Set();
  const byPlayer = new Map();
  const changes = new Map();
  let read = 0, before = 0, dup = 0, applied = 0, short = 0;

  rows.forEach(raw => {
    read++;
    const ts = rgStr(raw.ts, 19);
    const key = rgStr(raw.item, 160);
    if (!ts || !key) return;
    if (baseAt && ts <= baseAt) { before++; if (!force) return; }
    const amount = rgInt(raw.amount, -1000000, 1000000, 0);
    if (!amount) return;
    const player = rgStr(raw.player, 80);
    if (player) actors.add(player);

    const h = rgHash([tab, ts, rgStr(raw.player, 80), key, rgInt(raw.quality, 1, 5, 1), amount].join('|'));
    if (seen.has(h)) { dup++; return; }
    seen.add(h);
    st.seen.push(h);
    hashes.push(h);

    if (player) {
      let pm = byPlayer.get(player);
      if (!pm) { pm = new Map(); byPlayer.set(player, pm); }
      pm.set(key, (Number(pm.get(key)) || 0) + amount);
    }

    if (!meta.has(key)) {
      const p = key.lastIndexOf('@');
      const id = p > 0 ? key.slice(0, p) : key;
      const ench = p > 0 ? rgInt(key.slice(p + 1), 0, 4, 0) : 0;
      const fallback = {
        key,
        name: id.replace(/^localized:/, ''),
        tier: 0,
        ench,
        target: null,
        groups: tab === 'abgabe' ? ['loot'] : []
      };
      if (st.tabs[tab].items.length < RG_MAX_ITEMS) st.tabs[tab].items.push(fallback);
      meta.set(key, fallback);
    }

    const old = Number(st.stock[tab][key]) || 0;
    let next = old + amount;
    if (next < 0) { short++; next = 0; }
    st.stock[tab][key] = next;

    const c = changes.get(key) || { item: key, delta: 0 };
    c.delta += amount;
    changes.set(key, c);
    applied++;
  });

  const ch = [...changes.values()].slice(0, 500);
  const players = [...byPlayer.entries()].map(([name, m]) => ({
    name,
    changes: [...m.entries()].map(([item, delta]) => ({ item, delta })).slice(0, 30)
  })).slice(0, 30);
  rgPushLog(st, {
    tab, type: 'import', by, read,
    new: applied, duplicates: dup, beforeBaseline: before, short, forced: force,
    changes: ch, hashes, actors: [...actors].slice(0, 20), players,
    note: rgStr(body.note, 200)
  });
  return { read, new: applied, duplicates: dup, beforeBaseline: before, short, forced: force, changes: ch };
}

function rgApplyUndo(st, body, by) {
  const id = rgStr(body.id, 80);
  const entry = st.log.find(e => e.id === id);
  if (!entry) throw new Error('Eintrag nicht gefunden.');
  if (!Array.isArray(entry.changes) || !entry.changes.length) throw new Error('Dieser Eintrag hat keine Buchungen.');
  const changes = [];
  entry.changes.forEach(c => {
    const key = rgStr(c.item, 160);
    const delta = -(Number(c.delta) || 0);
    if (!key || !delta) return;
    rgApplyDelta(st, entry.tab, key, delta);
    changes.push({ item: key, delta });
  });
  if (Array.isArray(entry.hashes) && entry.hashes.length) {
    const drop = new Set(entry.hashes);
    st.seen = st.seen.filter(h => !drop.has(h));
  }
  rgPushLog(st, { tab: entry.tab, type: 'undo', by, ref: id, changes });
  return { count: changes.length };
}

function rgApplyMoveTab(st, body, by) {
  const from = rgTab(body.from);
  const to = rgTab(body.to);
  if (!from || !to || from === to) throw new Error('Ungültiger Tab-Wechsel.');
  const srcItems = st.tabs[from].items || [];
  const dstItems = st.tabs[to].items || [];
  const dstMap = new Map(dstItems.map(i => [i.key, i]));
  let moved = 0;
  srcItems.forEach(it => {
    const existing = dstMap.get(it.key);
    if (!existing) {
      dstItems.push(it);
      dstMap.set(it.key, it);
    } else if (existing.target == null && it.target != null) {
      existing.target = it.target;
    }
    moved++;
  });
  const srcStock = st.stock[from] || {};
  const dstStock = st.stock[to] || {};
  Object.keys(srcStock).forEach(k => {
    dstStock[k] = (Number(dstStock[k]) || 0) + (Number(srcStock[k]) || 0);
  });
  st.tabs[to].items = dstItems;
  st.stock[to] = dstStock;
  st.tabs[from].items = [];
  st.stock[from] = {};
  st.baseline[from] = null;
  rgPushLog(st, { tab: to, type: 'moveTab', by, from, to, count: moved });
  return { count: moved, from, to };
}

async function handleRegearAuth(request, env, url) {
  if (request.method !== 'POST') return rgJson({ error: 'method_not_allowed' }, 405);
  const body = await request.json().catch(() => ({}));
  const name = rgStr(body.name, 40);
  const code = rgStr(body.code, 200);
  const secret = rgLeadSecret(env, name);
  if (!secret) {
    return rgJson({ error: 'lead_not_configured', hint: 'Für diesen Namen ist kein Leitungscode hinterlegt.' }, 403);
  }
  const hash = await rgSha256(code);
  if (!rgEqual(hash.toLowerCase(), String(secret).toLowerCase())) {
    return rgJson({ error: 'invalid_code', hint: 'Leitungscode falsch.' }, 403);
  }
  return rgJson({ ok: true, name, role: 'lead' });
}

async function handleRegear(request, env, url) {
  if (!env.FEEDBACK_TF) return rgJson({ error: 'kv_missing' }, 500);

  if (request.method === 'GET') {
    const st = await rgLoad(env);
    return rgJson(Object.assign({}, rgPublicState(st), {
      leadConfigured: rgLeadConfigured(env),
      leadNames: RG_LEAD_NAMES.filter(n => !!rgLeadSecret(env, n)),
      serverTime: new Date().toISOString()
    }));
  }
  if (request.method !== 'POST') return rgJson({ error: 'method_not_allowed' }, 405);

  const by = await rgLeadFrom(request, env);
  if (rgLeadConfigured(env)) {
    if (!by) return rgJson({ error: 'lead_required', hint: 'Nur die Gildenleitung darf ändern.' }, 403);
  } else if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return rgJson({ error: 'unauthorized', hint: 'Leitungscodes sind nicht gesetzt; Änderungen brauchen den Mod-Key.' }, 401);
  }

  const body = await request.json().catch(() => ({}));
  const action = rgStr(body.action, 30);
  const actor = by || rgStr(body.by, 40) || 'Mod';
  const st = await rgLoad(env);
  let result;

  try {
    if (action === 'setup') result = rgApplySetup(st, body, actor);
    else if (action === 'baseline') result = rgApplyBaseline(st, body, actor);
    else if (action === 'in') result = rgApplyBook(st, body, actor, 1, 'in');
    else if (action === 'out') result = rgApplyBook(st, body, actor, -1, 'out');
    else if (action === 'move') result = rgApplyBook(st, body, actor, -1, 'move');
    else if (action === 'count') result = rgApplyCount(st, body, actor);
    else if (action === 'import') result = rgApplyImport(st, body, actor);
    else if (action === 'undo') result = rgApplyUndo(st, body, actor);
    else if (action === 'moveTab') result = rgApplyMoveTab(st, body, actor);
    else return rgJson({ error: 'unknown_action' }, 400);
  } catch (e) {
    return rgJson({ error: 'invalid', hint: String(e && e.message || e) }, 400);
  }

  await rgSave(env, st);
  return rgJson({ ok: true, state: rgPublicState(st), result, leadConfigured: rgLeadConfigured(env) });
}

/* ============================================================
   DODGE-TRAINING · GLOBALE WOCHEN-BESTENLISTE
   ----------------------------------------------------------------------------
   GET  /dodge                    -> aktuelle Woche (Top 50, Vorwoche, Zeiten)
   GET  /dodge?week=YYYY-MM-DD    -> Archiv einer Woche (Top 50)
   POST /dodge                    { action:"start" } -> signiertes Run-Token (KI-/Bot-Schutz)
   POST /dodge                    { name, score, time, token, guard } -> Wochenbestwert speichern
   Woche: Montag 00:00 bis Montag 00:00 (Europe/Berlin).
   Speicherung: FEEDBACK_TF, ein KV-Eintrag je Spieler und Woche (Name-Hash).
   ============================================================ */
const DG_PRIZE = '5.000.000 Silver';
const DG_NAME_MAX = 16;
const DG_TOP_N = 50;
const DG_RATE_MAX = 30;            // Einsendungen je IP und Stunde
const DG_TOKEN_MAX = 60;           // KI-/Bot-Schutz: Run-Tokens je IP und Stunde
const DG_TOKEN_TTL = 30 * 60 * 1000;    // Millisekunden: ein Run-Token gilt 30 Minuten
const DG_TOKEN_KEY_TTL = 60 * 60;  // Sekunden: verbrauchte Tokens 1 Stunde merken
const DG_KEY_TTL = 60 * 60 * 24 * 60;   // Sekunden: Wochen-Einträge 60 Tage halten

function dgJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json'
    }
  });
}

function dgBerlinOffset(ms) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'shortOffset' })
      .formatToParts(new Date(ms));
    const tz = (parts.find(p => p.type === 'timeZoneName') || {}).value || 'GMT+1';
    const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(tz);
    if (!m) return 3600000;
    return (m[1] === '-' ? -1 : 1) * ((Number(m[2]) || 0) * 60 + (Number(m[3]) || 0)) * 60000;
  } catch (e) { return 3600000; }
}

/** Beginn der Woche (Montag 00:00 Europe/Berlin) als UTC-Millisekunden. */
function dgWeekStart(now) {
  const DAY = 86400000;
  const d = new Date(now + dgBerlinOffset(now));
  const sinceMon = (d.getUTCDay() + 6) % 7;
  const localMid = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - sinceMon * DAY;
  let start = localMid - dgBerlinOffset(localMid - dgBerlinOffset(now));
  start = localMid - dgBerlinOffset(start);
  return start;
}

function dgWeekBounds(now) {
  const DAY = 86400000;
  const start = dgWeekStart(now);
  const end = dgWeekStart(now + 7 * DAY);
  const weekId = new Date(start + dgBerlinOffset(start)).toISOString().slice(0, 10);
  return { weekId, start, end };
}

function dgCleanName(v) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, DG_NAME_MAX);
}

/** Großzügige Obergrenze für einen ehrlichen Score bei gegebener Spielzeit. */
function dgMaxScore(time) {
  const n = Math.floor(time / 15);
  let max = 15 * (10 * n + n * (n + 1));       // Grundpunkte je Level (10 + 2*Level pro Sekunde)
  const rem = time - n * 15;
  max += rem * (10 + 2 * (n + 1));
  max += 90 * (time / 9 + 2);                   // Powerups (max. 90 Punkte, alle ~9 s)
  return max + 250;
}

async function dgLoadWeek(env, weekId) {
  if (!env.FEEDBACK_TF) return [];
  const list = await env.FEEDBACK_TF.list({ prefix: 'dodge:w:' + weekId + ':', limit: 1000 });
  const keys = list.keys || [];
  if (!keys.length) return [];
  const vals = await Promise.all(keys.map(k => env.FEEDBACK_TF.get(k.name).catch(() => null)));
  const out = [];
  vals.forEach(raw => {
    if (!raw) return;
    try {
      const e = JSON.parse(raw);
      if (e && typeof e.name === 'string' && isFinite(e.score)) {
        out.push({ name: e.name, score: Math.floor(e.score), time: Number(e.time) || 0, at: Number(e.at) || 0 });
      }
    } catch (err) { /* kaputter Eintrag wird übersprungen */ }
  });
  out.sort((a, b) => (b.score - a.score) || (a.time - b.time) || (a.at - b.at));
  return out;
}

function dgTop(list, n) {
  return list.slice(0, n).map((e, i) => ({ rank: i + 1, name: e.name, score: e.score, time: e.time }));
}

async function dgBoardData(env, now) {
  const wb = dgWeekBounds(now);
  const list = await dgLoadWeek(env, wb.weekId);
  const prevWb = dgWeekBounds(wb.start - 1000);
  const prevList = await dgLoadWeek(env, prevWb.weekId);
  const board = {
    weekId: wb.weekId,
    start: wb.start,
    end: wb.end,
    serverNow: now,
    prize: DG_PRIZE,
    total: list.length,
    top: dgTop(list, DG_TOP_N),
    previous: prevList.length ? { weekId: prevWb.weekId, top: dgTop(prevList, 3) } : null
  };
  return { board, list };
}

/* --- KI-/Bot-Schutz: signierte Run-Tokens + Eingabe-Plausibilität --- */
function dgB64u(str) {
  return btoa(String(str)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function dgB64uDecode(str) {
  let s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return atob(s);
}
async function dgHmac(secret, data) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(String(secret)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(String(data)));
  const bytes = new Uint8Array(sig);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function dgGuardSecret(env) { return env.DODGE_SECRET || env.MOD_KEY || ''; }
function dgClientIp(request) { return (request.headers.get('CF-Connecting-IP') || 'unknown').slice(0, 64); }
async function dgIpHash(ip) { return (await rgSha256('dodge-ip:' + ip)).slice(0, 16); }

/** Erstellt ein HMAC-signiertes Run-Token (Bindung an Startzeit, IP und Einmal-Nonce). */
async function dgIssueRunToken(env, ip, now) {
  const secret = dgGuardSecret(env);
  if (!secret) return null;
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const payload = { v: 1, iat: now, exp: now + DG_TOKEN_TTL, n: nonce, ip: await dgIpHash(ip) };
  const body = dgB64u(JSON.stringify(payload));
  const sig = await dgHmac(secret + ':dodge-guard:v1', body);
  return { token: 'dg1.' + body + '.' + sig, payload };
}

async function dgVerifyRunToken(env, token, ip, now) {
  const secret = dgGuardSecret(env);
  if (!secret) return { error: 'guard_unconfigured' };
  if (typeof token !== 'string' || token.length < 20 || token.length > 1200) return { error: 'guard_token_invalid' };
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'dg1') return { error: 'guard_token_invalid' };
  const expect = await dgHmac(secret + ':dodge-guard:v1', parts[1]);
  if (expect !== parts[2]) return { error: 'guard_token_invalid' };
  let payload = null;
  try { payload = JSON.parse(dgB64uDecode(parts[1])); } catch (e) { return { error: 'guard_token_invalid' }; }
  if (!payload || payload.v !== 1 || !payload.n || !isFinite(payload.iat) || !isFinite(payload.exp)) return { error: 'guard_token_invalid' };
  if (now > payload.exp) return { error: 'guard_token_expired' };
  if (payload.iat > now + 60000) return { error: 'guard_token_invalid' };
  if (payload.ip !== await dgIpHash(ip)) return { error: 'guard_token_ip' };
  return { ok: true, payload };
}

function dgNum(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Prüft die vom Client gemeldeten Schutz-Merkmale.
    Akzeptiert Guard v1 (ältere, noch gecachte Seite) und v2 (aktuell).
    Nur eindeutige Fälle werden abgelehnt – Rhythmus-/Haltedauer-Heuristiken wurden wegen Fehlalarmen bei Menschen entfernt. */
function dgValidateGuard(g, time) {
  if (!g || typeof g !== 'object') return 'guard_missing';
  const v = Number(g.v);
  if (v !== 1 && v !== 2) return 'guard_version';
  if ((Number(g.synthetic) || 0) > 0) return 'synthetic_input';
  if (Array.isArray(g.sessionFlags) && g.sessionFlags.length) return 'automation_session';
  const trusted = Number(g.trusted) || 0;
  if (trusted < 1 && time > 4) return 'no_human_input';
  if (Array.isArray(g.envHard) && g.envHard.length) return 'automation_environment';
  if (Array.isArray(g.envSoft) && g.envSoft.length >= 3) return 'automation_environment';
  const activeMs = Number(g.activeMs) || 0;
  if (activeMs > time * 1000 + 1500) return 'guard_inconsistent';
  if (time > 25 && activeMs < 500) return 'no_human_activity';
  return '';
}

async function handleDodge(request, env, url) {
  if (!env.FEEDBACK_TF) return dgJson({ error: 'kv_missing' }, 500);
  const now = Date.now();
  const ip = dgClientIp(request);

  if (request.method === 'GET') {
    const week = (url.searchParams.get('week') || '').trim();
    if (week) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return dgJson({ error: 'bad_week' }, 400);
      const list = await dgLoadWeek(env, week);
      return dgJson({ weekId: week, prize: DG_PRIZE, total: list.length, top: dgTop(list, DG_TOP_N) });
    }
    const { board } = await dgBoardData(env, now);
    return dgJson(board);
  }

  if (request.method !== 'POST') return dgJson({ error: 'method_not_allowed' }, 405);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return dgJson({ error: 'bad_body' }, 400);

  // KI-/Bot-Schutz: Startsignal (signiertes Run-Token) anfordern
  if (body.action === 'start') {
    const tKey = 'dodge:rlt:' + Math.floor(now / 3600000) + ':' + ip;
    const tUsed = Number(await env.FEEDBACK_TF.get(tKey)) || 0;
    if (tUsed >= DG_TOKEN_MAX) return dgJson({ error: 'rate_limited' }, 429);
    await env.FEEDBACK_TF.put(tKey, String(tUsed + 1), { expirationTtl: 7200 });
    const tok = await dgIssueRunToken(env, ip, now);
    if (!tok) return dgJson({ error: 'guard_unconfigured' }, 500);
    return dgJson({ ok: true, token: tok.token, guardVersion: 2 });
  }

  const name = dgCleanName(body.name);
  if (!name) return dgJson({ error: 'name_missing' }, 400);

  const score = Math.floor(Number(body.score));
  const time = Math.round((Number(body.time) || 0) * 10) / 10;
  if (!isFinite(score) || score <= 0 || score > 100000000) return dgJson({ error: 'bad_score' }, 400);
  if (!isFinite(time) || time <= 0 || time > 86400) return dgJson({ error: 'bad_time' }, 400);
  if (score > dgMaxScore(time)) return dgJson({ error: 'implausible_score' }, 400);

  // KI-/Bot-Schutz: gültiges, unverbrauchtes Run-Token + menschliche Eingabemerkmale verlangen
  if (!body.token) return dgJson({ error: 'guard_token_missing', hint: 'KI-/Bot-Schutz: Bitte Seite neu laden, einen neuen Run starten und erneut speichern.' }, 403);
  const tokCheck = await dgVerifyRunToken(env, body.token, ip, now);
  if (!tokCheck.ok) {
    if (tokCheck.error === 'guard_unconfigured') return dgJson({ error: 'guard_unconfigured' }, 500);
    const hint = tokCheck.error === 'guard_token_expired'
      ? 'KI-/Bot-Schutz: Startsignal abgelaufen. Bitte einen neuen Run starten.'
      : 'KI-/Bot-Schutz: Ungültiges Startsignal. Bitte Seite neu laden und einen neuen Run starten.';
    return dgJson({ error: tokCheck.error, hint }, 403);
  }
  const wallSec = (now - tokCheck.payload.iat) / 1000;
  if (time > wallSec + 1.5) return dgJson({ error: 'time_exceeds_token', hint: 'KI-/Bot-Schutz: Laufzeit passt nicht zum Startsignal. Bitte neuen Run starten.' }, 403);
  const guardErr = dgValidateGuard(body.guard, time);
  if (guardErr) return dgJson({ error: guardErr, hint: 'Lauf konnte nicht gespeichert werden (' + guardErr + '). Bitte lade die Seite neu und versuche es erneut.' }, 403);

  // Einfaches Rate-Limit je IP (30 Einsendungen pro Stunde)
  const rlKey = 'dodge:rl:' + Math.floor(now / 3600000) + ':' + ip;
  const used = Number(await env.FEEDBACK_TF.get(rlKey)) || 0;
  if (used >= DG_RATE_MAX) return dgJson({ error: 'rate_limited' }, 429);
  await env.FEEDBACK_TF.put(rlKey, String(used + 1), { expirationTtl: 7200 });

  // Run-Token ist Einmal-Artikel: Wiederverwendung blockieren
  const tokKey = 'dodge:tok:' + String(tokCheck.payload.n).slice(0, 64);
  if (await env.FEEDBACK_TF.get(tokKey)) return dgJson({ error: 'guard_token_used', hint: 'KI-/Bot-Schutz: Startsignal bereits verbraucht. Bitte neuen Run starten.' }, 403);
  await env.FEEDBACK_TF.put(tokKey, '1', { expirationTtl: DG_TOKEN_KEY_TTL });

  const wb = dgWeekBounds(now);
  const nameHash = (await rgSha256(name.toLowerCase())).slice(0, 20);
  const key = 'dodge:w:' + wb.weekId + ':' + nameHash;

  let prev = null;
  try { prev = JSON.parse((await env.FEEDBACK_TF.get(key)) || 'null'); } catch (e) { prev = null; }

  let saved = false;
  const prevScore = prev ? Number(prev.score) || 0 : -1;
  const prevTime = prev ? Number(prev.time) || 0 : 0;
  if (!prev || score > prevScore || (score === prevScore && time < prevTime)) {
    await env.FEEDBACK_TF.put(key, JSON.stringify({ name, score, time, at: now }), { expirationTtl: DG_KEY_TTL });
    saved = true;
  }

  const { board, list } = await dgBoardData(env, now);
  const idx = list.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
  const rank = idx >= 0 ? idx + 1 : null;
  const best = saved ? score : prevScore;

  return dgJson({ ok: true, saved, name, best, rank, board });
}

/* ============================================================
   PIXEL RUNNER (Jump & Run) — GLOBALE WOCHEN-BESTENLISTE
   ----------------------------------------------------------------------------
   GET  /runner                    -> aktuelle Woche (Top 50 nach Zeit, Vorwoche, Zeiten)
   GET  /runner?week=YYYY-MM-DD    -> Archiv einer Woche (Top 50)
   POST /runner                    { action:"start" } -> signiertes Run-Token (KI-/Bot-Schutz)
   POST /runner                    { name, score, time, token, guard } -> Wochenbestzeit (schnellste Zeit)
   Woche: Montag 00:00 bis Montag 00:00 (Europe/Berlin).
   Speicherung: FEEDBACK_TF, ein KV-Eintrag je Spieler und Woche (Name-Hash).
   ============================================================ */
const RN_PRIZE = DG_PRIZE;
const RN_RATE_MAX = 30;
const RN_TOKEN_MAX = 60;
const RN_KEY_TTL = DG_KEY_TTL;

async function rnLoadWeek(env, weekId) {
  if (!env.FEEDBACK_TF) return [];
  const list = await env.FEEDBACK_TF.list({ prefix: 'runner:w:' + weekId + ':', limit: 1000 });
  const keys = list.keys || [];
  if (!keys.length) return [];
  const vals = await Promise.all(keys.map(k => env.FEEDBACK_TF.get(k.name).catch(() => null)));
  const out = [];
  vals.forEach(raw => {
    if (!raw) return;
    try {
      const e = JSON.parse(raw);
      if (e && typeof e.name === 'string' && isFinite(e.score) && isFinite(e.time)) {
        out.push({ name: e.name, score: Math.floor(e.score), time: Number(e.time) || 0, at: Number(e.at) || 0 });
      }
    } catch (err) { /* kaputter Eintrag wird übersprungen */ }
  });
  out.sort((a, b) => (a.time - b.time) || (b.score - a.score) || (a.at - b.at));
  return out;
}

function rnTop(list, n) {
  return list.slice(0, n).map((e, i) => ({ rank: i + 1, name: e.name, score: e.score, time: e.time }));
}

async function rnBoardData(env, now) {
  const wb = dgWeekBounds(now);
  const list = await rnLoadWeek(env, wb.weekId);
  const prevWb = dgWeekBounds(wb.start - 1000);
  const prevList = await rnLoadWeek(env, prevWb.weekId);
  const board = {
    game: 'runner',
    weekId: wb.weekId,
    start: wb.start,
    end: wb.end,
    serverNow: now,
    prize: RN_PRIZE,
    total: list.length,
    top: rnTop(list, DG_TOP_N),
    previous: prevList.length ? { weekId: prevWb.weekId, top: rnTop(prevList, 3) } : null
  };
  return { board, list };
}

async function rnIssueRunToken(env, ip, now) {
  const secret = dgGuardSecret(env);
  if (!secret) return null;
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const payload = { v: 1, iat: now, exp: now + DG_TOKEN_TTL, n: nonce, ip: await dgIpHash(ip) };
  const body = dgB64u(JSON.stringify(payload));
  const sig = await dgHmac(secret + ':runner-guard:v1', body);
  return { token: 'rn1.' + body + '.' + sig, payload };
}

async function rnVerifyRunToken(env, token, ip, now) {
  const secret = dgGuardSecret(env);
  if (!secret) return { error: 'guard_unconfigured' };
  if (typeof token !== 'string' || token.length < 20 || token.length > 1200) return { error: 'guard_token_invalid' };
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'rn1') return { error: 'guard_token_invalid' };
  const expect = await dgHmac(secret + ':runner-guard:v1', parts[1]);
  if (expect !== parts[2]) return { error: 'guard_token_invalid' };
  let payload = null;
  try { payload = JSON.parse(dgB64uDecode(parts[1])); } catch (e) { return { error: 'guard_token_invalid' }; }
  if (!payload || payload.v !== 1 || !payload.n || !isFinite(payload.iat) || !isFinite(payload.exp)) return { error: 'guard_token_invalid' };
  if (now > payload.exp) return { error: 'guard_token_expired' };
  if (payload.iat > now + 60000) return { error: 'guard_token_invalid' };
  if (payload.ip !== await dgIpHash(ip)) return { error: 'guard_token_ip' };
  return { ok: true, payload };
}

async function handleRunner(request, env, url) {
  if (!env.FEEDBACK_TF) return dgJson({ error: 'kv_missing' }, 500);
  const now = Date.now();
  const ip = dgClientIp(request);

  if (request.method === 'GET') {
    const week = (url.searchParams.get('week') || '').trim();
    if (week) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return dgJson({ error: 'bad_week' }, 400);
      const list = await rnLoadWeek(env, week);
      return dgJson({ game: 'runner', weekId: week, prize: RN_PRIZE, total: list.length, top: rnTop(list, DG_TOP_N) });
    }
    const { board } = await rnBoardData(env, now);
    return dgJson(board);
  }

  if (request.method !== 'POST') return dgJson({ error: 'method_not_allowed' }, 405);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return dgJson({ error: 'bad_body' }, 400);

  // KI-/Bot-Schutz: Startsignal (signiertes Run-Token) anfordern
  if (body.action === 'start') {
    const tKey = 'runner:rlt:' + Math.floor(now / 3600000) + ':' + ip;
    const tUsed = Number(await env.FEEDBACK_TF.get(tKey)) || 0;
    if (tUsed >= RN_TOKEN_MAX) return dgJson({ error: 'rate_limited' }, 429);
    await env.FEEDBACK_TF.put(tKey, String(tUsed + 1), { expirationTtl: 7200 });
    const tok = await rnIssueRunToken(env, ip, now);
    if (!tok) return dgJson({ error: 'guard_unconfigured' }, 500);
    return dgJson({ ok: true, token: tok.token, guardVersion: 2 });
  }

  const name = dgCleanName(body.name);
  if (!name) return dgJson({ error: 'name_missing' }, 400);

  const score = Math.floor(Number(body.score));
  const time = Math.round((Number(body.time) || 0) * 10) / 10;
  if (!isFinite(score) || score <= 0 || score > 200000) return dgJson({ error: 'bad_score' }, 400);
  if (!isFinite(time) || time <= 0 || time > 3600) return dgJson({ error: 'bad_time' }, 400);

  if (!body.token) return dgJson({ error: 'guard_token_missing', hint: 'KI-/Bot-Schutz: Bitte Seite neu laden, einen neuen Lauf starten und erneut speichern.' }, 403);
  const tokCheck = await rnVerifyRunToken(env, body.token, ip, now);
  if (!tokCheck.ok) {
    if (tokCheck.error === 'guard_unconfigured') return dgJson({ error: 'guard_unconfigured' }, 500);
    const hint = tokCheck.error === 'guard_token_expired'
      ? 'KI-/Bot-Schutz: Startsignal abgelaufen. Bitte einen neuen Lauf starten.'
      : 'KI-/Bot-Schutz: Ungültiges Startsignal. Bitte Seite neu laden und einen neuen Lauf starten.';
    return dgJson({ error: tokCheck.error, hint }, 403);
  }
  const wallSec = (now - tokCheck.payload.iat) / 1000;
  if (time > wallSec + 1.5) return dgJson({ error: 'time_exceeds_token', hint: 'KI-/Bot-Schutz: Laufzeit passt nicht zum Startsignal. Bitte neuen Lauf starten.' }, 403);
  const guardErr = dgValidateGuard(body.guard, time);
  if (guardErr) return dgJson({ error: guardErr, hint: 'Lauf konnte nicht gespeichert werden (' + guardErr + '). Bitte lade die Seite neu und versuche es erneut.' }, 403);

  // Einfaches Rate-Limit je IP (30 Einsendungen pro Stunde)
  const rlKey = 'runner:rl:' + Math.floor(now / 3600000) + ':' + ip;
  const used = Number(await env.FEEDBACK_TF.get(rlKey)) || 0;
  if (used >= RN_RATE_MAX) return dgJson({ error: 'rate_limited' }, 429);
  await env.FEEDBACK_TF.put(rlKey, String(used + 1), { expirationTtl: 7200 });

  // Run-Token ist Einmal-Artikel: Wiederverwendung blockieren
  const tokKey = 'runner:tok:' + String(tokCheck.payload.n).slice(0, 64);
  if (await env.FEEDBACK_TF.get(tokKey)) return dgJson({ error: 'guard_token_used', hint: 'KI-/Bot-Schutz: Startsignal bereits verbraucht. Bitte neuen Lauf starten.' }, 403);
  await env.FEEDBACK_TF.put(tokKey, '1', { expirationTtl: DG_TOKEN_KEY_TTL });

  const wb = dgWeekBounds(now);
  const nameHash = (await rgSha256(name.toLowerCase())).slice(0, 20);
  const key = 'runner:w:' + wb.weekId + ':' + nameHash;

  let prev = null;
  try { prev = JSON.parse((await env.FEEDBACK_TF.get(key)) || 'null'); } catch (e) { prev = null; }

  let saved = false;
  const prevTime = prev ? Number(prev.time) || 0 : Infinity;
  const prevScore = prev ? Number(prev.score) || 0 : -1;
  if (!prev || time < prevTime || (time === prevTime && score > prevScore)) {
    await env.FEEDBACK_TF.put(key, JSON.stringify({ name, score, time, at: now }), { expirationTtl: RN_KEY_TTL });
    saved = true;
  }

  const { board, list } = await rnBoardData(env, now);
  const idx = list.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
  const rank = idx >= 0 ? idx + 1 : null;
  const best = saved ? time : prevTime;

  return dgJson({ ok: true, saved, name, best, rank, board });
}

/* ============================================================
   PIXEL RUNNER – ENDLOS-BESTENLISTE (Mehr-Mechaniken-Punkte)
   ----------------------------------------------------------------------------
   GET  /endless                    -> aktuelle Woche (Top 50 nach Punkten, Vorwoche, Preise)
   GET  /endless?week=YYYY-MM-DD    -> Archiv einer Woche
   GET  /endless?ghost=1            -> Geist (Positionsproben) des Wochen-Platz-1
   POST /endless                    { action:"start" } -> Run-Token (KI-/Bot-Schutz)
   POST /endless                    { name, score, time, distance, coins, combo, passages, deaths, token, guard, ghost? }
   Punkte = Distanz(m)*10 + Kugeln*75 + Combo*200 + Passagen*300 - Fehler*150.
   Preise pro Woche: Platz 1 3.000.000, Platz 2 2.000.000, Platz 3 1.000.000 Silver (gesamt 6.000.000).
   ============================================================ */
const EN_PRIZES = [
  { rank: 1, amount: '3.000.000 Silver' },
  { rank: 2, amount: '2.000.000 Silver' },
  { rank: 3, amount: '1.000.000 Silver' }
];
const EN_RATE_MAX = 30;
const EN_TOKEN_MAX = 60;
const EN_KEY_TTL = DG_KEY_TTL;

async function enLoadWeek(env, weekId) {
  if (!env.FEEDBACK_TF) return [];
  const list = await env.FEEDBACK_TF.list({ prefix: 'endless:w:' + weekId + ':', limit: 1000 });
  const keys = list.keys || [];
  if (!keys.length) return [];
  const vals = await Promise.all(keys.map(k => env.FEEDBACK_TF.get(k.name).catch(() => null)));
  const out = [];
  vals.forEach(raw => {
    if (!raw) return;
    try {
      const e = JSON.parse(raw);
      if (e && typeof e.name === 'string' && isFinite(e.score)) {
        out.push({ name: e.name, score: Math.floor(e.score), time: Number(e.time) || 0, distance: Number(e.distance) || 0,
          coins: Number(e.coins) || 0, combo: Number(e.combo) || 0, passages: Number(e.passages) || 0,
          deaths: Number(e.deaths) || 0, at: Number(e.at) || 0, ghost: Array.isArray(e.ghost) ? e.ghost : null });
      }
    } catch (err) { /* kaputter Eintrag */ }
  });
  out.sort((a, b) => (b.score - a.score) || (b.distance - a.distance) || (b.time - a.time) || (a.at - b.at));
  return out;
}

function enTop(list, n) {
  return list.slice(0, n).map((e, i) => ({ rank: i + 1, name: e.name, score: e.score, time: e.time, distance: e.distance, coins: e.coins, combo: e.combo, passages: e.passages }));
}

async function enBoardData(env, now) {
  const wb = dgWeekBounds(now);
  const list = await enLoadWeek(env, wb.weekId);
  const prevWb = dgWeekBounds(wb.start - 1000);
  const prevList = await enLoadWeek(env, prevWb.weekId);
  const board = {
    game: 'endless', weekId: wb.weekId, start: wb.start, end: wb.end, serverNow: now,
    prize: EN_PRIZES[0].amount, prizes: EN_PRIZES, total: list.length, top: enTop(list, DG_TOP_N),
    previous: prevList.length ? { weekId: prevWb.weekId, top: enTop(prevList, 3) } : null
  };
  return { board, list };
}

async function enIssueRunToken(env, ip, now) {
  const secret = dgGuardSecret(env);
  if (!secret) return null;
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const payload = { v: 1, iat: now, exp: now + DG_TOKEN_TTL, n: nonce, ip: await dgIpHash(ip) };
  const body = dgB64u(JSON.stringify(payload));
  const sig = await dgHmac(secret + ':endless-guard:v1', body);
  return { token: 'en1.' + body + '.' + sig, payload };
}

async function enVerifyRunToken(env, token, ip, now) {
  const secret = dgGuardSecret(env);
  if (!secret) return { error: 'guard_unconfigured' };
  if (typeof token !== 'string' || token.length < 20 || token.length > 1200) return { error: 'guard_token_invalid' };
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'en1') return { error: 'guard_token_invalid' };
  const expect = await dgHmac(secret + ':endless-guard:v1', parts[1]);
  if (expect !== parts[2]) return { error: 'guard_token_invalid' };
  let payload = null;
  try { payload = JSON.parse(dgB64uDecode(parts[1])); } catch (e) { return { error: 'guard_token_invalid' }; }
  if (!payload || payload.v !== 1 || !payload.n || !isFinite(payload.iat) || !isFinite(payload.exp)) return { error: 'guard_token_invalid' };
  if (now > payload.exp) return { error: 'guard_token_expired' };
  if (payload.iat > now + 60000) return { error: 'guard_token_invalid' };
  if (payload.ip !== await dgIpHash(ip)) return { error: 'guard_token_ip' };
  return { ok: true, payload };
}

async function handleEndless(request, env, url) {
  if (!env.FEEDBACK_TF) return dgJson({ error: 'kv_missing' }, 500);
  const now = Date.now();
  const ip = dgClientIp(request);

  if (request.method === 'GET') {
    if ((url.searchParams.get('ghost') || '') === '1') {
      const { board, list } = await enBoardData(env, now);
      const top = list[0];
      if (!top || !top.ghost || !top.ghost.length) return dgJson({ ok: true, weekId: board.weekId, ghost: null });
      return dgJson({ ok: true, weekId: board.weekId, ghost: { name: top.name, score: top.score, time: top.time, distance: top.distance, samples: top.ghost } });
    }
    const week = (url.searchParams.get('week') || '').trim();
    if (week) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return dgJson({ error: 'bad_week' }, 400);
      const list = await enLoadWeek(env, week);
      return dgJson({ game: 'endless', weekId: week, prizes: EN_PRIZES, total: list.length, top: enTop(list, DG_TOP_N) });
    }
    const { board } = await enBoardData(env, now);
    return dgJson(board);
  }

  if (request.method !== 'POST') return dgJson({ error: 'method_not_allowed' }, 405);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return dgJson({ error: 'bad_body' }, 400);

  if (body.action === 'start') {
    const tKey = 'endless:rlt:' + Math.floor(now / 3600000) + ':' + ip;
    const tUsed = Number(await env.FEEDBACK_TF.get(tKey)) || 0;
    if (tUsed >= EN_TOKEN_MAX) return dgJson({ error: 'rate_limited' }, 429);
    await env.FEEDBACK_TF.put(tKey, String(tUsed + 1), { expirationTtl: 7200 });
    const tok = await enIssueRunToken(env, ip, now);
    if (!tok) return dgJson({ error: 'guard_unconfigured' }, 500);
    return dgJson({ ok: true, token: tok.token, guardVersion: 2 });
  }

  const name = dgCleanName(body.name);
  if (!name) return dgJson({ error: 'name_missing' }, 400);
  const score = Math.floor(Number(body.score));
  const time = Math.round((Number(body.time) || 0) * 10) / 10;
  const distance = Math.max(0, Math.floor(Number(body.distance) || 0));
  const coins = Math.max(0, Math.floor(Number(body.coins) || 0));
  const combo = Math.max(0, Math.floor(Number(body.combo) || 0));
  const passages = Math.max(0, Math.floor(Number(body.passages) || 0));
  const deaths = Math.max(0, Math.floor(Number(body.deaths) || 0));
  if (!isFinite(score) || score <= 0 || score > 5000000) return dgJson({ error: 'bad_score' }, 400);
  if (!isFinite(time) || time <= 0 || time > 86400) return dgJson({ error: 'bad_time' }, 400);
  if (distance > 1000000 || coins > 100000 || combo > 50 || passages > 100000 || deaths > 10000) return dgJson({ error: 'bad_stats' }, 400);
  if (distance > time * 8 + 60) return dgJson({ error: 'implausible_distance' }, 400);
  const maxScore = distance * 10 + coins * 75 + combo * 200 + passages * 300 + 3000;
  if (score > maxScore) return dgJson({ error: 'implausible_score' }, 400);

  if (!body.token) return dgJson({ error: 'guard_token_missing', hint: 'KI-/Bot-Schutz: Bitte Seite neu laden, einen neuen Lauf starten und erneut speichern.' }, 403);
  const tokCheck = await enVerifyRunToken(env, body.token, ip, now);
  if (!tokCheck.ok) {
    if (tokCheck.error === 'guard_unconfigured') return dgJson({ error: 'guard_unconfigured' }, 500);
    const hint = tokCheck.error === 'guard_token_expired'
      ? 'KI-/Bot-Schutz: Startsignal abgelaufen. Bitte einen neuen Lauf starten.'
      : 'KI-/Bot-Schutz: Ungültiges Startsignal. Bitte Seite neu laden und einen neuen Lauf starten.';
    return dgJson({ error: tokCheck.error, hint }, 403);
  }
  const wallSec = (now - tokCheck.payload.iat) / 1000;
  if (time > wallSec + 1.5) return dgJson({ error: 'time_exceeds_token', hint: 'KI-/Bot-Schutz: Laufzeit passt nicht zum Startsignal. Bitte neuen Lauf starten.' }, 403);
  const guardErr = dgValidateGuard(body.guard, time);
  if (guardErr) return dgJson({ error: guardErr, hint: 'Lauf konnte nicht gespeichert werden (' + guardErr + '). Bitte lade die Seite neu und versuche es erneut.' }, 403);

  const rlKey = 'endless:rl:' + Math.floor(now / 3600000) + ':' + ip;
  const used = Number(await env.FEEDBACK_TF.get(rlKey)) || 0;
  if (used >= EN_RATE_MAX) return dgJson({ error: 'rate_limited' }, 429);
  await env.FEEDBACK_TF.put(rlKey, String(used + 1), { expirationTtl: 7200 });
  const tokKey = 'endless:tok:' + String(tokCheck.payload.n).slice(0, 64);
  if (await env.FEEDBACK_TF.get(tokKey)) return dgJson({ error: 'guard_token_used', hint: 'KI-/Bot-Schutz: Startsignal bereits verbraucht. Bitte neuen Lauf starten.' }, 403);
  await env.FEEDBACK_TF.put(tokKey, '1', { expirationTtl: DG_TOKEN_KEY_TTL });

  let ghost = null;
  if (Array.isArray(body.ghost) && body.ghost.length >= 2) {
    ghost = body.ghost.slice(0, 4000).map(s => {
      if (!Array.isArray(s) || s.length < 4) return null;
      const t = Number(s[0]), x = Number(s[1]), y = Number(s[2]), f = Number(s[3]);
      if (!isFinite(t) || !isFinite(x) || !isFinite(y)) return null;
      return [Math.round(t * 100) / 100, Math.round(x), Math.round(y), f < 0 ? -1 : 1];
    }).filter(Boolean);
    if (ghost.length < 2) ghost = null;
  }

  const wb = dgWeekBounds(now);
  const nameHash = (await rgSha256(name.toLowerCase())).slice(0, 20);
  const key = 'endless:w:' + wb.weekId + ':' + nameHash;
  let prev = null;
  try { prev = JSON.parse((await env.FEEDBACK_TF.get(key)) || 'null'); } catch (e) { prev = null; }
  let saved = false;
  const prevScore = prev ? Number(prev.score) || 0 : -1;
  const prevDist = prev ? Number(prev.distance) || 0 : -1;
  if (!prev || score > prevScore || (score === prevScore && distance > prevDist)) {
    const entry = { name, score, time, distance, coins, combo, passages, deaths, at: now, ghost: ghost || (prev && Array.isArray(prev.ghost) ? prev.ghost : null) };
    await env.FEEDBACK_TF.put(key, JSON.stringify(entry), { expirationTtl: EN_KEY_TTL });
    saved = true;
  }

  const { board, list } = await enBoardData(env, now);
  const idx = list.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
  const rank = idx >= 0 ? idx + 1 : null;
  return dgJson({ ok: true, saved, name, rank, score: saved ? score : prevScore, board });
}

/* ============================================================
   MINIGAME-VERWALTUNG (aktuelles Minispiel)
   ----------------------------------------------------------------------------
   GET  /minigame                     -> öffentlich: aktuelles Minispiel (aktuell/geplant)
   GET  /minigame?key=<mod-key>       -> Verwaltung: vollständiger Zustand + Spiele + Verlauf
   POST /minigame?key=<mod-key>       { action:"set", game:"dodge"|"runner", startAt?: ms, by? }
                                      { action:"reset" }
   KV: minigame:state:v1
   ============================================================ */
const MG_KEY = 'minigame:state:v1';
const MG_GAMES = [
  { id: 'dodge', name: 'Dodge-Training', kind: 'Ausweichen' },
  { id: 'runner', name: 'Pixel Runner', kind: 'Jump & Run' }
];

function mgDefaultState() {
  // Pixel Runner ist erst ab 22.12.2026 12:00 (Europe/Berlin) öffentlich spielbar; bis dahin bleibt Dodge-Training aktiv.
  return { version: 1, active: 'runner', prev: 'dodge', startAt: Date.parse('2026-12-22T12:00:00+01:00'), updatedAt: 0, updatedBy: null, history: [] };
}

function mgValidGame(id) {
  return MG_GAMES.some(g => g.id === id);
}

async function mgLoad(env) {
  let st = null;
  try { st = JSON.parse((await env.FEEDBACK_TF.get(MG_KEY)) || 'null'); } catch (e) { st = null; }
  const def = mgDefaultState();
  if (!st || typeof st !== 'object') return def;
  const out = Object.assign(def, st);
  if (!mgValidGame(out.active)) out.active = def.active;
  if (!mgValidGame(out.prev)) out.prev = def.prev;
  out.startAt = Number(out.startAt) || 0;
  out.updatedAt = Number(out.updatedAt) || 0;
  out.history = Array.isArray(out.history) ? out.history.slice(-20) : [];
  return out;
}

async function mgSave(env, st) {
  await env.FEEDBACK_TF.put(MG_KEY, JSON.stringify(st));
}

function mgCurrent(st, now) {
  return (st.startAt && now < st.startAt) ? (st.prev || 'dodge') : st.active;
}

async function handleMinigame(request, env, url) {
  if (!env.FEEDBACK_TF) return dgJson({ error: 'kv_missing' }, 500);
  const now = Date.now();
  const key = (url.searchParams.get('key') || '').trim();
  const isAdmin = !!env.MOD_KEY && key === env.MOD_KEY;

  if (request.method === 'GET') {
    const st = await mgLoad(env);
    const current = mgCurrent(st, now);
    if (!isAdmin) {
      return dgJson({ ok: true, current, active: st.active, prev: st.prev, startAt: st.startAt, serverNow: now, updatedAt: st.updatedAt });
    }
    return dgJson({ ok: true, current, state: st, games: MG_GAMES, serverNow: now });
  }

  if (request.method !== 'POST') return dgJson({ error: 'method_not_allowed' }, 405);
  if (!isAdmin) return dgJson({ error: 'unauthorized' }, 401);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return dgJson({ error: 'bad_body' }, 400);

  let st = await mgLoad(env);

  if (body.action === 'reset') {
    st = mgDefaultState();
    st.updatedAt = now;
    st.updatedBy = dgCleanName(body.by) || 'Mod';
    await mgSave(env, st);
    return dgJson({ ok: true, current: mgCurrent(st, now), state: st, games: MG_GAMES, serverNow: now });
  }

  if (body.action === 'set') {
    const game = String(body.game || '');
    if (!mgValidGame(game)) return dgJson({ error: 'bad_game' }, 400);
    const startAt = Math.max(0, Number(body.startAt) || 0);
    const before = mgCurrent(st, now);
    if (startAt > now) {
      if (st.startAt && now < st.startAt && st.prev) st.prev = st.prev; // laufende Planung: bisheriges aktuelles Spiel bleibt
      else st.prev = before;
      st.active = game;
      st.startAt = startAt;
    } else {
      st.prev = game;
      st.active = game;
      st.startAt = 0;
    }
    st.updatedAt = now;
    st.updatedBy = dgCleanName(body.by) || 'Mod';
    st.history = Array.isArray(st.history) ? st.history.slice(-19) : [];
    st.history.push({ game, startAt: st.startAt, at: now, by: st.updatedBy });
    await mgSave(env, st);
    return dgJson({ ok: true, current: mgCurrent(st, now), state: st, games: MG_GAMES, serverNow: now });
  }

  return dgJson({ error: 'bad_action' }, 400);
}

/* ============================================================
   PRIO & DISCORD-ANMELDUNG (per Reaktion)
   ----------------------------------------------------------------------------
   GET  /prio?key=<mod-key>[&sync=1]
        -> Spieler (Prio 0-10, Waffen, Anmeldezahlen) + aktuelle Anmelderunde
           (Discord-Reaktionen nur mit sync=1; ohne = nur KV lesen, kein Auto-Sync)
   POST /prio?key=<mod-key>  { action }
        action: "save"      { name, prio (0-10|null), weapons[<=3], by? }
        action: "remove"    { name }
        action: "sync"      Reaktionen auf der Anmelde-Nachricht jetzt einlesen
        action: "newRound"  aktuelle Runde abschliessen (zaehlt Anmeldungen),
                            neue Anmelde-Nachricht in den Kanal mit "anmeldung"
   KV: prio:state:v1 (dauerhaft; Spieler, Runde, Historie)
   ============================================================ */
const PRIO_KEY = 'prio:state:v1';
const PRIO_SIGNUP_EMOJI = '✅';
const PRIO_MAX_WEAPONS = 3;
const PRIO_SYNC_GAP_MS = 45 * 1000;
const PRIO_RB_GUILD = 'p9uAFij9ReO0BhIhHlVa8g';

function prioKey(name) {
  return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}
function prioCleanName(name) {
  return String(name || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 40);
}
function prioDefaultState() {
  return {
    version: 1,
    updatedAt: 0,
    players: {},
    signup: { round: 0, messageId: null, channelId: null, createdAt: 0, updatedAt: 0, syncedAt: 0, reactors: [], history: [] },
    lastSyncAt: 0
  };
}
async function prioLoad(env) {
  let st = null;
  try { const raw = await env.FEEDBACK_TF.get(PRIO_KEY); st = raw ? JSON.parse(raw) : null; } catch (e) { st = null; }
  const d = prioDefaultState();
  if (!st || typeof st !== 'object') st = d;
  st.players = (st.players && typeof st.players === 'object') ? st.players : {};
  const s = (st.signup && typeof st.signup === 'object') ? st.signup : {};
  st.signup = {
    round: Number(s.round) || 0,
    messageId: s.messageId || null,
    channelId: s.channelId || null,
    createdAt: Number(s.createdAt) || 0,
    updatedAt: Number(s.updatedAt) || 0,
    syncedAt: Number(s.syncedAt) || 0,
    reactors: Array.isArray(s.reactors) ? s.reactors.filter(r => r && r.name).map(r => ({ id: String(r.id || ''), name: prioCleanName(r.name) })) : [],
    history: Array.isArray(s.history) ? s.history.slice(0, 30).map(h => ({
      round: Number(h.round) || 0, closedAt: Number(h.closedAt) || 0,
      names: Array.isArray(h.names) ? h.names.map(prioCleanName).filter(Boolean) : []
    })) : []
  };
  st.lastSyncAt = Number(st.lastSyncAt) || 0;
  for (const [k, p] of Object.entries(st.players)) {
    if (!p || typeof p !== 'object') { delete st.players[k]; continue; }
    const nm = prioCleanName(p.name || k);
    if (!nm) { delete st.players[k]; continue; }
    p.name = nm;
    if (p.prio === null || p.prio === undefined || p.prio === '') p.prio = null;
    else {
      const n = Math.round(Number(p.prio));
      p.prio = Number.isFinite(n) ? Math.max(0, Math.min(10, n)) : null;
    }
    p.weapons = prioCleanWeapons(p.weapons, p.prio === undefined ? null : p.prio);
    p.updatedAt = Number(p.updatedAt) || 0;
    p.updatedBy = p.updatedBy || null;
    p.signupCount = Math.max(0, Number(p.signupCount) || 0);
    p.lastSignupAt = Number(p.lastSignupAt) || 0;
  }
  return st;
}
/** Waffenliste normalisieren: [{ name, prio }] (alte String-Listen erben die Spieler-Prio als Startwert). */
function prioCleanWeapons(list, fallback) {
  const out = []; const seen = new Set();
  (Array.isArray(list) ? list : []).slice(0, PRIO_MAX_WEAPONS).forEach(w => {
    let name = ''; let pr = null;
    if (w && typeof w === 'object') {
      name = String(w.name || '').trim().slice(0, 60);
      pr = (w.prio === null || w.prio === undefined || w.prio === '') ? null : Math.round(Number(w.prio));
    } else {
      name = String(w || '').trim().slice(0, 60);
      pr = (fallback === null || fallback === undefined || fallback === '') ? null : Math.round(Number(fallback));
    }
    if (!name) return;
    const k = name.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    if (pr !== null && (!Number.isFinite(pr) || pr < 0 || pr > 10)) pr = null;
    out.push({ name, prio: pr });
  });
  return out;
}

async function prioSave(env, st) {
  st.updatedAt = Date.now();
  await env.FEEDBACK_TF.put(PRIO_KEY, JSON.stringify(st));
  return st;
}
function prioPlayer(st, name, create) {
  const key = prioKey(name);
  if (!key) return null;
  if (!st.players[key]) {
    if (!create) return null;
    st.players[key] = { name: prioCleanName(name), prio: null, weapons: [], updatedAt: 0, updatedBy: null, signupCount: 0, lastSignupAt: 0, discordId: null };
  }
  return st.players[key];
}

async function prioDiscord(env, method, path, body) {
  if (!env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN fehlt');
  const res = await fetch(DISCORD_API + path, {
    method,
    headers: discordAuth(env),
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const msg = data && data.message ? data.message + ' (HTTP ' + res.status + ')' : 'HTTP ' + res.status;
    const err = new Error(msg); err.status = res.status; throw err;
  }
  return data;
}

/** Discord-Server des Bots (fuer Kanal-/Mitgliedersuche). */
async function prioDiscordGuildId(env) {
  if (env.DISCORD_GUILD_ID) return String(env.DISCORD_GUILD_ID);
  /* Zuerst den Server des Haupt-Zielkanals (DISCORD_CHANNEL_ID) verwenden -
     der Bot kann auf mehreren Servern sein, "erste Gilde" waere dann falsch. */
  const cached = await kvGet(env, 'prio:discordguild');
  if (env.DISCORD_CHANNEL_ID) {
    try {
      const ch = await prioDiscord(env, 'GET', '/channels/' + env.DISCORD_CHANNEL_ID);
      if (ch && ch.guild_id) {
        const id = String(ch.guild_id);
        if (!cached || cached.id !== id) await kvPut(env, 'prio:discordguild', { id, at: Date.now() }, 43200);
        return id;
      }
    } catch (e) { /* Fallback unten */ }
  }
  if (cached && cached.id && Date.now() - (cached.at || 0) < 12 * 3600000) return cached.id;
  try {
    const guilds = await prioDiscord(env, 'GET', '/users/@me/guilds');
    if (Array.isArray(guilds) && guilds.length) {
      const id = String(guilds[0].id);
      await kvPut(env, 'prio:discordguild', { id, at: Date.now() }, 43200);
      return id;
    }
  } catch (e) { /* egal */ }
  return null;
}

/** Kanal fuer die Anmelde-Nachricht: DISCORD_SIGNUP_CHANNEL_ID oder Kanal mit "anmeldung" im Namen. */
async function prioResolveSignupChannel(env) {
  if (env.DISCORD_SIGNUP_CHANNEL_ID) return String(env.DISCORD_SIGNUP_CHANNEL_ID);
  const cached = await kvGet(env, 'prio:signupchannel');
  if (cached && cached.id && Date.now() - (cached.at || 0) < 3600000) return cached.id;
  try {
    const guildId = await prioDiscordGuildId(env);
    if (guildId) {
      const channels = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/channels');
      const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
      const list = Array.isArray(channels) ? channels : [];
      const found = list.find(c => (c.type === 0 || c.type === 5) && /anmeldung|signup/.test(norm(c.name)));
      if (found) {
        await kvPut(env, 'prio:signupchannel', { id: found.id, at: Date.now() }, 3600);
        return found.id;
      }
    }
  } catch (e) { /* Fallback unten */ }
  return env.DISCORD_CHANNEL_ID || null;
}

function prioSignupPayload(round, reactors, closed) {
  const names = (reactors || []).map(r => r.name).filter(Boolean);
  const shown = names.slice(0, 30);
  const list = shown.length ? shown.join(', ') + (names.length > 30 ? ' … (+' + (names.length - 30) + ')' : '') : 'Noch niemand angemeldet.';
  const embed = {
    title: closed ? ('✅ ZvZ-Anmeldung · Runde ' + round + ' (abgeschlossen)') : ('✅ ZvZ-Anmeldung · Runde ' + round),
    color: closed ? 0x8c8c8c : 0xc4a1ff,
    description: closed
      ? ('Diese Anmelderunde ist abgeschlossen. **' + names.length + ' Anmeldung(en)** wurden gezählt.')
      : 'Reagiere mit **✅** auf diese Nachricht, um dich für das nächste ZvZ anzumelden.\nReaktion wieder entfernen = wieder abmelden.',
    footer: { text: 'The-Fallen · Anmeldung · Runde ' + round }
  };
  if (!closed) {
    embed.fields = [
      { name: 'Angemeldet (' + names.length + ')', value: (list || '-').slice(0, 1024), inline: false },
      { name: 'So gehts', value: '1. ✅ unten anklicken\n2. Fertig – dein Name erscheint in der Liste und zählt in der Prio-Übersicht im Moderator-Bereich.', inline: false }
    ];
  }
  return { allowed_mentions: { parse: [] }, embeds: [embed] };
}

async function prioPostSignupMessage(env, round) {
  const channelId = await prioResolveSignupChannel(env);
  if (!channelId) throw new Error('Kein Anmeldekanal gefunden (Kanal mit „anmeldung“ im Namen anlegen oder DISCORD_SIGNUP_CHANNEL_ID setzen).');
  const msg = await prioDiscord(env, 'POST', '/channels/' + channelId + '/messages', prioSignupPayload(round, [], false));
  if (!msg || !msg.id) throw new Error('Discord hat keine Nachrichten-ID zurückgegeben.');
  try { await prioDiscord(env, 'PUT', '/channels/' + channelId + '/messages/' + msg.id + '/reactions/' + encodeURIComponent(PRIO_SIGNUP_EMOJI) + '/@me'); } catch (e) { /* Reaktion optional */ }
  try { await prioDiscord(env, 'PUT', '/channels/' + channelId + '/pins/' + msg.id); } catch (e) { /* Anpinnen optional */ }
  return { channelId, messageId: msg.id };
}

async function prioReactionUsers(env, channelId, messageId) {
  const all = [];
  let after = null;
  for (let page = 0; page < 5; page++) {
    const q = '?limit=100' + (after ? '&after=' + encodeURIComponent(after) : '');
    const res = await fetch(DISCORD_API + '/channels/' + channelId + '/messages/' + messageId + '/reactions/' + encodeURIComponent(PRIO_SIGNUP_EMOJI) + q, { headers: discordAuth(env) });
    if (res.status === 404) return { missing: true, users: [] };
    if (!res.ok) throw new Error('Reaktionen konnten nicht gelesen werden (HTTP ' + res.status + ')');
    const arr = await res.json().catch(() => []);
    if (!Array.isArray(arr) || !arr.length) break;
    all.push(...arr);
    if (arr.length < 100) break;
    after = arr[arr.length - 1].id;
  }
  return { missing: false, users: all.filter(u => u && u.id && !u.bot) };
}

async function prioDiscordName(env, guildId, user) {
  const ck = 'prio:dname:' + guildId + ':' + user.id;
  const cached = await kvGet(env, ck);
  if (cached && cached.n) return cached.n;
  let name = '';
  try {
    const m = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/members/' + user.id);
    name = (m && (m.nick || (m.user && (m.user.global_name || m.user.username)))) || '';
  } catch (e) {
    name = user.global_name || user.username || '';
  }
  name = prioCleanName(name);
  if (name) await kvPut(env, ck, { n: name, at: Date.now() }, 604800);
  return name;
}

/** Albion-Gildennamen (Schreibweise) fuer die Zuordnung der Discord-Anzeigenamen. */
async function prioCanonicalNames(env) {
  const map = new Map();
  try {
    const gid = env.ALERT_GUILD || PRIO_RB_GUILD;
    const members = await guildMembers(env, gid);
    (members || []).forEach(m => { if (m && m.name) map.set(prioKey(m.name), m.name); });
  } catch (e) { /* ohne Gildenliste weiter */ }
  return map;
}

async function prioSyncSignups(env, st, opts) {
  opts = opts || {};
  const s = st.signup;
  if (!s || !s.messageId || !s.channelId || !env.DISCORD_TOKEN) return { ok: false, skipped: true, reason: 'no_signup' };
  const now = Date.now();
  if (!opts.force && s.syncedAt && now - s.syncedAt < PRIO_SYNC_GAP_MS) return { ok: true, skipped: true };

  const res = await prioReactionUsers(env, s.channelId, s.messageId);
  if (res.missing) return { ok: false, error: 'message_missing' };
  let guildId = null;
  try { const ch = await prioDiscord(env, 'GET', '/channels/' + s.channelId); guildId = ch && ch.guild_id; } catch (e) { /* egal */ }
  const canonical = await prioCanonicalNames(env);
  const reactors = [];
  const seen = new Set();
  for (const u of res.users) {
    if (!u || !u.id || seen.has(u.id)) continue;
    seen.add(u.id);
    let nm = guildId ? await prioDiscordName(env, guildId, u) : prioCleanName(u.global_name || u.username || '');
    if (!nm) nm = 'Discord-' + String(u.id).slice(-4);
    const canon = canonical.get(prioKey(nm));
    if (canon) nm = canon;
    reactors.push({ id: String(u.id), name: nm });
  }
  reactors.sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const before = (s.reactors || []).map(r => r.id + ':' + r.name.toLowerCase()).sort().join('|');
  const after = reactors.map(r => r.id + ':' + r.name.toLowerCase()).sort().join('|');
  const changed = before !== after;
  s.reactors = reactors;
  s.syncedAt = now;
  st.lastSyncAt = now;
  reactors.forEach(r => prioPlayer(st, r.name, true));
  if (changed) {
    s.updatedAt = now;
    try { await prioDiscord(env, 'PATCH', '/channels/' + s.channelId + '/messages/' + s.messageId, prioSignupPayload(s.round, reactors, false)); } catch (e) { /* Nachricht darf fehlen */ }
  }
  await prioSave(env, st);
  return { ok: true, changed, count: reactors.length };
}

/** Aktuelle Runde abschliessen: jeder Angemeldete bekommt +1 Anmeldung. */
async function prioFinalizeRound(env, st) {
  const s = st.signup;
  if (!s || !s.round) return;
  const now = Date.now();
  const names = (s.reactors || []).map(r => r.name).filter(Boolean);
  if (names.length) {
    s.history.unshift({ round: s.round, closedAt: now, names });
    s.history = s.history.slice(0, 30);
    for (const r of s.reactors || []) {
      const p = prioPlayer(st, r.name, true);
      if (!p) continue;
      p.signupCount = (Number(p.signupCount) || 0) + 1;
      p.lastSignupAt = now;
      if (r.id) p.discordId = r.id;
    }
  }
  if (s.channelId && s.messageId) {
    try { await prioDiscord(env, 'PATCH', '/channels/' + s.channelId + '/messages/' + s.messageId, prioSignupPayload(s.round, s.reactors || [], true)); } catch (e) { /* alte Nachricht egal */ }
  }
}

async function prioStartNewRound(env, st) {
  const s = st.signup;
  if (s.round && s.messageId) await prioFinalizeRound(env, st);
  const round = (Number(s.round) || 0) + 1;
  const posted = await prioPostSignupMessage(env, round);
  st.signup = Object.assign({}, st.signup, {
    round,
    messageId: posted.messageId,
    channelId: posted.channelId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    syncedAt: Date.now(),
    reactors: []
  });
  st.lastSyncAt = Date.now();
  await prioSave(env, st);
  return st.signup;
}

function prioPublic(st) {
  const reactors = st.signup.reactors || [];
  const inSignup = new Set(reactors.map(r => prioKey(r.name)));
  const players = Object.values(st.players).map(p => ({
    name: p.name,
    prio: p.prio === undefined ? null : p.prio,
    weapons: prioCleanWeapons(p.weapons || [], null),
    updatedAt: p.updatedAt || 0,
    updatedBy: p.updatedBy || null,
    signupCount: Number(p.signupCount) || 0,
    lastSignupAt: Number(p.lastSignupAt) || 0,
    inSignup: inSignup.has(prioKey(p.name))
  }));
  players.sort((a, b) => {
    const ap = a.prio === null ? -1 : a.prio;
    const bp = b.prio === null ? -1 : b.prio;
    if (bp !== ap) return bp - ap;
    return a.name.localeCompare(b.name, 'de');
  });
  return {
    ok: true,
    version: WORKER_VERSION,
    now: new Date().toISOString(),
    updatedAt: st.updatedAt || 0,
    players,
    signup: {
      round: st.signup.round || 0,
      messageId: st.signup.messageId || null,
      channelId: st.signup.channelId || null,
      createdAt: st.signup.createdAt || 0,
      updatedAt: st.signup.updatedAt || 0,
      syncedAt: st.signup.syncedAt || 0,
      reactors: reactors.map(r => r.name),
      count: reactors.length,
      history: (st.signup.history || []).map(h => ({ round: h.round, closedAt: h.closedAt, count: (h.names || []).length, names: h.names || [] }))
    }
  };
}

async function handlePrio(request, env, url) {
  if (!env.FEEDBACK_TF) return rosterJson({ error: 'kv_missing' }, 500);

  if (request.method === 'GET') {
    if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) return rosterJson({ error: 'unauthorized' }, 401);
    const st = await prioLoad(env);
    /* Reaktionen NUR auf ausdruecklichen Wunsch (sync=1) lesen - kein automatischer
       Discord-Abruf und kein Cron, damit die freie Worker-Version ungenutzt bleibt. */
    if (url.searchParams.get('sync') === '1' && st.signup && st.signup.messageId && env.DISCORD_TOKEN) {
      try { await prioSyncSignups(env, st, { force: true }); } catch (e) { /* Ansicht nicht blockieren */ }
    }
    return rosterJson(prioPublic(st));
  }

  if (request.method !== 'POST') return rosterJson({ error: 'method_not_allowed' }, 405);
  const body = await request.json().catch(() => null);
  const key = url.searchParams.get('key') || (body && body.key) || '';
  if (!env.MOD_KEY || key !== env.MOD_KEY) return rosterJson({ error: 'unauthorized' }, 401);
  if (!body || typeof body !== 'object') return rosterJson({ error: 'bad_body' }, 400);
  const action = String(body.action || '');
  const st = await prioLoad(env);

  if (action === 'save') {
    const name = prioCleanName(body.name);
    if (!name) return rosterJson({ error: 'name_missing' }, 400);
    let prio = body.prio;
    if (prio === null || prio === undefined || prio === '') prio = null;
    else {
      prio = Math.round(Number(prio));
      if (!Number.isFinite(prio) || prio < 0 || prio > 10) return rosterJson({ error: 'bad_prio', hint: 'Prio muss zwischen 0 und 10 liegen.' }, 400);
    }
    const weaponsRaw = Array.isArray(body.weapons) ? body.weapons : [];
    if (weaponsRaw.length > PRIO_MAX_WEAPONS) return rosterJson({ error: 'too_many_weapons', hint: 'Maximal ' + PRIO_MAX_WEAPONS + ' Waffen wählen.' }, 400);
    const weapons = prioCleanWeapons(weaponsRaw, null);
    for (const w of weaponsRaw) {
      if (w && typeof w === 'object' && w.prio !== null && w.prio !== undefined && w.prio !== '') {
        const wp = Math.round(Number(w.prio));
        if (!Number.isFinite(wp) || wp < 0 || wp > 10) return rosterJson({ error: 'bad_weapon_prio', hint: 'Prio je Waffe muss zwischen 0 und 10 liegen.' }, 400);
      }
    }
    const p = prioPlayer(st, name, true);
    p.prio = prio;
    p.weapons = weapons;
    p.updatedAt = Date.now();
    p.updatedBy = prioCleanName(body.by) || 'Mod';
    await prioSave(env, st);
    return rosterJson(prioPublic(st));
  }
  if (action === 'remove') {
    const k = prioKey(body.name);
    if (!k || !st.players[k]) return rosterJson({ error: 'not_found' }, 404);
    delete st.players[k];
    await prioSave(env, st);
    return rosterJson(prioPublic(st));
  }
  if (action === 'sync') {
    try {
      const r = await prioSyncSignups(env, st, { force: true });
      return rosterJson(Object.assign(prioPublic(st), { sync: r }));
    } catch (e) { return rosterJson({ error: 'sync_failed', hint: String(e && e.message || e) }, 502); }
  }
  if (action === 'newRound') {
    try {
      await prioStartNewRound(env, st);
      return rosterJson(Object.assign(prioPublic(st), { info: 'Neue Anmelde-Runde gestartet.' }));
    } catch (e) { return rosterJson({ error: 'signup_failed', hint: String(e && e.message || e) }, 502); }
  }
  return rosterJson({ error: 'unknown_action' }, 400);
}

/* ============================================================
   MANUELLE ZUTEILUNG (Website + Discord-Befehle)
   ----------------------------------------------------------------------------
   Overrides pro Event, Schluessel rb:manual:v1:<scope>:
     items: [{ player, pi, si, weapon }]  (pi/si = null -> manuell Bank)
   Sie gelten zusaetzlich zur finalen AlbionZvZ-Zuteilung (finalCompText
   legt sie darueber) und werden von /roster an die Seite geliefert.

   GET  /manual?event=<64-hex>&key=<mod-key>
   POST /manual?key=<mod-key> { action:"save"|"clear"|"syncDiscord", eventKey, items? }

   Discord-Befehle im Kanal mit "zuordnung" im Namen (oder DISCORD_ASSIGN_CHANNEL_ID),
   eine Zeile pro Befehl (nur Mods schreiben dort):
     Relgok = 1H Mace        -> erster freier Slot mit dieser Waffe
     Relgok = 1H Mace (2)    -> zweiter Slot mit dieser Waffe (erzwungen)
     Relgok = Bank           -> manuell auf die Bank
     Relgok = Auto           -> manuelle Regel fuer Relgok entfernen
   Gelesen wird NUR bei ausdruecklichem "Aus Discord uebernehmen" (kein Cron/Polling).
   ============================================================ */
const MANUAL_PREFIX = 'rb:manual:v1:';

function manualScopeFromToken(token) {
  return 'ev-' + String(token || '').trim().toLowerCase().slice(0, 24);
}
function manualKey(scope) { return MANUAL_PREFIX + scope; }
function manualNorm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim(); }

function manualCleanItems(list) {
  if (!Array.isArray(list)) return [];
  const out = []; const seen = new Set();
  for (const it of list.slice(0, 80)) {
    if (!it || typeof it !== 'object') continue;
    const player = prioCleanName(it.player);
    if (!player) continue;
    const k = player.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    let pi = null, si = null;
    const hasSlot = it.pi !== null && it.pi !== undefined && it.si !== null && it.si !== undefined;
    if (hasSlot) {
      pi = Math.round(Number(it.pi)); si = Math.round(Number(it.si));
      if (!Number.isInteger(pi) || !Number.isInteger(si) || pi < 0 || pi > 20 || si < 0 || si > 40) continue;
    }
    out.push({ player, pi, si, weapon: String(it.weapon || '').trim().slice(0, 60) });
  }
  return out;
}

async function manualLoad(env, scope) {
  const v = await kvGet(env, manualKey(scope));
  if (!v || typeof v !== 'object') return { items: [], discordLastId: null, at: 0 };
  return { items: manualCleanItems(v.items), discordLastId: v.discordLastId || null, at: Number(v.at) || 0 };
}
async function manualSave(env, scope, st) {
  st.at = Date.now();
  await kvPut(env, manualKey(scope), { items: st.items || [], discordLastId: st.discordLastId || null, at: st.at }, 30 * 86400);
  return st;
}

async function manualResolveChannel(env) {
  if (env.DISCORD_ASSIGN_CHANNEL_ID) return String(env.DISCORD_ASSIGN_CHANNEL_ID);
  const cached = await kvGet(env, 'manual:assignchannel');
  if (cached && cached.id && Date.now() - (cached.at || 0) < 3600000) return cached.id;
  try {
    const guildId = await prioDiscordGuildId(env);
    if (guildId) {
      const channels = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/channels');
      const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
      const found = (Array.isArray(channels) ? channels : []).find(c => (c.type === 0 || c.type === 5) && /zuordnung|zuteilung|assignment/.test(norm(c.name)));
      if (found) {
        await kvPut(env, 'manual:assignchannel', { id: found.id, at: Date.now() }, 3600);
        return found.id;
      }
    }
  } catch (e) { /* Fallback: kein Kanal */ }
  return null;
}

function manualSlotsFromMeta(meta) {
  const out = [];
  (meta.parties || []).forEach((pt, pi) => (pt.slots || []).forEach((sl, si) => {
    const weapons = sl.weapons || [];
    if (!weapons.length) return;
    out.push({ pi, si, weapons, party: pt.title || ('Party ' + (pi + 1)), current: sl.player || '' });
  }));
  return out;
}

function manualParseLine(raw) {
  const line = String(raw || '').replace(/\r/g, '').trim();
  if (!line || line.startsWith('//') || line.startsWith('#')) return null;
  const m = line.match(/^([^=<>→]+?)\s*(?:=|->|→|>)\s*(.+)$/);
  if (!m) return null;
  const player = prioCleanName(m[1].trim().replace(/^@+/, '').replace(/^\+/, '').trim());
  let rhs = m[2].trim();
  if (!player || !rhs) return null;
  let occ = 1;
  const om = rhs.match(/\s*\((\d+)\)\s*$/);
  if (om) { occ = Math.max(1, parseInt(om[1], 10)); rhs = rhs.slice(0, om.index).trim(); }
  const low = rhs.toLowerCase().replace(/\s+/g, ' ').trim();
  let type = 'assign';
  if (['bank', 'raus', 'bench', '-'].includes(low)) type = 'bench';
  else if (['auto', 'reset', 'zurueck', 'zurück', 'frei'].includes(low)) type = 'auto';
  return { raw: line, player, type, weapon: type === 'assign' ? rhs : '', occ };
}

function manualSlotMatches(slot, weapon) {
  const q = manualNorm(weapon);
  if (!q) return false;
  const ws = (slot.weapons || []).map(manualNorm);
  if (ws.some(w => w && (w === q || w.includes(q) || q.includes(w)))) return true;
  return manualNorm((slot.weapons || []).join(' ')).includes(q);
}

function manualApplyCommands(baseItems, commands, slots) {
  const low = s => String(s || '').trim().toLowerCase();
  let items = manualCleanItems(baseItems);
  const applied = []; const errors = [];
  const removePlayer = (list, player) => list.filter(x => low(x.player) !== low(player));
  for (const cmd of commands) {
    if (!cmd) continue;
    const name = cmd.player;
    if (cmd.type === 'auto') {
      items = removePlayer(items, name);
      applied.push('**' + name + '** → Auto (manuelle Regel entfernt)');
      continue;
    }
    if (cmd.type === 'bench') {
      items = removePlayer(items, name);
      items.push({ player: name, pi: null, si: null, weapon: '' });
      applied.push('**' + name + '** → Bank');
      continue;
    }
    const cands = slots.filter(sl => manualSlotMatches(sl, cmd.weapon));
    if (!cands.length) {
      errors.push('**' + cmd.raw + '**: Keine Waffe „' + cmd.weapon + '“ in der Event-Comp gefunden.');
      continue;
    }
    let chosen = null;
    if (cmd.occ > 1) {
      chosen = cands[Math.min(cmd.occ, cands.length) - 1] || null;
    } else {
      chosen = cands.find(sl => {
        const cur = low(sl.current);
        const manItem = items.find(x => x.pi === sl.pi && x.si === sl.si);
        const man = manItem ? low(manItem.player) : '';
        return (!cur || cur === low(name)) && (!man || man === low(name));
      }) || null;
    }
    if (!chosen) {
      errors.push('**' + cmd.raw + '**: Kein freier Slot mit „' + cmd.weapon + '“. Mit „' + name + ' = ' + cmd.weapon + ' (2)“ den 2. Slot erzwingen.');
      continue;
    }
    items = removePlayer(items, name).filter(x => !(x.pi === chosen.pi && x.si === chosen.si));
    items.push({ player: name, pi: chosen.pi, si: chosen.si, weapon: chosen.weapons[0] || cmd.weapon });
    applied.push('**' + name + '** → ' + chosen.party + ' · ' + chosen.weapons.join(' / '));
  }
  return { items: manualCleanItems(items), applied, errors };
}

async function manualSyncDiscord(env, token, st, meta) {
  const channelId = await manualResolveChannel(env);
  if (!channelId) throw new Error('Kein Zuordnungs-Kanal gefunden (Kanal mit „zuordnung“ im Namen anlegen oder DISCORD_ASSIGN_CHANNEL_ID setzen).');
  const url = st.discordLastId
    ? '/channels/' + channelId + '/messages?after=' + encodeURIComponent(st.discordLastId) + '&limit=100'
    : '/channels/' + channelId + '/messages?limit=50';
  const msgs = await prioDiscord(env, 'GET', url);
  const list = (Array.isArray(msgs) ? msgs : []).slice().sort((a, b) => {
    try { return BigInt(a.id) < BigInt(b.id) ? -1 : 1; } catch (e) { return String(a.id).localeCompare(String(b.id)); }
  });
  const commands = [];
  let lastId = st.discordLastId || null;
  for (const m of list) {
    if (!m || !m.id) continue;
    lastId = m.id;
    if (m.author && (m.author.bot || m.webhook_id)) continue;
    const lines = String(m.content || '').split(/\r?\n/);
    lines.forEach(line => { const c = manualParseLine(line); if (c) commands.push(c); });
  }
  const out = { applied: [], errors: [] };
  if (commands.length) {
    const slots = manualSlotsFromMeta(meta || {});
    const res = manualApplyCommands(st.items, commands, slots);
    st.items = res.items;
    out.applied = res.applied;
    out.errors = res.errors;
  }
  st.discordLastId = lastId;
  return { messages: list.length, commands: commands.length, applied: out.applied, errors: out.errors, channelId };
}

/** Nach manueller Aenderung: laeuft eine finale AlbionZvZ-Zuteilung, Nachricht sofort neu schreiben. */
async function manualReapplyFinal(env, token) {
  try {
    const scope = manualScopeFromToken(token);
    const prev = await kvGet(env, finalKey(env, scope));
    if (prev && prev.sig) return await syncOneFinal(env, token, true);
  } catch (e) { /* egal */ }
  return null;
}

async function handleManual(request, env, url) {
  if (!env.FEEDBACK_TF) return rosterJson({ error: 'kv_missing' }, 500);
  const urlToken = String(url.searchParams.get('eventKey') || url.searchParams.get('event') || '').trim().toLowerCase();

  if (request.method === 'GET') {
    if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) return rosterJson({ error: 'unauthorized' }, 401);
    if (!isEventToken(urlToken)) return rosterJson({ error: 'bad_event', hint: 'Token = die 64 Zeichen aus /e/...' }, 400);
    const st = await manualLoad(env, manualScopeFromToken(urlToken));
    return rosterJson({ ok: true, items: st.items, updatedAt: st.at || 0 });
  }

  if (request.method !== 'POST') return rosterJson({ error: 'method_not_allowed' }, 405);
  const body = await request.json().catch(() => null);
  const key = url.searchParams.get('key') || (body && body.key) || '';
  if (!env.MOD_KEY || key !== env.MOD_KEY) return rosterJson({ error: 'unauthorized' }, 401);
  if (!body || typeof body !== 'object') return rosterJson({ error: 'bad_body' }, 400);
  const token = String(body.eventKey || body.event || urlToken || '').trim().toLowerCase();
  if (!isEventToken(token)) return rosterJson({ error: 'bad_event', hint: '64-stelliger Event-Token nötig.' }, 400);
  const scope = manualScopeFromToken(token);
  const st = await manualLoad(env, scope);
  const action = String(body.action || '');

  if (action === 'save') {
    st.items = manualCleanItems(body.items);
    await manualSave(env, scope, st);
    const fs = await manualReapplyFinal(env, token);
    return rosterJson({ ok: true, items: st.items, finalSync: fs ? { updated: !!fs.updated, skipped: fs.skipped || null } : null });
  }
  if (action === 'clear') {
    st.items = [];
    await manualSave(env, scope, st);
    const fs = await manualReapplyFinal(env, token);
    return rosterJson({ ok: true, items: [], finalSync: fs ? { updated: !!fs.updated, skipped: fs.skipped || null } : null });
  }
  if (action === 'syncDiscord') {
    let meta = null;
    try { meta = await loadEventMeta(token); }
    catch (e) { return rosterJson({ error: 'event_unreachable', hint: String(e && e.message || e) }, 502); }
    try {
      const out = await manualSyncDiscord(env, token, st, meta);
      await manualSave(env, scope, st);
      let fs = null;
      try { fs = await manualReapplyFinal(env, token); } catch (e) { fs = null; }
      return rosterJson({
        ok: true, items: st.items, messages: out.messages, commands: out.commands,
        applied: out.applied, errors: out.errors,
        finalSync: fs ? { updated: !!fs.updated, skipped: fs.skipped || null } : null
      });
    } catch (e) {
      return rosterJson({ error: 'discord_sync_failed', hint: String(e && e.message || e) }, 502);
    }
  }
  return rosterJson({ error: 'unknown_action' }, 400);
}

/* ============================================================
   DISCORD-INTERAKTIONEN (Comp-Nachricht: Rollen-Dropdown)
   ----------------------------------------------------------------------------
   POST /discord/interactions
   - Signaturpruefung mit Ed25519 (X-Signature-Ed25519 / X-Signature-Timestamp)
     gegen Worker-Variable DISCORD_PUBLIC_KEY (Public Key aus dem Developer Portal).
   - PING (type 1) -> { type: 1 } (fuer den Interactions-Endpoint-Test).
   - Select-Menue "tf_signup" auf der Comp-Nachricht:
       User waehlt Rolle/Waffe -> Eintrag in rb:dsignup:<scope>, erscheint in der
       Comp-Nachricht (Text) und als Spieler im Roster (/roster). Zaehlt beim
       ersten Eintrag je Event als Anmeldung (prio signupCount +1).
       Option "__out__" entfernt den Eintrag.
   ============================================================ */
function interactionJson(obj, status) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json' } });
}
function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}
async function discordVerifyRequest(request, env, rawBody) {
  const sig = request.headers.get('X-Signature-Ed25519') || '';
  const ts = request.headers.get('X-Signature-Timestamp') || '';
  const pub = String(env.DISCORD_PUBLIC_KEY || '');
  if (!/^[0-9a-fA-F]{128}$/.test(sig) || !ts || !/^[0-9a-fA-F]{64}$/.test(pub)) return false;
  try {
    const key = await crypto.subtle.importKey('raw', hexToBytes(pub), { name: 'Ed25519' }, false, ['verify']);
    return await crypto.subtle.verify('Ed25519', key, hexToBytes(sig), new TextEncoder().encode(ts + rawBody));
  } catch (e) { return false; }
}
function scheduleCompRefresh(env, scope, token, ctx) {
  const job = (async () => {
    try {
      const base = await kvGet(env, 'rb:compcontent:' + scope);
      if (!base || typeof base !== 'string' || !base.trim()) return;
      await upsertCompMessage(env, scope, base, { token: token || null });
    } catch (e) { /* naechster Sync korrigiert */ }
  })();
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(job);
}
async function handleSignupComponent(body, env, ctx) {
  const data = body.data || {};
  const user = (body.member && body.member.user) || body.user || {};
  const userId = String(user.id || '');
  const reply = content => interactionJson({ type: 4, data: { content: String(content).slice(0, 1900), flags: 64 } });
  if (!userId) return reply('Kein Benutzer erkannt.');
  if (data.custom_id !== 'tf_signup') return reply('Unbekannte Aktion.');
  const value = String((data.values && data.values[0]) || '');
  const msgId = (body.message && body.message.id) || '';
  const map = msgId ? await kvGet(env, 'rb:compmap:' + msgId) : null;
  if (!map || !map.scope) return reply('Diese Anmeldung ist nicht mehr aktiv – bitte die aktuelle Comp-Nachricht nutzen.');
  const scope = map.scope;
  const state = (await kvGet(env, 'rb:dsignup:' + scope)) || { scope, users: {}, ever: {}, updatedAt: 0 };
  if (!state.users || typeof state.users !== 'object') state.users = {};
  if (!state.ever || typeof state.ever !== 'object') state.ever = {};
  const display = prioCleanName((body.member && body.member.nick) || user.global_name || user.username || '') || ('Discord-' + userId.slice(-4));

  if (value === '__out__') {
    const had = !!state.users[userId];
    if (had) { delete state.users[userId]; state.updatedAt = Date.now(); await kvPut(env, 'rb:dsignup:' + scope, state, 30 * 86400); }
    scheduleCompRefresh(env, scope, map.token, ctx);
    return reply(had ? '❌ Deine Discord-Anmeldung für dieses Event wurde entfernt.' : 'Du warst für dieses Event nicht eingetragen.');
  }

  const prev = state.users[userId];
  state.users[userId] = { name: display, value: value.slice(0, 60), at: Date.now() };
  state.updatedAt = Date.now();
  if (!state.ever[userId]) {
    try {
      const pst = await prioLoad(env);
      const p = prioPlayer(pst, display, true);
      if (p) {
        p.signupCount = (Number(p.signupCount) || 0) + 1;
        p.lastSignupAt = Date.now();
        state.ever[userId] = Date.now();
        await prioSave(env, pst);
      }
    } catch (e) { /* Prio-Zaehler ist optional */ }
  }
  await kvPut(env, 'rb:dsignup:' + scope, state, 30 * 86400);
  scheduleCompRefresh(env, scope, map.token, ctx);
  return reply('✅ ' + (prev ? 'Geändert' : 'Angemeldet') + ': **' + display + '** · Rolle/Waffe: **' + value + '**\nDeine Auswahl steht jetzt in der Comp-Nachricht. Ändern: einfach neu wählen · Abmelden: „❌ Abmelden / Eintrag entfernen“.');
}
/* Rollen-/Ping-Menue (Select "tf_ping" in 🎭・rollen): Auswahl = Rolle sofort an/aus. */
async function handlePingSelect(body, env) {
  const data = body.data || {};
  const reply = content => interactionJson({ type: 4, data: { content: String(content).slice(0, 1900), flags: 64 } });
  const code = String((data.values && data.values[0]) || '');
  const user = (body.member && body.member.user) || body.user || {};
  const userId = String(user.id || '');
  const guildId = String(body.guild_id || '');
  const memberRoles = (body.member && Array.isArray(body.member.roles)) ? body.member.roles.map(String) : [];
  if (!userId || !guildId) return reply('Das funktioniert nur auf dem Server.');
  if (!code) return reply('Keine Auswahl erkannt – bitte nochmal wählen.');
  if (!env.DISCORD_TOKEN) return reply('Bot ist gerade nicht mit Discord verbunden – bitte später nochmal.');
  let state = await kvGet(env, ROLE_ROLE_KEY);
  let map = state && Array.isArray(state.mapping) ? state.mapping.find(m => m.code === code) : null;
  if (!map) {
    try { state = await roleFindSetup(env, true); map = (state.mapping || []).find(m => m.code === code); }
    catch (e) { return reply('Rollen sind noch nicht eingerichtet – bitte die Leitung ansprechen.'); }
  }
  if (!map || !map.roleId) return reply('Diese Rolle gibt es gerade nicht – bitte die Leitung ansprechen.');
  const isOwner = state && state.ownerId && String(state.ownerId) === userId;
  if (map.group !== 'ping' && !isOwner) {
    const allowIds = new Set(((state && state.allow) || []).map(a => String(a.id)));
    if (!memberRoles.some(rid => allowIds.has(rid))) {
      return reply('Rollen-Tags (DPS, Tank, Heal, Support, Fill) gibt es ab Rekrut oder Mitglied – hol dir zuerst deine Mitgliedsrolle.\nDie Content-Pings (ZvZ, Faction, Mists, Dungeons, Smallscale, Events) kannst du schon jetzt wählen.');
    }
  }
  const has = memberRoles.includes(String(map.roleId));
  try {
    if (has) await prioDiscord(env, 'DELETE', '/guilds/' + guildId + '/members/' + userId + '/roles/' + map.roleId);
    else await prioDiscord(env, 'PUT', '/guilds/' + guildId + '/members/' + userId + '/roles/' + map.roleId);
  } catch (e) {
    return reply('Rolle konnte nicht geändert werden: ' + String(e && e.message || e).slice(0, 180)
      + '\n(Falls es weiter scheitert: Bot-Rolle muss in Discord über der Rolle liegen.)');
  }
  if (has) return reply('➖ **' + map.label + '** entfernt – du wirst dafür nicht mehr gepingt.');
  if (map.group === 'ping') return reply('➕ **' + map.label + '** aktiviert – du wirst ab jetzt bei diesem Content gepingt.\nAbmelden: im Menü nochmal auswählen.');
  return reply('➕ **' + map.label + '** aktiviert – dein Rollen-Tag ist gesetzt.\nEntfernen: im Menü nochmal auswählen.');
}

/* Slash-Befehl /lfg -> Modal -> Post im Forum 🏰・content-suche (mit Tag).
   Die Optionen hier und die Tags des Forums in discord-setup.config.mjs
   (content-suche.tags) muessen namensgleich sein: der Worker sucht den Tag
   ueber den Namen (label) bzw. den Schluessel (key). */
const LFG_TAGS = [
  { key: 'mists', label: 'Mists', emoji: '🌫️' },
  { key: 'dungeons', label: 'Dungeons', emoji: '🕳️' },
  { key: 'faction', label: 'Faction', emoji: '🏰' },
  { key: 'smallscale', label: 'Smallscale', emoji: '🗡️' },
  { key: 'zvz', label: 'ZvZ', emoji: '📣' },
  { key: 'albionjournal', label: 'Albion Journal', emoji: '📔' },
  { key: 'sonstiges', label: 'Sonstiges', emoji: '✨' }
];
const LFG_CHANNEL_CACHE = 'tf:lfgchannel';
const LFG_COOLDOWN_MS = 60 * 1000;
/* Content-Typ -> Ping-Rolle (Rollenname wie im Discord-Setup, ohne Emoji/Sonderzeichen) */
const LFG_PING_SLUGS = {
  mists: 'mistsping', dungeons: 'dungeonping', faction: 'factionping',
  smallscale: 'smallscaleping', zvz: 'zvzping', albionjournal: 'albionjournalping'
};
const LFG_ROLES_CACHE = 'tf:lfgroles';
const LFG_WEBHOOK_KEY = 'tf:lfgwebhook';

/** Ping-Rolle zum Content-Typ (fuer @Rolle im Post). */
async function lfgPingRole(env, guildId, tagKey) {
  const slug = LFG_PING_SLUGS[tagKey];
  if (!slug || !guildId) return null;
  let roles = null;
  const cache = await kvGet(env, LFG_ROLES_CACHE);
  if (cache && cache.guildId === guildId && Date.now() - (cache.at || 0) < 6 * 3600000 && Array.isArray(cache.roles)) roles = cache.roles;
  if (!roles) {
    const list = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/roles');
    roles = (Array.isArray(list) ? list : []).filter(r => r && r.name).map(r => ({ id: r.id, name: r.name }));
    await kvPut(env, LFG_ROLES_CACHE, { guildId, roles, at: Date.now() }, 6 * 3600);
  }
  const found = roles.find(r => roleSlug(r.name) === slug);
  return found ? found.id : null;
}

function lfgSafeUsername(name) {
  let n = String(name || '').replace(/[*_`~|>\\<]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!n) n = 'Spieler';
  if (/^(discord|clyde|everyone|here)$/i.test(n)) n = n + '.';
  return n;
}

/** Webhook fuer das Forum (einmal anlegen, in KV merken). */
async function lfgWebhook(env, channelId, recreate) {
  const cached = await kvGet(env, LFG_WEBHOOK_KEY);
  if (!recreate && cached && cached.id && cached.token && cached.channelId === channelId) return cached;
  const wh = await prioDiscord(env, 'POST', '/channels/' + channelId + '/webhooks', { name: 'The-Fallen LFG' });
  if (!wh || !wh.id || !wh.token) throw new Error('Webhook konnte nicht angelegt werden.');
  const rec = { id: wh.id, token: wh.token, channelId, at: Date.now() };
  await kvPut(env, LFG_WEBHOOK_KEY, rec, 365 * 86400);
  return rec;
}

/** Post ueber Webhook: erscheint mit Name/Avatar des Spielers statt als Bot. */
async function lfgPostWebhook(env, channelId, payload, allowed) {
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    let wh;
    try { wh = await lfgWebhook(env, channelId, attempt === 1); }
    catch (e) { lastErr = e; break; }
    const body = Object.assign({}, payload, { allowed_mentions: allowed || { parse: [] } });
    const res = await fetch(DISCORD_API + '/webhooks/' + wh.id + '/' + wh.token + '?wait=true', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (res.ok && data && (data.channel_id || data.id)) return data;
    lastErr = new Error('Webhook HTTP ' + res.status + (data && data.message ? ' – ' + data.message : ''));
    if (res.status === 404) { try { await kvDelete(env, LFG_WEBHOOK_KEY); } catch (e) { /* egal */ } continue; }
    break;
  }
  throw lastErr || new Error('Webhook fehlgeschlagen');
}

function lfgModal() {
  /* Aktuelles Modal-Format (Components V2): jede Eingabe steckt in einer
     LABEL-Komponente (Typ 18) - Action Rows mit Text-Inputs in Modals sind
     veraltet und werden von Discord abgelehnt. */
  return {
    type: 9,
    data: {
      custom_id: 'tf_lfg_modal',
      title: 'Gruppe suchen · /lfg',
      components: [
        {
          type: 18,
          label: 'Content-Typ',
          description: 'Wofür suchst du Leute?',
          component: {
            type: 3, custom_id: 'kind', placeholder: 'Content-Typ wählen',
            min_values: 1, max_values: 1, required: true,
            options: LFG_TAGS.map(t => ({ label: t.emoji + ' ' + t.label, value: t.key }))
          }
        },
        {
          type: 18,
          label: 'Titel',
          component: {
            type: 4, custom_id: 'title', style: 1, required: true, max_length: 100,
            placeholder: 'z. B. T8 Mists – suche Heal'
          }
        },
        {
          type: 18,
          label: 'Beschreibung',
          component: {
            type: 4, custom_id: 'desc', style: 2, required: true, max_length: 1000,
            placeholder: 'Was, wann, wie viele, mit Voice?'
          }
        }
      ]
    }
  };
}

function lfgReply(content) {
  return interactionJson({ type: 4, data: { content: String(content).slice(0, 1900), flags: 64 } });
}

async function lfgResolveChannel(env, guildId) {
  const cached = await kvGet(env, LFG_CHANNEL_CACHE);
  if (cached && cached.id && Date.now() - (cached.at || 0) < 86400000) return cached.id;
  if (!guildId) return null;
  const channels = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/channels');
  const found = (Array.isArray(channels) ? channels : []).find(c => c.type === 15 && /contentsuche|contentfinden|lfg/.test(roleSlug(c.name)));
  if (!found) return null;
  await kvPut(env, LFG_CHANNEL_CACHE, { id: found.id, at: Date.now() }, 86400);
  return found.id;
}

async function handleLfgModal(body, env) {
  const rows = (body.data && Array.isArray(body.data.components)) ? body.data.components : [];
  const vals = {};
  const take = (c) => {
    if (!c || typeof c !== 'object' || !c.custom_id) return;
    if (Array.isArray(c.values) && c.values.length) vals[c.custom_id] = String(c.values[0]);
    else if (c.value !== undefined && c.value !== null) vals[c.custom_id] = String(c.value);
  };
  rows.forEach(row => {
    if (!row || typeof row !== 'object') return;
    if (row.component) take(row.component);                                    // Label (Typ 18, aktuelle Form)
    if (row.custom_id) take(row);                                             // flache Komponente
    (Array.isArray(row.components) ? row.components : []).forEach(take);      // Action Row (aeltere Form)
  });
  const user = (body.member && body.member.user) || body.user || {};
  const userId = String(user.id || '');
  const guildId = String(body.guild_id || '');
  const tag = LFG_TAGS.find(t => t.key === vals.kind);
  const title = String(vals.title || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const desc = String(vals.desc || '').trim().slice(0, 1000);
  if (!tag) return lfgReply('Bitte einen Content-Typ wählen.');
  if (!title || !desc) return lfgReply('Titel und Beschreibung fehlen.');
  if (!env.DISCORD_TOKEN) return lfgReply('Bot ist gerade nicht mit Discord verbunden – bitte später nochmal.');
  const cool = userId ? await kvGet(env, 'tf:lfg:cool:' + userId) : null;
  if (cool && cool.at && Date.now() - cool.at < LFG_COOLDOWN_MS) return lfgReply('Kurz warten – du hast gerade erst einen Post erstellt (1 Minute Abstand).');
  let channelId = null;
  try { channelId = await lfgResolveChannel(env, guildId); } catch (e) { channelId = null; }
  if (!channelId) return lfgReply('Kein Forum „content-suche“ gefunden – bitte die Leitung ansprechen.');
  let tagId = null;
  try {
    const ch = await prioDiscord(env, 'GET', '/channels/' + channelId);
    const tags = Array.isArray(ch && ch.available_tags) ? ch.available_tags : [];
    const match = tags.find(t => roleSlug(t.name) === roleSlug(tag.label) || roleSlug(t.name) === roleSlug(tag.key));
    if (match) tagId = match.id;
  } catch (e) { tagId = null; }
  let pingRoleId = null;
  try { pingRoleId = await lfgPingRole(env, guildId, tag.key); } catch (e) { pingRoleId = null; }
  const nickRaw = (body.member && body.member.nick) || user.global_name || user.username || '';
  const nick = lfgSafeUsername(nickRaw);
  const avatar = user.avatar ? ('https://cdn.discordapp.com/avatars/' + userId + '/' + user.avatar + '.png?size=64') : undefined;
  const pingPrefix = pingRoleId ? '<@&' + pingRoleId + '> ' : '';
  const allowed = { parse: [], roles: pingRoleId ? [pingRoleId] : [] };

  /* 1. Weg: Webhook - der Post erscheint mit Name/Avatar des Spielers (nicht als Bot). */
  let threadId = null;
  let lastErr = null;
  try {
    const wh = await lfgPostWebhook(env, channelId, {
      thread_name: title,
      content: (pingPrefix + desc).slice(0, 1900),
      username: nick,
      avatar_url: avatar,
      applied_tags: tagId ? [tagId] : undefined
    }, allowed);
    threadId = wh.channel_id || null;
  } catch (e) { lastErr = e; }

  /* 2. Weg (Fallback, falls Webhook nicht klappt): Post als Bot. */
  if (!threadId) {
    const content = (pingPrefix + desc + '\n\n— gesucht von **' + nick + '** · /lfg').slice(0, 1900);
    const payload = { name: title, message: { content }, auto_archive_duration: 10080, allowed_mentions: allowed };
    if (tagId) payload.applied_tags = [tagId];
    try {
      const thread = await prioDiscord(env, 'POST', '/channels/' + channelId + '/threads', payload);
      threadId = thread.id || null;
    } catch (e) { lastErr = e; }
  }
  if (!threadId) return lfgReply('Post konnte nicht erstellt werden: ' + String(lastErr && lastErr.message || lastErr || '').slice(0, 180));
  if (userId) await kvPut(env, 'tf:lfg:cool:' + userId, { at: Date.now() }, 300);
  return lfgReply('✅ Dein Post ist online: <#' + threadId + '>' + (tagId ? ' · Tag: ' + tag.emoji + ' ' + tag.label : '') + (pingRoleId ? ' · Ping: <@&' + pingRoleId + '>' : ''));
}

async function handleDiscordInteractions(request, env, ctx) {
  if (request.method !== 'POST') return interactionJson({ error: 'method_not_allowed' }, 405);
  const raw = await request.text();
  if (!env.DISCORD_PUBLIC_KEY) {
    return interactionJson({ error: 'interactions_not_configured', hint: 'Worker-Variable DISCORD_PUBLIC_KEY (Public Key des Bots) setzen.' }, 503);
  }
  const ok = await discordVerifyRequest(request, env, raw);
  if (!ok) return interactionJson({ error: 'invalid_signature' }, 401);
  let body = null;
  try { body = JSON.parse(raw); } catch (e) { return interactionJson({ error: 'bad_json' }, 400); }
  if (body.type === 1) return interactionJson({ type: 1 });
  if (body.type === 2) {
    try {
      const name = String((body.data && body.data.name) || '');
      if (name === 'lfg') return interactionJson(lfgModal());
      return lfgReply('Diesen Befehl kennt der Worker nicht.');
    } catch (e) { return lfgReply('Befehl fehlgeschlagen – bitte erneut versuchen.'); }
  }
  if (body.type === 5) {
    try {
      const cid = String((body.data && body.data.custom_id) || '');
      if (cid === 'tf_lfg_modal') return await handleLfgModal(body, env);
      return lfgReply('Unbekanntes Formular.');
    } catch (e) { return lfgReply('Fehler beim Erstellen – bitte erneut versuchen.'); }
  }
  if (body.type === 3) {
    const cid = String((body.data && body.data.custom_id) || '');
    try {
      if (cid === 'tf_ping') return await handlePingSelect(body, env);
      return await handleSignupComponent(body, env, ctx);
    } catch (e) { return lfgReply('Fehler beim Speichern – bitte erneut versuchen.'); }
  }
  return interactionJson({ type: 4, data: { content: 'Diese Aktion wird nicht unterstützt.', flags: 64 } });
}

/* ============================================================
   ROLLEN & CONTENT-PINGS (Kanal 🎭・rollen)
   ----------------------------------------------------------------------------
   Nachricht mit Setup-Marke "rollen" (Footer), Reaktionen und Select-Menue
   "tf_ping":
     Rollen-Tags:  ⚔️ DPS · 🛡️ Tank · ❤️ Heal · 🔮 Support · 🧩 Fill
     Content-Pings: 📣 ZvZ · 🏰 Faction · 🌫️ Mists · 🕳️ Dungeons · 🗡️ Smallscale · 🎉 Events · 📔 Albion Journal
   Rollen-Tags gibt es NUR fuer Mitglieder mit Rekrut, Mitglied, Gefallener
   (alt: Veteran) oder Gildenleitung; Content-Pings darf jedes Mitglied waehlen.
   - Menue (tf_ping): sofort an/aus direkt in der Interaktion (kein Cron).
   - Reaktionen: Abgleich ueber Cron (nur wenn enabled) oder Knopf "sync".
   Entzogen werden nur Rollen, die per Reaktion vergeben wurden (KV granted) -
   manuell oder per Menue vergebene Rollen bleiben unberuehrt.
   Admin: GET/POST /roles?key=<mod-key>  { action:"sync"|"enable"|"disable" }
   ============================================================ */
const ROLE_ROLE_KEY = 'rb:roleroles:v1';
const ROLE_DEFS_VERSION = 3;   // erhoehen, wenn sich ROLE_ASSIGN_DEFS aendert -> Mapping wird neu gebaut
const ROLE_ASSIGN_DEFS = [
  { code: 'dps', emoji: '⚔️', keys: ['dps', 'rolledps'], label: 'DPS', group: 'role' },
  { code: 'tank', emoji: '🛡️', keys: ['tank'], label: 'Tank', group: 'role' },
  { code: 'heal', emoji: '❤️', keys: ['heal', 'healer'], label: 'Heal', group: 'role' },
  { code: 'support', emoji: '🔮', keys: ['support'], label: 'Support', group: 'role' },
  { code: 'fill', emoji: '🧩', keys: ['fill', 'flex'], label: 'Fill', group: 'role' },
  { code: 'zvz', emoji: '📣', keys: ['zvzping'], label: 'ZvZ-Ping', group: 'ping' },
  { code: 'faction', emoji: '🏰', keys: ['factionping'], label: 'Faction-Ping', group: 'ping' },
  { code: 'mists', emoji: '🌫️', keys: ['mistsping'], label: 'Mists-Ping', group: 'ping' },
  { code: 'dungeons', emoji: '🕳️', keys: ['dungeonping'], label: 'Dungeon-Ping', group: 'ping' },
  { code: 'smallscale', emoji: '🗡️', keys: ['smallscaleping'], label: 'Smallscale-Ping', group: 'ping' },
  { code: 'events', emoji: '🎉', keys: ['eventping'], label: 'Event-Ping', group: 'ping' },
  { code: 'journal', emoji: '📔', keys: ['albionjournalping', 'journalping'], label: 'Albion-Journal-Ping', group: 'ping' }
];
const ROLE_ALLOW_KEYS = ['rekrut', 'mitglied', 'gefallener', 'veteran', 'gildenleitung'];

function roleSlug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }

async function roleReactionUsers(env, channelId, messageId, emoji) {
  /* Emoji-Varianten: mit/ohne Variation Selector (U+FE0F) - Discord normalisiert manche Emojis. */
  const plain = String(emoji || '').replace(/\uFE0F/g, '');
  const variants = Array.from(new Set([String(emoji || ''), plain, plain ? plain + '\uFE0F' : ''])).filter(Boolean);
  for (const em of variants) {
    const all = [];
    let after = null;
    let failed = false;
    for (let page = 0; page < 3; page++) {
      const q = '?limit=100' + (after ? '&after=' + encodeURIComponent(after) : '');
      const res = await fetch(DISCORD_API + '/channels/' + channelId + '/messages/' + messageId + '/reactions/' + encodeURIComponent(em) + q, { headers: discordAuth(env) });
      if (res.status === 404) { failed = true; break; }
      if (!res.ok) { failed = true; break; }
      const arr = await res.json().catch(() => []);
      if (!Array.isArray(arr) || !arr.length) break;
      all.push(...arr);
      if (arr.length < 100) break;
      after = arr[arr.length - 1].id;
    }
    if (!failed && all.length) return all.filter(u => u && u.id && !u.bot);
  }
  return [];
}

async function roleFindSetup(env, force) {
  const cached = await kvGet(env, ROLE_ROLE_KEY);
  if (!force && cached && cached.guildId && cached.channelId && cached.messageId
      && Array.isArray(cached.mapping) && cached.mapping.length
      && cached.defsVersion === ROLE_DEFS_VERSION) return cached;
  let guildId = (cached && cached.guildId) || null;
  guildId = guildId || await prioDiscordGuildId(env);
  if (!guildId) throw new Error('Discord-Server nicht gefunden.');
  const roles = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/roles');
  const bySlug = new Map((roles || []).map(r => [roleSlug(r.name), r]));
  const mapping = [];
  ROLE_ASSIGN_DEFS.forEach(def => {
    let role = null;
    for (const k of def.keys) { if (bySlug.has(k)) { role = bySlug.get(k); break; } }
    if (role) mapping.push({ code: def.code, emoji: def.emoji, label: def.label, group: def.group || 'role', roleId: role.id, roleName: role.name });
  });
  if (!mapping.length) throw new Error('Keine Selbst-Rollen (DPS/Tank/Heal/Support/Fill) gefunden – Discord-Setup ausführen.');
  const allow = (roles || []).filter(r => ROLE_ALLOW_KEYS.includes(roleSlug(r.name))).map(r => ({ id: r.id, name: r.name }));
  if (!allow.length) throw new Error('Keine Freigabe-Rollen (Rekrut, Mitglied, Gefallener, Gildenleitung) gefunden – Discord-Setup ausführen.');
  let channelId = (cached && cached.channelId) || env.DISCORD_ROLE_CHANNEL_ID || null;
  if (!channelId) {
    const channels = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/channels');
    const ch = (Array.isArray(channels) ? channels : []).find(c => (c.type === 0 || c.type === 5) && /rollen|roles/.test(roleSlug(c.name)));
    if (ch) channelId = ch.id;
  }
  if (!channelId) throw new Error('Kein Rollen-Kanal gefunden (Kanal mit „rollen“ im Namen oder DISCORD_ROLE_CHANNEL_ID).');
  let messageId = (cached && cached.messageId) || null;
  if (!messageId) {
    const msgs = await prioDiscord(env, 'GET', '/channels/' + channelId + '/messages?limit=50');
    const found = (Array.isArray(msgs) ? msgs : []).find(m => m && m.author && m.author.bot
      && (m.embeds || []).some(e => /Setup-Marke:\s*rollen/i.test((e.footer && e.footer.text) || '')));
    if (found) messageId = found.id;
  }
  if (!messageId) throw new Error('Rollen-Nachricht nicht gefunden – Discord-Setup mit Pin „rollen“ ausführen.');
  let ownerId = (cached && cached.ownerId) || null;
  try { const g = await prioDiscord(env, 'GET', '/guilds/' + guildId); ownerId = (g && g.owner_id) || ownerId; } catch (e) { /* egal */ }
  const prev = cached || {};
  const state = Object.assign({}, prev, {
    guildId, channelId, messageId, mapping, allow, ownerId,
    defsVersion: ROLE_DEFS_VERSION,
    enabled: prev.enabled !== false
  });
  await kvPut(env, ROLE_ROLE_KEY, state, 30 * 86400);
  return state;
}

async function roleGuildMembers(env, guildId) {
  const map = new Map();
  try {
    const arr = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/members?limit=1000');
    (Array.isArray(arr) ? arr : []).forEach(m => map.set(String((m && m.user && m.user.id) || (m && m.id) || ''), m));
  } catch (e) { /* GUILD_MEMBERS-Intent evtl. nicht aktiv -> Einzelabfrage unten */ }
  return map;
}

async function roleGetMember(env, guildId, members, uid) {
  if (members.has(uid) && members.get(uid)) return members.get(uid);
  if (members.has(uid) && !members.get(uid)) return null;
  try {
    const m = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/members/' + uid);
    if (m && (m.user || m.roles)) { members.set(uid, m); return m; }
  } catch (e) { /* egal - als nicht auf Server zaehlen */ }
  members.set(uid, null);
  return null;
}

async function syncReactionRoles(env, opts) {
  opts = opts || {};
  if (!env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN fehlt.');
  const state = await roleFindSetup(env, !!opts.discover);
  const guildId = state.guildId;
  const members = await roleGuildMembers(env, guildId);
  const granted = (state.granted && typeof state.granted === 'object') ? state.granted : {};
  const allowIds = new Set((state.allow || []).map(a => a.id));
  const changes = [];
  const details = [];
  for (const map of (state.mapping || [])) {
    let users = [];
    try { users = await roleReactionUsers(env, state.channelId, state.messageId, map.emoji); }
    catch (e) { users = []; }
    const wanted = new Set(users.map(u => String(u.id)));
    const openAll = map.group === 'ping';   // Content-Pings: jedes Mitglied (auch Gaeste)
    const det = { group: map.group || 'role', emoji: map.emoji, label: map.label, roleName: map.roleName, reacted: wanted.size, granted: 0, removed: 0, skippedNoAllow: 0, skippedNotMember: 0, errors: 0 };
    for (const uid of wanted) {
      const member = await roleGetMember(env, guildId, members, uid);
      if (!member) { det.skippedNotMember++; continue; }
      const isOwner = state.ownerId && String(uid) === String(state.ownerId);
      const hasAllow = openAll || isOwner || (member.roles || []).some(rid => allowIds.has(rid));
      if (!hasAllow) { det.skippedNoAllow++; continue; }
      if ((member.roles || []).includes(map.roleId)) continue;
      try {
        await prioDiscord(env, 'PUT', '/guilds/' + guildId + '/members/' + uid + '/roles/' + map.roleId);
        member.roles = (member.roles || []).concat(map.roleId);
        granted[uid] = Array.from(new Set([...(granted[uid] || []), map.roleId]));
        det.granted++;
        changes.push('+' + map.label + ' für <@' + uid + '>');
      } catch (e) { det.errors++; changes.push('!' + map.label + ' für <@' + uid + '> (' + String(e && e.message || e).slice(0, 60) + ')'); }
    }
    for (const uid of Object.keys(granted)) {
      const rids = granted[uid];
      if (!Array.isArray(rids) || !rids.includes(map.roleId) || wanted.has(uid)) continue;
      const member = await roleGetMember(env, guildId, members, uid);
      if (member && (member.roles || []).includes(map.roleId)) {
        try { await prioDiscord(env, 'DELETE', '/guilds/' + guildId + '/members/' + uid + '/roles/' + map.roleId); } catch (e) { /* egal */ }
        member.roles = (member.roles || []).filter(r => r !== map.roleId);
        det.removed++;
        changes.push('−' + map.label + ' für <@' + uid + '>');
      }
      granted[uid] = rids.filter(r => r !== map.roleId);
      if (!granted[uid].length) delete granted[uid];
    }
    details.push(det);
  }
  state.granted = granted;
  state.lastSync = Date.now();
  state.lastChanges = changes.slice(0, 30);
  state.lastDetails = details;
  state.lastError = null;
  await kvPut(env, ROLE_ROLE_KEY, state, 30 * 86400);
  return { ok: true, changes, details, mapping: (state.mapping || []).length, allow: (state.allow || []).length, messageId: state.messageId, channelId: state.channelId };
}

async function roleReactionCron(env) {
  if (!env.DISCORD_TOKEN || !env.FEEDBACK_TF) return;
  const state = await kvGet(env, ROLE_ROLE_KEY);
  if (!state || !state.enabled || !state.messageId) return;
  const now = Date.now();
  if (state.lastAttemptAt && now - state.lastAttemptAt < 2 * 60 * 1000) return;
  state.lastAttemptAt = now;
  await kvPut(env, ROLE_ROLE_KEY, state, 30 * 86400);
  try { await syncReactionRoles(env, { discover: false }); }
  catch (e) {
    try { const s = (await kvGet(env, ROLE_ROLE_KEY)) || state; s.lastError = String(e && e.message || e); await kvPut(env, ROLE_ROLE_KEY, s, 30 * 86400); } catch (_) { /* egal */ }
  }
}

async function handleRoles(request, env, url) {
  if (!env.FEEDBACK_TF) return rosterJson({ error: 'kv_missing' }, 500);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) return rosterJson({ error: 'unauthorized' }, 401);
  if (request.method === 'GET') {
    const st = (await kvGet(env, ROLE_ROLE_KEY)) || {};
    return rosterJson({
      ok: true,
      enabled: !!st.enabled,
      messageId: st.messageId || null,
      channelId: st.channelId || null,
      guildId: st.guildId || null,
      lastSync: st.lastSync || 0,
      version: WORKER_VERSION,
      lastChanges: Array.isArray(st.lastChanges) ? st.lastChanges : [],
      lastDetails: Array.isArray(st.lastDetails) ? st.lastDetails : [],
      ownerId: st.ownerId || null,
      guildId: st.guildId || null,
      roleChannelId: st.channelId || null,
      lastError: st.lastError || null,
      mapping: Array.isArray(st.mapping) ? st.mapping : [],
      allow: Array.isArray(st.allow) ? st.allow : [],
      publicKeyConfigured: !!env.DISCORD_PUBLIC_KEY
    });
  }
  if (request.method !== 'POST') return rosterJson({ error: 'method_not_allowed' }, 405);
  const body = await request.json().catch(() => ({}));
  const action = String(body.action || '');
  if (action === 'sync') {
    try { const out = await syncReactionRoles(env, { discover: true }); return rosterJson(Object.assign({ ok: true }, out)); }
    catch (e) { return rosterJson({ error: 'role_sync_failed', hint: String(e && e.message || e) }, 502); }
  }
  if (action === 'enable' || action === 'disable') {
    let st = await kvGet(env, ROLE_ROLE_KEY);
    if (action === 'enable' && (!st || !st.messageId || !Array.isArray(st.mapping) || !st.mapping.length)) {
      try { st = await roleFindSetup(env, true); }
      catch (e) { return rosterJson({ error: 'role_setup_failed', hint: String(e && e.message || e) }, 502); }
    }
    if (!st) st = {};
    st.enabled = action === 'enable';
    await kvPut(env, ROLE_ROLE_KEY, st, 30 * 86400);
    return rosterJson({ ok: true, enabled: !!st.enabled });
  }
  return rosterJson({ error: 'unknown_action' }, 400);
}

/* ============================================================
   AUTO-GAST (neue Mitglieder bekommen automatisch die Rolle "Gast")
   ----------------------------------------------------------------------------
   Laeuft im Cron (scheduled) bei jedem Trigger (mind. 2 Minuten Abstand),
   vor der Stunden-Sperre - wie Rollen per Reaktion.
   KV rb:autorole:v1:
     cursor        hoechste bekannte Discord-Mitglieds-ID (Snowflake)
     roleId        Rollen-ID der Gast-Rolle (DISCORD_GAST_ROLE_ID oder Name "Gast")
     lastAssigned  letzte Zuweisungen [{ id, name, at }]
     lastRun/lastError/enabled
   Ablauf:
     1. Erster Lauf: nur Cursor auf die hoechste vorhandene Mitglieds-ID setzen
        (bestehende Mitglieder werden NICHT angefasst).
     2. Danach: GET /guilds/<id>/members?after=<cursor> liefert nur neue
        Mitglieder. Wer keine Rolle hat (und kein Bot ist), bekommt "Gast".
        Wer schon Rekrut/Mitglied/... ist, bleibt unberuehrt - Gast sperrt Kanaele!
   Voraussetzung: Privileged Gateway Intent SERVER MEMBERS INTENT im Developer
   Portal aktiv (sonst HTTP 403 -> Hinweis in lastError).
   Admin: GET/POST /autorole?key=<mod-key>  { action:"sync"|"enable"|"disable" }
   ============================================================ */
const AUTOROLE_KEY = 'rb:autorole:v1';
const AUTOROLE_MAX_PAGES = 10;

function snowGt(a, b) {
  try { return BigInt(String(a)) > BigInt(String(b)); }
  catch (e) {
    const x = String(a); const y = String(b);
    return x.length > y.length || (x.length === y.length && x > y);
  }
}

async function autoroleGetState(env) {
  const st = (await kvGet(env, AUTOROLE_KEY)) || {};
  if (!Array.isArray(st.lastAssigned)) st.lastAssigned = [];
  return st;
}

async function autoroleResolveRole(env, state) {
  const guildId = state.guildId || await prioDiscordGuildId(env);
  if (!guildId) throw new Error('Discord-Server nicht gefunden (DISCORD_CHANNEL_ID oder DISCORD_GUILD_ID setzen).');
  if (env.DISCORD_GAST_ROLE_ID) {
    return { guildId, roleId: String(env.DISCORD_GAST_ROLE_ID), roleName: state.roleName || 'Gast' };
  }
  const roles = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/roles');
  const found = (Array.isArray(roles) ? roles : []).find(r => roleSlug(r.name) === 'gast');
  if (!found) throw new Error('Rolle „Gast“ nicht gefunden – Discord-Setup ausführen.');
  return { guildId, roleId: found.id, roleName: found.name };
}

async function autoroleRun(env, opts) {
  opts = opts || {};
  const now = Date.now();
  const state = await autoroleGetState(env);
  if (!opts.force && state.enabled === false) return { skipped: 'disabled' };
  if (!env.DISCORD_TOKEN) return { skipped: 'no_token' };
  try {
    const resolved = await autoroleResolveRole(env, state);
    const guildId = resolved.guildId;
    state.guildId = guildId;
    state.roleId = resolved.roleId;
    state.roleName = resolved.roleName;
    let cursor = state.cursor ? String(state.cursor) : null;

    if (!cursor) {
      /* Erster Lauf: hoechste Mitglieds-ID ermitteln, nichts vergeben. */
      let maxId = '0';
      let after = null;
      for (let page = 0; page < AUTOROLE_MAX_PAGES; page++) {
        const arr = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/members?limit=1000' + (after ? '&after=' + encodeURIComponent(after) : ''));
        const list = Array.isArray(arr) ? arr : [];
        list.forEach(m => {
          const id = String((m && m.user && m.user.id) || '');
          if (id && (maxId === '0' || snowGt(id, maxId))) maxId = id;
        });
        if (list.length < 1000) break;
        after = String(list[list.length - 1].user.id);
      }
      state.cursor = maxId;
      state.initedAt = now;
      state.lastRun = now;
      state.lastError = null;
      state.lastResult = { mode: 'init', scanned: 0, assigned: 0, at: now };
      await kvPut(env, AUTOROLE_KEY, state, 60 * 86400);
      return { ok: true, mode: 'init', guildId, roleId: resolved.roleId, cursor: maxId, scanned: 0, assigned: 0 };
    }

    let scanned = 0;
    let lastId = cursor;
    const assigned = [];
    const errors = [];
    for (let page = 0; page < AUTOROLE_MAX_PAGES; page++) {
      const arr = await prioDiscord(env, 'GET', '/guilds/' + guildId + '/members?limit=100&after=' + encodeURIComponent(lastId));
      const list = Array.isArray(arr) ? arr : [];
      if (!list.length) break;
      for (const m of list) {
        const uid = String((m && m.user && m.user.id) || '');
        if (!uid) continue;
        if (snowGt(uid, lastId)) lastId = uid;
        scanned++;
        if (m.user && m.user.bot) continue;            // Bots nicht anfassen
        const roles = Array.isArray(m.roles) ? m.roles.map(String) : [];
        if (roles.length) continue;                      // hat schon eine Rolle (z. B. Rekrut/Mitglied)
        if (roles.includes(String(resolved.roleId))) continue;
        try {
          await prioDiscord(env, 'PUT', '/guilds/' + guildId + '/members/' + uid + '/roles/' + resolved.roleId);
          const nm = m.nick || (m.user && (m.user.global_name || m.user.username)) || uid;
          assigned.push({ id: uid, name: String(nm).slice(0, 60), at: Date.now() });
        } catch (e) {
          errors.push('Rolle für <@' + uid + '>: ' + String(e && e.message || e).slice(0, 120));
        }
      }
      if (list.length < 100) break;
    }
    state.cursor = lastId;
    state.lastRun = now;
    state.lastError = errors.length ? errors[0] : null;
    if (assigned.length) state.lastAssigned = assigned.concat(state.lastAssigned).slice(0, 30);
    state.lastResult = { mode: 'run', scanned, assigned: assigned.length, at: now };
    await kvPut(env, AUTOROLE_KEY, state, 60 * 86400);
    return { ok: true, mode: 'run', guildId, roleId: resolved.roleId, cursor: lastId, scanned, assigned: assigned.length, errors: errors.slice(0, 5) };
  } catch (e) {
    let msg = String(e && e.message || e).slice(0, 300);
    if (e && e.status === 403) {
      msg += ' – Bot braucht das Privileged Intent SERVER MEMBERS INTENT (Developer Portal → Bot → Privileged Gateway Intents) und Anzeige von Mitgliedern.';
    }
    state.lastRun = now;
    state.lastError = msg;
    try { await kvPut(env, AUTOROLE_KEY, state, 60 * 86400); } catch (_) { /* egal */ }
    throw Object.assign(new Error(msg), { status: e && e.status });
  }
}

async function autoroleCron(env) {
  if (!env.DISCORD_TOKEN || !env.FEEDBACK_TF) return;
  const state = await autoroleGetState(env);
  if (state.enabled === false) return;
  const now = Date.now();
  if (state.lastAttemptAt && now - state.lastAttemptAt < 2 * 60 * 1000) return;
  state.lastAttemptAt = now;
  await kvPut(env, AUTOROLE_KEY, state, 60 * 86400);
  try { await autoroleRun(env, { force: true }); }
  catch (e) { console.log('[cron] autorole: ' + String(e && e.message || e)); }
}

async function handleAutorole(request, env, url) {
  if (!env.FEEDBACK_TF) return rosterJson({ error: 'kv_missing' }, 500);
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) return rosterJson({ error: 'unauthorized' }, 401);
  if (request.method === 'GET') {
    const st = await autoroleGetState(env);
    return rosterJson({
      ok: true,
      enabled: st.enabled !== false,
      guildId: st.guildId || null,
      roleId: st.roleId || null,
      roleName: st.roleName || null,
      cursor: st.cursor || null,
      initedAt: st.initedAt || 0,
      lastRun: st.lastRun || 0,
      lastResult: st.lastResult || null,
      lastAssigned: Array.isArray(st.lastAssigned) ? st.lastAssigned : [],
      lastError: st.lastError || null,
      version: WORKER_VERSION,
      requiresIntent: 'SERVER MEMBERS INTENT (Developer Portal → Bot → Privileged Gateway Intents) + Cron-Trigger (z. B. */5 * * * *)'
    });
  }
  if (request.method !== 'POST') return rosterJson({ error: 'method_not_allowed' }, 405);
  const body = await request.json().catch(() => ({}));
  const action = String(body.action || '');
  if (action === 'enable' || action === 'disable') {
    const st = await autoroleGetState(env);
    st.enabled = action === 'enable';
    if (st.enabled) delete st.lastAttemptAt;
    await kvPut(env, AUTOROLE_KEY, st, 60 * 86400);
    return rosterJson({ ok: true, enabled: st.enabled });
  }
  if (action === 'sync') {
    try {
      const r = await autoroleRun(env, { force: true });
      return rosterJson(Object.assign({ ok: true }, r));
    } catch (e) { return rosterJson({ error: 'autorole_failed', hint: String(e && e.message || e) }, 502); }
  }
  if (action === 'resetCursor') {
    /* Neu anfangen: naechster Lauf richtet den Cursor neu ein (vergibt nichts). */
    const st = await autoroleGetState(env);
    st.cursor = null;
    await kvPut(env, AUTOROLE_KEY, st, 60 * 86400);
    return rosterJson({ ok: true, cursor: null });
  }
  return rosterJson({ error: 'unknown_action' }, 400);
}

async function handleAuth(request, env, url) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json'
  };
  if (!env.MOD_KEY || url.searchParams.get('key') !== env.MOD_KEY) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers });
  }
  return new Response(JSON.stringify({ ok: true }), { headers });
}

/* ============================================================
   FETCH-HANDLER
   ============================================================ */
export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, X-Lead-Name, X-Lead-Code',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // ==========================================
    // 0. DISCORD-INTERAKTIONEN (Comp-Nachricht Dropdown, PING)
    // ==========================================
    if (url.pathname === '/discord/interactions') {
      try { return await handleDiscordInteractions(request, env, ctx); }
      catch (e) { return new Response(JSON.stringify({ error: 'interaction_failed', detail: String(e && e.message || e) }), { status: 500, headers: { 'Content-Type': 'application/json' } }); }
    }

    if (url.pathname === '/roles' || url.pathname === '/rollen') {
      try { return await handleRoles(request, env, url); }
      catch (e) { return rosterJson({ error: 'roles_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/autorole') {
      try { return await handleAutorole(request, env, url); }
      catch (e) { return rosterJson({ error: 'autorole_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // 0. REGEAR-LAGER
    // ==========================================
    if (url.pathname === '/auth') {
      try { return await handleAuth(request, env, url); }
      catch (e) { return new Response(JSON.stringify({ error: 'auth_failed' }), { status: 500, headers: corsHeaders }); }
    }

    if (url.pathname === '/regear/auth') {
      try { return await handleRegearAuth(request, env, url); }
      catch (e) { return rgJson({ error: 'regear_auth_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/regear') {
      try { return await handleRegear(request, env, url); }
      catch (e) { return rgJson({ error: 'regear_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // 0. DODGE-TRAINING (Globale Wochen-Bestenliste)
    // ==========================================
    if (url.pathname === '/dodge') {
      try { return await handleDodge(request, env, url); }
      catch (e) { return dgJson({ error: 'dodge_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // 0. PIXEL RUNNER (Jump & Run, Globale Wochen-Bestenliste)
    // ==========================================
    if (url.pathname === '/runner') {
      try { return await handleRunner(request, env, url); }
      catch (e) { return dgJson({ error: 'runner_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // 0. PIXEL RUNNER – ENDLOS-BESTENLISTE (Mehr-Mechaniken-Punkte)
    // ==========================================
    if (url.pathname === '/endless') {
      try { return await handleEndless(request, env, url); }
      catch (e) { return dgJson({ error: 'endless_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // 0. MINIGAME-VERWALTUNG (aktuelles Minispiel)
    // ==========================================
    if (url.pathname === '/minigame') {
      try { return await handleMinigame(request, env, url); }
      catch (e) { return dgJson({ error: 'minigame_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // 0. ROSTER-BRAIN
    // ==========================================
    if (url.pathname === '/roster') {
      try { return await handleRoster(request, env, url); }
      catch (e) { return rosterJson({ error: 'roster_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/notify') {
      try { return await handleNotify(request, env); }
      catch (e) { return rosterJson({ error: 'notify_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/comp') {
      try { return await handleComp(request, env); }
      catch (e) { return rosterJson({ error: 'comp_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/changes') {
      try { return await handleChanges(request, env, url); }
      catch (e) { return rosterJson({ error: 'changes_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/final') {
      try { return await handleFinal(request, env, url); }
      catch (e) { return rosterJson({ error: 'final_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/deaths') {
      try { return await handleDeaths(request, env, url); }
      catch (e) { return rosterJson({ error: 'deaths_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/guild') {
      try { return await handleGuild(request, env, url); }
      catch (e) { return rosterJson({ error: 'guild_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/guildstats') {
      try { return await handleGuildStats(request, env, url); }
      catch (e) { return rosterJson({ error: 'guildstats_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/guildrecent') {
      try { return await handleGuildRecent(request, env, url); }
      catch (e) { return rosterJson({ error: 'guildrecent_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/battles') {
      try { return await handleBattles(request, env, url); }
      catch (e) { return rosterJson({ error: 'battles_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/alerts') {
      try { return await handleAlerts(request, env, url); }
      catch (e) { return rosterJson({ error: 'alerts_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/health') {
      try { return await handleHealth(request, env, url); }
      catch (e) { return rosterJson({ error: 'health_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/discord/check') {
      try { return await handleDiscordCheck(request, env, url); }
      catch (e) { return rosterJson({ error: 'discord_check_failed', detail: String(e && e.message || e) }, 500); }
    }

    if (url.pathname === '/deaths/detail') {
      try { return await handleDeathDetail(request, env, url); }
      catch (e) { return rosterJson({ error: 'detail_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // PRIO & DISCORD-ANMELDUNG (per Reaktion)
    // ==========================================
    if (url.pathname === '/prio') {
      try { return await handlePrio(request, env, url); }
      catch (e) { return rosterJson({ error: 'prio_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // MANUELLE ZUTEILUNG (Website + Discord-Befehle)
    // ==========================================
    if (url.pathname === '/manual') {
      try { return await handleManual(request, env, url); }
      catch (e) { return rosterJson({ error: 'manual_failed', detail: String(e && e.message || e) }, 500); }
    }

    // ==========================================
    // 1. FEEDBACK SYSTEM ROUTEN
    // ==========================================
    if (url.pathname === '/' || url.pathname === '') {
      if (request.method === 'POST') {
        const body = await request.json();

        if (!body.category || !body.subcategory || !body.message) {
          return new Response(JSON.stringify({ error: 'Fehlende Daten' }), 
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        const timestamp = Date.now();
        const id = timestamp.toString();

        if (env.FEEDBACK_TF) {
          await env.FEEDBACK_TF.put(id, JSON.stringify({
            category: body.category,
            subcategory: body.subcategory,
            message: body.message,
            timestamp: timestamp
          }));
        }

        const text = '**Neues Feedback**\n'
          + '**Bereich:** ' + body.category + ' > ' + body.subcategory + '\n'
          + '**Nachricht:**\n' + String(body.message).slice(0, 1500);

        let notified = 0;
        try { notified = await notifyMods(env, text); } catch (e) { notified = 0; }

        return new Response(JSON.stringify({ success: true, notified: !!notified }), 
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      if (request.method === 'GET') {
        const providedKey = url.searchParams.get('key');

        if (providedKey !== env.MOD_KEY) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), 
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        if (!env.FEEDBACK_TF) {
          return new Response(JSON.stringify([]), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        const list = await env.FEEDBACK_TF.list();
        const feedbacks = [];

        const keys = list.keys
          .filter(k => /^\d+$/.test(k.name))
          .sort((a, b) => Number(b.name) - Number(a.name))
          .slice(0, 40);

        for (const key of keys) {
          const value = await env.FEEDBACK_TF.get(key.name);
          if (value) {
            const parsed = JSON.parse(value);
            parsed.id = key.name;
            feedbacks.push(parsed);
          }
        }

        feedbacks.sort((a, b) => b.timestamp - a.timestamp);

        return new Response(JSON.stringify(feedbacks), 
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // ==========================================
    // 2. LIVE EDITOR ROUTEN (CUSTOM CONTENT)
    // ==========================================
    if (url.pathname === '/content') {

      // GET: Alle Custom-Inhalte abrufen (Öffentlich)
      if (request.method === 'GET') {
        if (!env.FEEDBACK_TF) {
          return new Response(JSON.stringify({}), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        const list = await env.FEEDBACK_TF.list({ prefix: 'content_' });
        const content = {};
        for (const key of list.keys) {
          const val = await env.FEEDBACK_TF.get(key.name);
          content[key.name.replace('content_', '')] = val;
        }
        return new Response(JSON.stringify(content), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      // POST: Neuen Inhalt speichern (Auth erforderlich)
      if (request.method === 'POST') {
        const body = await request.json();
        if (body.key !== env.MOD_KEY) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        if (body.pageId && body.html !== undefined) {
          await env.FEEDBACK_TF.put(`content_${body.pageId}`, body.html);
          return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        return new Response(JSON.stringify({ error: 'Missing data' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      // DELETE: Inhalt zurücksetzen (Auth erforderlich)
      if (request.method === 'DELETE') {
        const body = await request.json();
        if (body.key !== env.MOD_KEY) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        if (body.pageId) {
          await env.FEEDBACK_TF.delete(`content_${body.pageId}`);
          return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        return new Response(JSON.stringify({ error: 'Missing data' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    return new Response('Methode nicht erlaubt', { status: 405, headers: corsHeaders });
  },

  /* Cron (in Cloudflare auf 0 * * * *) :
     - Sperre im Code: arbeitet hoechstens einmal pro Stunde, egal wie oft der
       Trigger feuert (CRON_MIN_GAP_MS). Das sind max. 24 Laeufe pro Tag.
     - Aufgabe 1: letzte 3 ZvZ-Battles auf Mehrfach-Tode pruefen.
     - Aufgabe 2: finale Zuweisung von AlbionZvZ (Relgok) in die eine
       Comp-Nachricht uebernehmen und den eigenen Vorschlag damit ueberschreiben.
     - Keine Warteschlange mehr, keine Testnachrichten. */
  async scheduled(event, env, ctx) {
    const guild = env.ALERT_GUILD || 'p9uAFij9ReO0BhIhHlVa8g';
    const now = Date.now();

    /* Rollen per Reaktion: laeuft nur, wenn in /roles aktiviert (sonst 0 Discord-Aufrufe),
       vor der Stunden-Sperre, damit ein 5-Minuten-Trigger schnellere Rollenvergabe erlaubt. */
    try { await roleReactionCron(env); }
    catch (e) { console.log('[cron] rolereactions: ' + String(e && e.message || e)); }

    /* Auto-Gast: neue Mitglieder ohne Rolle bekommen automatisch "Gast"
       (vor der Stunden-Sperre; mind. 2 Minuten Abstand, abschaltbar per /autorole disable). */
    try { await autoroleCron(env); }
    catch (e) { console.log('[cron] autorole: ' + String(e && e.message || e)); }

    const last = await kvGet(env, 'rb:cron');
    if (last && last.at && now - last.at < CRON_MIN_GAP_MS) return;   // leiser Abbruch

    try { await kvPut(env, 'rb:cron', { at: now, when: new Date(now).toISOString() }, 172800); }
    catch (e) { /* egal */ }
    console.log('[cron] ' + new Date(now).toISOString());

    ctx.waitUntil(Promise.all([
      checkDeathAlerts(env, guild).catch(e => console.log('[cron] alerts: ' + String(e && e.message || e))),
      syncFinalAssignments(env).catch(e => console.log('[cron] final: ' + String(e && e.message || e)))
    ]));
  }
};
