// Cloudflare Worker: sicherer Vermittler zwischen Lernseite und Gemini.
// Der Gemini-Key liegt nur hier als Secret (GEMINI_KEY), nie im Browser.
// Schutz: Zugangscode (abschaltbar über CODE_PFLICHT), Limit pro Browser und Minute, Tageslimit für alle, Not-Aus (KV-Schlüssel "status").
import { wissenstext, abschnittIds, themenIds } from "./wissen.js";
import { systemText, antwortSchema, MODI } from "./regeln.js";

const ERLAUBTE_URSPRUENGE = ["https://somakorcsog.github.io", "http://127.0.0.1:5317", "http://localhost:5317"];
const MAX_NACHRICHT = 1000; // Zeichen
const MAX_KONTEXT = 3000; // Zeichen Zusatzkontext (Quizfrage, Rechenaufgabe)
const MAX_VERLAUF = 6; // letzte Nachrichten

function cors(request) {
  const origin = request.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ERLAUBTE_URSPRUENGE.includes(origin) ? origin : ERLAUBTE_URSPRUENGE[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}
const json = (request, daten, status = 200) =>
  new Response(JSON.stringify(daten), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(request) } });
const fehler = (request, code, text, status) => json(request, { fehler: code, text }, status);

// Tag in Pazifik-Zeit – genau wie Google: Das Gratis-Tageslimit wird um Mitternacht Pazifik-Zeit (= 9:00 Uhr in Wien) zurückgesetzt
const heute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Los_Angeles" });

// Vergleich in konstanter Zeit (verrät nicht, wie viele Zeichen des Codes stimmen)
function gleich(a = "", b = "") {
  const x = new TextEncoder().encode(String(a)), y = new TextEncoder().encode(String(b));
  let unterschied = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) unterschied |= (x[i] || 0) ^ (y[i] || 0);
  return unterschied === 0;
}

async function status(env) {
  const [aus, zaehler] = await Promise.all([env.KV.get("status"), env.KV.get("tag:" + heute())]);
  const limit = Number(env.TAGESLIMIT || 450);
  const genutzt = Number(zaehler || 0);
  return { aktiv: aus !== "aus", genutzt, limit, rest: Math.max(0, limit - genutzt) };
}

async function chat(request, env) {
  let body;
  try { body = await request.json(); } catch { return fehler(request, "ungueltig", "Ungültige Anfrage.", 400); }

  // Zugangscode nur prüfen, wenn CODE_PFLICHT = "ja" (derzeit offen für alle; Limits gelten trotzdem)
  if (env.CODE_PFLICHT === "ja" && (!env.ZUGANGSCODE || !gleich(body.code, env.ZUGANGSCODE))) return fehler(request, "code", "Der Zugangscode stimmt nicht.", 401);

  const st = await status(env);
  if (!st.aktiv) return fehler(request, "aus", "Der KI-Assistent ist gerade ausgeschaltet.", 503);
  if (st.rest <= 0) return fehler(request, "tageslimit", "Das Tageslimit für die ganze Klasse ist erreicht. Morgen geht es wieder.", 429);

  // Limit pro Browser (ungefähr, pro Cloudflare-Standort) und gesamt pro Minute (Google erlaubt 15/Min.)
  const browser = String(body.browser || "").slice(0, 64) || request.headers.get("CF-Connecting-IP") || "unbekannt";
  const [proBrowser, gesamt] = await Promise.all([env.LIMIT_BROWSER.limit({ key: browser }), env.LIMIT_GESAMT.limit({ key: "alle" })]);
  if (!proBrowser.success) return fehler(request, "zu_schnell", "Bitte kurz warten – höchstens 4 Fragen pro Minute.", 429);
  if (!gesamt.success) return fehler(request, "voll", "Gerade fragen sehr viele gleichzeitig. Bitte in einer Minute nochmal.", 429);

  const nachricht = String(body.nachricht || "").trim().slice(0, MAX_NACHRICHT);
  if (!nachricht) return fehler(request, "leer", "Bitte eine Frage eingeben.", 400);
  const modus = MODI[body.modus] ? body.modus : "frage";
  const thema = themenIds.has(body.thema) ? body.thema : null;
  const zusatz = String(body.kontext || "").slice(0, MAX_KONTEXT);
  const verlauf = (Array.isArray(body.verlauf) ? body.verlauf : []).slice(-MAX_VERLAUF)
    .map((v) => ({ role: v.rolle === "ki" ? "model" : "user", parts: [{ text: String(v.text || "").slice(0, MAX_NACHRICHT * 2) }] }))
    .filter((v) => v.parts[0].text);

  const anfrage = {
    systemInstruction: { parts: [{ text: `${systemText(modus)}\n\n# UNTERLAGEN\n${wissenstext(thema)}` }] },
    contents: [
      ...verlauf,
      { role: "user", parts: [{ text: (zusatz ? `ZUSATZKONTEXT VON DER WEBSITE (geprüft):\n${zusatz}\n\n` : "") + `FRAGE DES SCHÜLERS:\n${nachricht}` }] }
    ],
    generationConfig: { temperature: 0.3, maxOutputTokens: 1500, responseMimeType: "application/json", responseSchema: antwortSchema }
  };

  // Zähler vor dem Aufruf erhöhen (so zählen auch fehlgeschlagene Versuche – vorsichtig gegenüber Googles Limit)
  await env.KV.put("tag:" + heute(), String(st.genutzt + 1), { expirationTtl: 3 * 86400 });

  let antwort;
  // Bei kurzzeitigen Serverfehlern von Google einmal neu versuchen
  for (let versuch = 1; versuch <= 2; versuch++) {
    try {
      antwort = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.MODELL}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify(anfrage)
      });
    } catch {
      if (versuch === 2) return fehler(request, "netz", "Die KI ist gerade nicht erreichbar. Bitte später nochmal versuchen.", 502);
      continue;
    }
    if (antwort.status < 500 || versuch === 2) break;
    console.log("Gemini-Serverfehler, neuer Versuch", antwort.status);
    await new Promise((r) => setTimeout(r, 800));
  }
  if (antwort.status === 429) return fehler(request, "google_limit", "Das Gratis-Limit von Google ist gerade erreicht. Bitte später nochmal versuchen.", 429);
  if (!antwort.ok) {
    console.log("Gemini-Fehler", antwort.status); // nur der Statuscode, keine Inhalte
    return fehler(request, "ki_fehler", "Die KI hat gerade einen Fehler. Bitte nochmal versuchen.", 502);
  }

  const daten = await antwort.json();
  const text = daten?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  let ergebnis;
  try { ergebnis = JSON.parse(text); } catch { return fehler(request, "format", "Die Antwort war unvollständig. Bitte nochmal fragen.", 502); }

  // Nur Quellen durchlassen, die es wirklich gibt
  const quellen = (ergebnis.quellen || []).filter((q) => abschnittIds.has(q));
  return json(request, {
    teile: (ergebnis.teile || []).filter((t) => t && t.text).slice(0, 8),
    quellen: [...new Set(quellen)],
    unbekannteQuellen: (ergebnis.quellen || []).length - quellen.length,
    nicht_in_unterlagen: !!ergebnis.nicht_in_unterlagen,
    folgefragen: (ergebnis.folgefragen || []).slice(0, 3),
    rest: st.rest - 1
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    if (url.pathname === "/status" && request.method === "GET") return json(request, await status(env));
    // Zugangscode prüfen, ohne die KI zu fragen (verbraucht kein Kontingent)
    if (url.pathname === "/pruefen" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const ok = !!env.ZUGANGSCODE && gleich(String(body.code || "").trim().toUpperCase(), env.ZUGANGSCODE);
      if (ok) return json(request, { ok: true, ...(await status(env)) });
      // gegen Durchprobieren: gleiches Minutenlimit wie beim Chat
      await env.LIMIT_BROWSER.limit({ key: "code:" + (request.headers.get("CF-Connecting-IP") || "") });
      return fehler(request, "code", "Der Zugangscode stimmt nicht.", 401);
    }
    if (url.pathname === "/chat" && request.method === "POST") {
      try { return await chat(request, env); } catch (e) {
        console.log("Interner Fehler", e?.name); // keine Details, keine Inhalte
        return fehler(request, "intern", "Interner Fehler. Bitte später nochmal versuchen.", 500);
      }
    }
    return fehler(request, "nicht_gefunden", "Nicht gefunden.", 404);
  }
};
