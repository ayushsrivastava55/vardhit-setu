import { Hono } from "hono";
import { cors } from "hono/cors";
import { HeritageSiteSchema, SiteStorySchema, SiteArtifactSchema } from "@/shared/types";
import z from "zod";
import { neon } from "@neondatabase/serverless";
import { Agent, run, tool } from "@openai/agents";

const app = new Hono<{ Bindings: Env }>();

app.use('*', cors());

// Neon helper
const getNeonSql = (env: any) => {
  const url = env?.NEON_DATABASE_URL || env?.neon_database_url || env?.NEON_DB_URL;
  return url ? neon(url as string) : null;
};

// Get all heritage sites
app.get('/api/heritage-sites', async (c) => {
  try {
    const sql = getNeonSql(c.env as any);
    if (sql) {
      const rows = await sql`SELECT * FROM heritage_sites ORDER BY is_featured DESC, name ASC`;
      return c.json((rows as unknown[]) || []);
    }
    const results = await c.env.DB.prepare(`
      SELECT * FROM heritage_sites 
      ORDER BY is_featured DESC, name ASC
    `).all();
    return c.json(results.results || []);
  } catch (error) {
    console.error('Error fetching heritage sites:', error);
    return c.json({ error: 'Failed to fetch heritage sites' }, 500);
  }
});

// Heritage Vision Chat: advanced conversational VLM with Unity context
app.post('/api/chat/heritage-vision', async (c) => {
  try {
    const env = c.env as any;
    const apiKey = (env?.OPENAI_API_KEY as string) || '';
    if (!apiKey) return c.json({ error: 'Missing OPENAI_API_KEY' }, 500);

    const body = await c.req.json().catch(() => ({} as any));
    const imageDataUrl = typeof body?.imageDataUrl === 'string' ? body.imageDataUrl : '';
    const message = typeof body?.message === 'string' ? body.message : '';
    const sceneContext = typeof body?.sceneContext === 'string' ? body.sceneContext : '';
    const location = typeof body?.location === 'string' ? body.location : '';
    const position = body?.position && typeof body.position === 'object' ? body.position : null;
    const persona = (body?.persona === 'kids' || body?.persona === 'expert' || body?.persona === 'casual') ? body.persona : 'casual';
    const language = typeof body?.language === 'string' ? body.language : 'en';

    if (!imageDataUrl || !message) return c.json({ error: 'Missing imageDataUrl or message' }, 400);

    const m = /^data:(.*?);base64,(.*)$/.exec(imageDataUrl);
    if (!m) return c.json({ error: 'Invalid image data URL' }, 400);
    const mimeType = m[1] || 'image/jpeg';
    const dataB64 = m[2];

    // Build context-aware prompt for heritage conversations
    const roleContext = persona === 'kids'
      ? 'You are a friendly heritage guide talking to children. Use simple words, be curious and engaging, like a fun teacher.'
      : persona === 'expert'
      ? 'You are a knowledgeable heritage scholar. Provide detailed architectural, historical, and cultural insights with precise terminology.'
      : 'You are a helpful heritage guide for general visitors. Be informative yet conversational.';

    const languageInstruction = language?.toLowerCase().startsWith('hi')
      ? 'Always respond in Hindi (हिंदी में जवाब दें).'
      : 'Always respond in English.';

    const locationContext = location
      ? `The user is currently at: ${location}. `
      : '';

    const positionContext = position
      ? `User position in the 3D space: x=${position.x}, y=${position.y}, z=${position.z}. `
      : '';

    const sceneInfo = sceneContext
      ? `Current scene description: "${sceneContext}". `
      : '';

    const systemInstruction = `${roleContext} ${languageInstruction}

You are helping visitors explore Indian heritage sites in an immersive VR experience.
Be concise, accurate, and connect observations to Indian history, architecture, and culture.
If specific features are asked, explain their historical/cultural importance.`;

    const messages = [
      { role: 'system', content: systemInstruction },
      {
        role: 'user',
        content: [
          { type: 'text', text: `User question: ${message}` },
          ...(sceneContext ? [{ type: 'text', text: `Scene context: ${sceneContext}` }] : []),
          ...(location ? [{ type: 'text', text: `Location: ${location}` }] : []),
          ...(position ? [{ type: 'text', text: `Position: x=${position.x}, y=${position.y}, z=${position.z}` }] : []),
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${dataB64}` } },
        ]
      }
    ];

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: env?.OPENAI_VISION_MODEL || 'gpt-4o-mini',
        messages,
        temperature: 0.7,
        max_tokens: 500,
      })
    });

    if (!resp.ok) {
      const t = await resp.text().catch(() => '');
      return c.json({ error: 'Heritage vision chat failed', details: t }, 500);
    }

    const json: any = await resp.json().catch(() => null);
    if (!json) return c.json({ error: 'Empty response' }, 500);

    const content = json?.choices?.[0]?.message?.content;
    const responseText = typeof content === 'string'
      ? content.trim()
      : Array.isArray(content)
        ? content.map((p: any) => (p?.text || '')).join('\n').trim()
        : '';
    if (!responseText) return c.json({ error: 'No text in response' }, 500);

    return c.json({
      response: responseText,
      context: {
        location,
        position,
        sceneContext,
        persona,
        language
      }
    });
  } catch (error) {
    console.error('Heritage vision chat error:', error);
    return c.json({ error: 'Failed to process heritage vision chat' }, 500);
  }
});

// Vision describe: accept image (data URL), persona, language; return concise description
app.post('/api/vision/describe', async (c) => {
  try {
    const env = c.env as any;
    const apiKey = (env?.GEMINI_API_KEY as string) || '';
    if (!apiKey) return c.json({ error: 'Missing GEMINI_API_KEY' }, 500);

    const body = await c.req.json().catch(() => ({} as any));
    const imageDataUrl = typeof body?.imageDataUrl === 'string' ? body.imageDataUrl : '';
    const persona = (body?.persona === 'kids' || body?.persona === 'expert' || body?.persona === 'casual') ? body.persona : 'casual';
    const language = typeof body?.language === 'string' ? body.language : 'en';
    const hint = typeof body?.hint === 'string' ? body.hint.trim() : '';
    if (!imageDataUrl) return c.json({ error: 'Missing imageDataUrl' }, 400);

    const m = /^data:(.*?);base64,(.*)$/.exec(imageDataUrl);
    if (!m) return c.json({ error: 'Invalid image data URL' }, 400);
    const mimeType = m[1] || 'image/jpeg';
    const dataB64 = m[2];

    const tone = persona === 'kids'
      ? 'Explain simply for children in 2-3 short sentences, curious and friendly.'
      : persona === 'expert'
      ? 'Provide architectural and historical specifics in 3-5 sentences, concise and precise.'
      : 'Friendly explanation in 2-3 sentences.';
    const langLine = language?.toLowerCase().startsWith('hi') ? 'Reply fully in Hindi.' : 'Reply fully in English.';
    const question = hint ? `\nUser question: ${hint}` : '';
    const systemInstruction2 = `You are an on-site heritage docent. ${tone} ${langLine}`;
    const userContent = [
      ...(hint ? [{ type: 'text', text: `User question: ${hint}` }] : []),
      { type: 'image_url', image_url: { url: `data:${mimeType};base64,${dataB64}` } },
    ];

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: env?.OPENAI_VISION_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemInstruction2 },
          { role: 'user', content: userContent }
        ],
        temperature: 0.7,
        max_tokens: 400,
      })
    });
    if (!resp.ok) {
      const t = await resp.text().catch(() => '');
      return c.json({ error: 'Vision call failed', details: t }, 500);
    }
    const json: any = await resp.json().catch(() => null);
    if (!json) return c.json({ error: 'Empty response' }, 500);
    const content2 = json?.choices?.[0]?.message?.content;
    const text = typeof content2 === 'string' ? content2.trim() : '';
    if (!text) return c.json({ error: 'No text in response' }, 500);
    return c.json({ text });
  } catch (error) {
    console.error('Vision describe error:', error);
    return c.json({ error: 'Failed to describe image' }, 500);
  }
});

// Time Travel image generation via Nano Banana (Gemini 2.5 Flash Image)
app.post('/api/time-travel/generate', async (c) => {
  try {
    const env = c.env as any;
    const apiKey = (env?.GEMINI_API_KEY as string) || '';
    if (!apiKey) return c.json({ error: 'Missing GEMINI_API_KEY' }, 500);
    const body = await c.req.json().catch(() => ({} as any));
    const promptIn = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!promptIn) return c.json({ error: 'Missing prompt' }, 400);

    const guidance = `Create a historically plausible image for the following request. Use the requested time period for architectural style, materials, clothing, and environment. Avoid modern artifacts. Render photorealistic but faithful to the era. Request: ${promptIn}`;

    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent';
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: guidance }],
          },
        ],
      }),
    });

    if (!resp.ok) {
      const t = await resp.text().catch(() => '');
      return c.json({ error: 'Generation failed', details: t }, 500);
    }
    const json: any = await resp.json().catch(() => null);
    if (!json) return c.json({ error: 'Empty response from image model' }, 500);

    const findInlineData = (obj: any): { mimeType?: string; data?: string } | null => {
      if (!obj || typeof obj !== 'object') return null;
      if (obj.inlineData && obj.inlineData.data) return obj.inlineData;
      if (Array.isArray(obj)) {
        for (const it of obj) {
          const f = findInlineData(it);
          if (f) return f;
        }
      } else {
        for (const k of Object.keys(obj)) {
          const f = findInlineData(obj[k]);
          if (f) return f;
        }
      }
      return null;
    };

    const inline = findInlineData(json);
    const b64 = inline?.data || null;
    const mime = inline?.mimeType || 'image/png';
    if (!b64) return c.json({ error: 'No image in response' }, 500);

    const imageDataUrl = `data:${mime};base64,${b64}`;
    return c.json({ imageDataUrl });
  } catch (error) {
    console.error('Time Travel generation error:', error);
    return c.json({ error: 'Failed to generate image' }, 500);
  }
});

// Get specific heritage site with stories and artifacts
app.get('/api/heritage-sites/:id/exploration', async (c) => {
  const siteId = parseInt(c.req.param('id'));
  
  if (isNaN(siteId)) {
    return c.json({ error: 'Invalid site ID' }, 400);
  }
  
  try {
    const sql = getNeonSql(c.env as any);
    if (sql) {
      const siteRows = await sql`SELECT * FROM heritage_sites WHERE id = ${siteId} LIMIT 1`;
      const site = (siteRows as any[])[0];
      if (!site) return c.json({ error: 'Heritage site not found' }, 404);

      const stories = (await sql`
        SELECT * FROM site_stories WHERE site_id = ${siteId} AND is_active = TRUE ORDER BY id ASC
      `) as any[];
      const artifacts = (await sql`
        SELECT * FROM site_artifacts WHERE site_id = ${siteId} ORDER BY id ASC
      `) as any[];

      return c.json({ site, stories, artifacts });
    }

    // D1 fallback
    const siteResult = await c.env.DB.prepare(`
      SELECT * FROM heritage_sites WHERE id = ?
    `).bind(siteId).first();
    if (!siteResult) return c.json({ error: 'Heritage site not found' }, 404);
    const storiesResult = await c.env.DB.prepare(`
      SELECT * FROM site_stories 
      WHERE site_id = ? AND is_active = 1
      ORDER BY id ASC
    `).bind(siteId).all();
    const artifactsResult = await c.env.DB.prepare(`
      SELECT * FROM site_artifacts 
      WHERE site_id = ?
      ORDER BY id ASC
    `).bind(siteId).all();
    return c.json({
      site: siteResult,
      stories: storiesResult.results || [],
      artifacts: artifactsResult.results || [],
    });
  } catch (error) {
    console.error('Error fetching site exploration:', error);
    return c.json({ error: 'Failed to fetch site exploration' }, 500);
  }
});

// Create new heritage site (admin endpoint)
app.post('/api/heritage-sites', async (c) => {
  try {
    const body = await c.req.json();
    const validatedData = HeritageSiteSchema.omit({ 
      id: true, 
      created_at: true, 
      updated_at: true 
    }).parse(body);
    const sql = getNeonSql(c.env as any);
    if (sql) {
      const rows = await sql<[{ id: number }]>`
        INSERT INTO heritage_sites (
          name, description, historical_period, location,
          latitude, longitude, is_featured, model_url, background_url
        ) VALUES (
          ${validatedData.name}, ${validatedData.description}, ${validatedData.historical_period}, ${validatedData.location},
          ${validatedData.latitude}, ${validatedData.longitude}, ${validatedData.is_featured}, ${validatedData.model_url}, ${validatedData.background_url}
        ) RETURNING id
      `;
      const id = rows?.[0]?.id;
      return c.json({ id, ...validatedData });
    }

    const result = await c.env.DB.prepare(`
      INSERT INTO heritage_sites (
        name, description, historical_period, location, 
        latitude, longitude, is_featured, model_url, background_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      validatedData.name,
      validatedData.description,
      validatedData.historical_period,
      validatedData.location,
      validatedData.latitude,
      validatedData.longitude,
      validatedData.is_featured ? 1 : 0,
      validatedData.model_url,
      validatedData.background_url
    ).run();
    return c.json({ id: result.meta.last_row_id, ...validatedData });
  } catch (error) {
    console.error('Error creating heritage site:', error);
    return c.json({ error: 'Failed to create heritage site' }, 500);
  }
});

// Add story to heritage site
app.post('/api/heritage-sites/:id/stories', async (c) => {
  const siteId = parseInt(c.req.param('id'));
  
  if (isNaN(siteId)) {
    return c.json({ error: 'Invalid site ID' }, 400);
  }
  
  try {
    const body = await c.req.json();
    const validatedData = SiteStorySchema.omit({ 
      id: true, 
      site_id: true,
      created_at: true, 
      updated_at: true 
    }).parse(body);
    const sql = getNeonSql(c.env as any);
    if (sql) {
      const rows = await sql<[{ id: number }]>`
        INSERT INTO site_stories (
          site_id, title, content, audio_url,
          position_x, position_y, position_z, is_active
        ) VALUES (
          ${siteId}, ${validatedData.title}, ${validatedData.content}, ${validatedData.audio_url},
          ${validatedData.position_x}, ${validatedData.position_y}, ${validatedData.position_z}, ${validatedData.is_active}
        ) RETURNING id
      `;
      const id = rows?.[0]?.id;
      return c.json({ id, site_id: siteId, ...validatedData });
    }

    const result = await c.env.DB.prepare(`
      INSERT INTO site_stories (
        site_id, title, content, audio_url, 
        position_x, position_y, position_z, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      siteId,
      validatedData.title,
      validatedData.content,
      validatedData.audio_url,
      validatedData.position_x,
      validatedData.position_y,
      validatedData.position_z,
      validatedData.is_active ? 1 : 0
    ).run();
    return c.json({ id: result.meta.last_row_id, site_id: siteId, ...validatedData });
  } catch (error) {
    console.error('Error adding story:', error);
    return c.json({ error: 'Failed to add story' }, 500);
  }
});

// Add artifact to heritage site
app.post('/api/heritage-sites/:id/artifacts', async (c) => {
  const siteId = parseInt(c.req.param('id'));
  
  if (isNaN(siteId)) {
    return c.json({ error: 'Invalid site ID' }, 400);
  }
  
  try {
    const body = await c.req.json();
    const validatedData = SiteArtifactSchema.omit({ 
      id: true, 
      site_id: true,
      created_at: true, 
      updated_at: true 
    }).parse(body);
    const sql = getNeonSql(c.env as any);
    if (sql) {
      const rows = await sql<[{ id: number }]>`
        INSERT INTO site_artifacts (
          site_id, name, description, model_url,
          position_x, position_y, position_z, scale_factor, is_interactive
        ) VALUES (
          ${siteId}, ${validatedData.name}, ${validatedData.description}, ${validatedData.model_url},
          ${validatedData.position_x}, ${validatedData.position_y}, ${validatedData.position_z}, ${validatedData.scale_factor}, ${validatedData.is_interactive}
        ) RETURNING id
      `;
      const id = rows?.[0]?.id;
      return c.json({ id, site_id: siteId, ...validatedData });
    }

    const result = await c.env.DB.prepare(`
      INSERT INTO site_artifacts (
        site_id, name, description, model_url,
        position_x, position_y, position_z, scale_factor, is_interactive
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      siteId,
      validatedData.name,
      validatedData.description,
      validatedData.model_url,
      validatedData.position_x,
      validatedData.position_y,
      validatedData.position_z,
      validatedData.scale_factor,
      validatedData.is_interactive ? 1 : 0
    ).run();
    return c.json({ id: result.meta.last_row_id, site_id: siteId, ...validatedData });
  } catch (error) {
    console.error('Error adding artifact:', error);
    return c.json({ error: 'Failed to add artifact' }, 500);
  }
});

// Agent chat with tools
app.post('/api/agent/chat', async (c) => {
  const env = c.env as any;
  try {
    const body = await c.req.json().catch(() => ({}));
    const inputMessages = (Array.isArray(body?.messages) ? body.messages : []) as Array<{ role: string; content: string }>;

    const chatMessages = inputMessages
      .filter((m) => m && typeof m.role === 'string' && typeof m.content === 'string')
      .map((m) => ({ role: (m.role as 'user' | 'assistant' | 'system'), content: m.content }));

    const systemPrompt =
      "You are Heritage Trip Planner, an expert assistant helping plan heritage trips across India. " +
      "Use available tools to fetch real-time information when needed. " +
      "Prefer enriching answers with Google Maps details, a few recent reviews, hotels, images, and events when appropriate. " +
      "When you fetch images, embed a few using Markdown image syntax with direct URLs. " +
      "Always clarify missing details like dates, origin/destination, or preferences. " +
      "Summarize results clearly with actionable next steps.";

    const weatherTool = tool({
      name: 'weather_get',
      description: 'Get current weather and short forecast for a location',
      parameters: z.object({
        location: z.string().nullable().describe('City or place name'),
        latitude: z.number().nullable().describe('Latitude'),
        longitude: z.number().nullable().describe('Longitude'),
      }),
      async execute({ location, latitude, longitude }: { location: string | null; latitude: number | null; longitude: number | null }) {
        let lat = latitude as number | undefined;
        let lon = longitude as number | undefined;
        let resolvedName = location as string | undefined;
        if ((!lat || !lon) && location) {
          const geo: any = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1`
          ).then((r) => r.json()).catch(() => null);
          if (geo?.results?.[0]) {
            lat = geo.results[0].latitude;
            lon = geo.results[0].longitude;
            resolvedName = `${geo.results[0].name}${geo.results[0].country ? ', ' + geo.results[0].country : ''}`;
          }
        }
        if (lat == null || lon == null) {
          return { error: 'Location not found' };
        }
        const wx: any = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`
        ).then((r) => r.json()).catch(() => null);
        if (!wx) return { error: 'Weather fetch failed' };
        return {
          location: { name: resolvedName ?? 'coordinates', latitude: lat, longitude: lon },
          current: {
            temperatureC: wx.current?.temperature_2m ?? null,
            windKph: wx.current?.wind_speed_10m != null ? Math.round(wx.current.wind_speed_10m * 3.6) : null,
            weatherCode: wx.current?.weather_code ?? null,
          },
          forecast: Array.isArray(wx.daily?.time)
            ? wx.daily.time.slice(0, 3).map((t: string, i: number) => ({
                date: t,
                minC: wx.daily.temperature_2m_min?.[i] ?? null,
                maxC: wx.daily.temperature_2m_max?.[i] ?? null,
                precipProbability: wx.daily.precipitation_probability_max?.[i] ?? null,
              }))
            : [],
        };
      },
    });

    const flightTool = tool({
      name: 'flight_search',
      description: 'Search example flight options between two cities or airports',
      parameters: z.object({
        origin: z.string().describe('Origin city or IATA code'),
        destination: z.string().describe('Destination city or IATA code'),
        date: z.string().nullable().describe('YYYY-MM-DD'),
        passengers: z.number().int().min(1).max(9).default(1),
      }),
      async execute({ origin, destination, date, passengers }: { origin: string; destination: string; date: string | null; passengers: number }) {
        const serpapiKey = (env?.SERPAPI_KEY as string) || '';
        if (!serpapiKey) {
          return { origin, destination, date: date ?? null, passengers, error: 'Missing SERPAPI_KEY' };
        }
        const normalizeId = (s: string) => {
          const paren = /\(([A-Za-z]{3})\)/.exec(s);
          if (paren) return paren[1].toUpperCase();
          if (/^[A-Za-z]{3}$/.test(s.trim())) return s.trim().toUpperCase();
          return s.trim();
        };
        const fromId = normalizeId(origin);
        const toId = normalizeId(destination);
        const iso = date || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const qs = new URLSearchParams({
          engine: 'google_flights',
          api_key: serpapiKey,
          departure_id: fromId,
          arrival_id: toId,
          outbound_date: iso,
          type: '2',
          currency: 'INR',
          hl: 'en',
          gl: 'in',
          deep_search: 'true',
          adults: String(passengers || 1),
          sort_by: '2',
        });
        const url = `https://serpapi.com/search.json?${qs.toString()}`;
        const json: any = await fetch(url).then((r) => r.json()).catch(() => null as any);
        const list: any[] =
          (Array.isArray(json?.best_flights) && json.best_flights) ||
          (Array.isArray(json?.cheapest_flights) && json.cheapest_flights) ||
          (Array.isArray(json?.other_flights) && json.other_flights) ||
          [];
        const flights = list.slice(0, 5).map((it: any) => {
          const segs = Array.isArray(it?.flights) ? it.flights : [];
          const first = segs[0];
          const last = segs[segs.length - 1];
          const getPrice = () => {
            const p = it?.price;
            if (p == null) return null;
            if (typeof p === 'number') return p;
            if (typeof p === 'string') {
              const n = Number(String(p).replace(/[^0-9.]/g, ''));
              return isNaN(n) ? null : n;
            }
            if (typeof p === 'object' && p) {
              const raw = (p.raw ?? (p.price_raw as any) ?? (p.value as any)) as any;
              if (raw != null) {
                const num = Number(raw);
                if (!isNaN(num)) return num;
              }
              const formatted = (p.formatted ?? (p.price as any)) as any;
              if (typeof formatted === 'string') {
                const n = Number(formatted.replace(/[^0-9.]/g, ''));
                return isNaN(n) ? null : n;
              }
            }
            return null;
          };
          const getDuration = () => {
            const td = (it as any)?.total_duration ?? (it as any)?.duration;
            if (typeof td === 'number') return td;
            if (Array.isArray(segs)) {
              const sum = segs.reduce((acc: number, s: any) => {
                const d = typeof s?.duration === 'number' ? s.duration : 0;
                return acc + d;
              }, 0);
              return sum || null;
            }
            return null;
          };
          const airlines = [...new Set(segs.map((s: any) => s?.airline).filter(Boolean))];
          return {
            airline: airlines[0] || null,
            flightNumber: null,
            departTime: first?.departure_airport?.time || null,
            arriveTime: last?.arrival_airport?.time || null,
            durationMinutes: getDuration(),
            priceINR: getPrice(),
            fareClass: null,
          };
        });
        return { origin, destination, date: iso, passengers, currency: 'INR', flights };
      },
    });

    const trainTool = tool({
      name: 'train_search',
      description: 'Search example train options between two Indian cities',
      parameters: z.object({
        origin: z.string().describe('Origin city or station'),
        destination: z.string().describe('Destination city or station'),
        date: z.string().nullable().describe('YYYY-MM-DD'),
        classCode: z.string().nullable().describe('e.g., SL, 3A, 2A, 1A'),
      }),
      async execute({ origin, destination, date, classCode }: { origin: string; destination: string; date: string | null; classCode: string | null }) {
        const apiKey = (env?.RAPIDAPI_KEY as string) || '';
        const host = 'irctc1.p.rapidapi.com';
        if (!apiKey) {
          return { origin, destination, date: date ?? null, classCode: classCode ?? null, error: 'Missing RAPIDAPI_KEY' };
        }
        const headers: Record<string, string> = {
          'x-rapidapi-key': apiKey,
          'x-rapidapi-host': host,
        };

        const stationCode = async (term: string): Promise<string | null> => {
          const url = `https://${host}/api/v1/searchStation?query=${encodeURIComponent(term)}`;
          const res: any = await fetch(url, { headers }).then((r) => r.json()).catch(() => null);
          const item = res?.data?.[0] || res?.stations?.[0] || null;
          return item?.stationCode || item?.code || null;
        };

        const from = await stationCode(origin);
        const to = await stationCode(destination);
        if (!from || !to) {
          return { origin, destination, date: date ?? null, classCode: classCode ?? null, error: 'Failed to resolve station codes' };
        }

        const iso = date || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

        const trainsBetween = async (version: 'v3' | 'v2') => {
          const path = version === 'v3' ? '/api/v3/trainBetweenStations' : '/api/v2/trainBetweenStations';
          const url = `https://${host}${path}?fromStationCode=${encodeURIComponent(from)}&toStationCode=${encodeURIComponent(to)}&dateOfJourney=${encodeURIComponent(iso)}`;
          return fetch(url, { headers }).then((r) => r.json()).catch(() => null);
        };

        let data: any = await trainsBetween('v3');
        if (!data || (!data.data && !data.trains && !Array.isArray(data))) {
          data = await trainsBetween('v2');
        }

        const arr = data?.data || data?.trains || data?.result || [];
        const trains = (Array.isArray(arr) ? arr : []).slice(0, 5).map((t: any) => ({
          trainName: t.train_name || t.trainName || t.name || null,
          trainNumber: t.train_number || t.trainNo || t.train_no || null,
          departTime: t.from?.departureTime || t.departTime || t.from_time || t.departure_time || null,
          arriveTime: t.to?.arrivalTime || t.arriveTime || t.to_time || t.arrival_time || null,
          durationMinutes:
            t.duration_minutes ||
            t.durationInMinutes ||
            (t.duration?.total ? Math.round(t.duration.total / 60) : null) ||
            null,
          classAvailable: classCode ?? (Array.isArray(t.classes) ? (t.classes.find((c: any) => c?.available)?.code || t.classes[0]?.code) : null),
          priceINR: null,
        }));

        return { origin, destination, date: iso, classCode: classCode ?? null, currency: 'INR', trains };
      },
    });

    const routeTool = tool({
      name: 'maps_route',
      description: 'Get an estimated route between two points',
      parameters: z.object({
        origin: z.string().describe('Origin as "lat,lon" or place name'),
        destination: z.string().describe('Destination as "lat,lon" or place name'),
        travelMode: z.enum(['driving', 'walking', 'bicycling']).default('driving'),
      }),
      async execute({ origin, destination, travelMode }: { origin: string; destination: string; travelMode: 'driving' | 'walking' | 'bicycling' }) {
        const parse = (s: string) => {
          const m = /^\s*(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)\s*$/.exec(s);
          if (m) return { lat: parseFloat(m[1]), lon: parseFloat(m[2]) };
          return null;
        };
        const a = parse(origin);
        const b = parse(destination);
        const R = 6371;
        const toRad = (d: number) => (d * Math.PI) / 180;
        const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
          const dLat = toRad(lat2 - lat1);
          const dLon = toRad(lon2 - lon1);
          const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
          return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
        };
        if (a && b) {
          const km = haversine(a.lat, a.lon, b.lat, b.lon);
          const speeds: Record<string, number> = { driving: 50, walking: 5, bicycling: 15 };
          const speed = speeds[travelMode] ?? 50;
          const minutes = Math.round((km / speed) * 60);
          return { origin, destination, travelMode, distanceKm: Math.round(km * 10) / 10, durationMinutes: minutes };
        }
        const apiKey = (env?.GOOGLE_MAPS_API_KEY as string) || '';
        if (apiKey) {
          const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(
            origin
          )}&destination=${encodeURIComponent(destination)}&mode=${encodeURIComponent(travelMode)}&key=${apiKey}`;
          const data = await fetch(url).then((r) => r.json()).catch(() => null);
          const leg = data?.routes?.[0]?.legs?.[0];
          if (leg) {
            const distanceKm = leg.distance?.value ? Math.round((leg.distance.value / 1000) * 10) / 10 : null;
            const durationMinutes = leg.duration?.value ? Math.round(leg.duration.value / 60) : null;
            return { origin, destination, travelMode, distanceKm, durationMinutes };
          }
        }
        return { origin, destination, travelMode, error: 'Route not available' };
      },
    });

    const serpapiMapsTool = tool({
      name: 'serpapi_maps_search',
      description: 'Search Google Maps for places/businesses and get details (via SerpApi)',
      parameters: z.object({
        query: z.string().describe('e.g., Nalanda Museum or restaurants near Patna'),
        latitude: z.number().nullable().default(null),
        longitude: z.number().nullable().default(null),
        limit: z.number().int().min(1).max(20).default(5),
      }),
      async execute({ query, latitude, longitude, limit }: { query: string; latitude: number | null; longitude: number | null; limit: number }) {
        const apiKey = (env?.SERPAPI_KEY as string) || '';
        if (!apiKey) return { query, error: 'Missing SERPAPI_KEY' };
        const params = new URLSearchParams({ engine: 'google_maps', api_key: apiKey, q: query, hl: 'en', gl: 'in' });
        if (latitude != null && longitude != null) params.set('ll', `${latitude},${longitude}`);
        const url = `https://serpapi.com/search.json?${params.toString()}`;
        const json: any = await fetch(url).then((r) => r.json()).catch(() => null as any);
        const arr = Array.isArray(json?.local_results) ? json.local_results : Array.isArray(json?.places) ? json.places : [];
        const results = arr.slice(0, limit).map((p: any) => ({
          title: p.title || p.name || null,
          rating: p.rating ?? null,
          reviews: p.reviews ?? p.user_ratings_total ?? null,
          address: p.address || (Array.isArray(p.address_lines) ? p.address_lines.join(', ') : null),
          phone: p.phone || null,
          website: p.website || null,
          type: p.type || p.category || null,
          place_id: p.place_id || null,
          data_id: p.data_id || null,
          link: p.link || p.google_maps_url || null,
          latitude: p.gps_coordinates?.latitude ?? null,
          longitude: p.gps_coordinates?.longitude ?? null,
        }));
        return { query, latitude: latitude ?? null, longitude: longitude ?? null, results };
      },
    });

    const serpapiMapsReviewsTool = tool({
      name: 'serpapi_maps_reviews',
      description: 'Fetch Google Maps reviews for a place (via SerpApi). Provide data_id if available; otherwise provide query.',
      parameters: z.object({
        data_id: z.string().nullable().default(null),
        query: z.string().nullable().default(null),
        limit: z.number().int().min(1).max(100).default(10),
        hl: z.string().default('en'),
        gl: z.string().default('in'),
      }),
      async execute({ data_id, query, limit, hl, gl }: { data_id: string | null; query: string | null; limit: number; hl: string; gl: string }) {
        const apiKey = (env?.SERPAPI_KEY as string) || '';
        if (!apiKey) return { error: 'Missing SERPAPI_KEY' };
        let id = data_id || null;
        if (!id && query) {
          const sp = new URLSearchParams({ engine: 'google_maps', api_key: apiKey, q: query, hl, gl });
          const su = `https://serpapi.com/search.json?${sp.toString()}`;
          const sjson: any = await fetch(su).then((r) => r.json()).catch(() => null as any);
          const arr = Array.isArray(sjson?.local_results) ? sjson.local_results : [];
          id = arr?.[0]?.data_id || null;
        }
        if (!id) return { error: 'Missing data_id and failed to resolve from query' };
        const rp = new URLSearchParams({ engine: 'google_maps_reviews', api_key: apiKey, data_id: id, hl, gl });
        const ru = `https://serpapi.com/search.json?${rp.toString()}`;
        const rjson: any = await fetch(ru).then((r) => r.json()).catch(() => null as any);
        const revs = Array.isArray(rjson?.reviews)
          ? rjson.reviews.slice(0, limit).map((r: any) => ({
              rating: r.rating ?? null,
              date: r.date ?? r.date_utc ?? null,
              author: r.user?.name ?? r.author?.name ?? null,
              text: r.snippet ?? r.text ?? null,
              likes: r.likes ?? null,
            }))
          : [];
        return { data_id: id, count: revs.length, reviews: revs };
      },
    });

    const serpapiTripadvisorTool = tool({
      name: 'serpapi_tripadvisor_search',
      description: 'Search Tripadvisor for destinations, attractions, restaurants, or hotels (via SerpApi)',
      parameters: z.object({
        query: z.string().describe('Query like restaurants in Patna or Nalanda attractions'),
        type: z.enum(['all', 'restaurants', 'things_to_do', 'hotels', 'destinations', 'vacation_rentals']).default('all'),
        location: z.string().nullable().default(null),
        limit: z.number().int().min(1).max(20).default(5),
        hl: z.string().default('en'),
        gl: z.string().default('in'),
      }),
      async execute({ query, type, location, limit, hl, gl }: { query: string; type: 'all' | 'restaurants' | 'things_to_do' | 'hotels' | 'destinations' | 'vacation_rentals'; location: string | null; limit: number; hl: string; gl: string }) {
        const apiKey = (env?.SERPAPI_KEY as string) || '';
        if (!apiKey) return { error: 'Missing SERPAPI_KEY' };
        const params = new URLSearchParams({ engine: 'tripadvisor', api_key: apiKey, q: query, hl, gl });
        if (location) params.set('location', location);
        const url = `https://serpapi.com/search.json?${params.toString()}`;
        const json: any = await fetch(url).then((r) => r.json()).catch(() => null as any);
        const arr = Array.isArray(json?.organic_results) ? json.organic_results : [];
        const items = arr
          .filter((x: any) => {
            if (type === 'all') return true;
            const cat = String(x?.type || x?.category || '').toLowerCase();
            if (type === 'restaurants') return cat.includes('restaurant');
            if (type === 'things_to_do') return cat.includes('thing') || cat.includes('attraction') || cat.includes('tour');
            if (type === 'hotels') return cat.includes('hotel');
            if (type === 'destinations') return cat.includes('destination') || cat.includes('city');
            if (type === 'vacation_rentals') return cat.includes('rental') || cat.includes('apartment') || cat.includes('vacation');
            return true;
          })
          .slice(0, limit)
          .map((it: any) => ({
            title: it.title || it.name || null,
            rating: it.rating ?? null,
            reviews: it.reviews ?? it.user_ratings_total ?? null,
            category: it.type || it.category || null,
            address: it.address || null,
            price: it.price ?? null,
            link: it.link || it.url || null,
          }));
        return { query, type, location: location ?? null, results: items };
      },
    });

    const serpapiEventsTool = tool({
      name: 'serpapi_events_search',
      description: 'Search Google Events for upcoming events in a city or place (via SerpApi)',
      parameters: z.object({
        query: z.string().describe('e.g., Events in Patna or Nalanda events'),
        date_filter: z.enum(['today', 'tomorrow', 'this_weekend', 'next_week', 'this_month', 'next_month']).nullable().default(null),
        limit: z.number().int().min(1).max(20).default(5),
        hl: z.string().default('en'),
        gl: z.string().default('in'),
      }),
      async execute({ query, date_filter, limit, hl, gl }: { query: string; date_filter: string | null; limit: number; hl: string; gl: string }) {
        const apiKey = (env?.SERPAPI_KEY as string) || '';
        if (!apiKey) return { error: 'Missing SERPAPI_KEY' };
        const params = new URLSearchParams({ engine: 'google_events', api_key: apiKey, q: query, hl, gl });
        if (date_filter) params.set('htichips', `date:${date_filter}`);
        const url = `https://serpapi.com/search.json?${params.toString()}`;
        const json: any = await fetch(url).then((r) => r.json()).catch(() => null as any);
        const arr = Array.isArray(json?.events_results) ? json.events_results : [];
        const events = arr.slice(0, limit).map((e: any) => ({
          title: e.title || null,
          start: e.date?.start_date || e.date?.when || null,
          end: e.date?.end_date || null,
          address: e.address || e.venue?.name || null,
          tickets: e.tickets_link || e.link || null,
          description: e.description || null,
          source: e.source || null,
        }));
        return { query, date_filter: date_filter ?? null, results: events };
      },
    });

    const serpapiHotelsTool = tool({
      name: 'serpapi_hotels_search',
      description: 'Search Google Hotels for properties in a location and dates (via SerpApi)',
      parameters: z.object({
        location: z.string().describe('City or area, e.g., Patna'),
        check_in: z.string().nullable().default(null),
        check_out: z.string().nullable().default(null),
        adults: z.number().int().min(1).max(9).default(2),
        limit: z.number().int().min(1).max(20).default(5),
        hl: z.string().default('en'),
        gl: z.string().default('in'),
      }),
      async execute({ location, check_in, check_out, adults, limit, hl, gl }: { location: string; check_in: string | null; check_out: string | null; adults: number; limit: number; hl: string; gl: string }) {
        const apiKey = (env?.SERPAPI_KEY as string) || '';
        if (!apiKey) return { error: 'Missing SERPAPI_KEY' };
        const params = new URLSearchParams({ engine: 'google_hotels', api_key: apiKey, q: location, hl, gl, currency: 'INR' });
        if (check_in) params.set('check_in_date', check_in);
        if (check_out) params.set('check_out_date', check_out);
        if (adults) params.set('adults', String(adults));
        const url = `https://serpapi.com/search.json?${params.toString()}`;
        const json: any = await fetch(url).then((r) => r.json()).catch(() => null as any);
        const arr = Array.isArray(json?.properties) ? json.properties : [];
        const hotels = arr.slice(0, limit).map((h: any) => ({
          name: h.name || null,
          rating: h.rating ?? null,
          reviews: h.reviews ?? h.user_ratings_total ?? null,
          priceINR:
            typeof h?.price === 'number'
              ? h.price
              : typeof h?.price === 'string'
              ? (Number(String(h.price).replace(/[^0-9.]/g, '')) || null)
              : h?.rate?.price_raw ?? null,
          address: h.address || h.address_line || null,
          link: h.link || h.hotel_id_link || null,
          latitude: h.gps_coordinates?.latitude ?? null,
          longitude: h.gps_coordinates?.longitude ?? null,
        }));
        return { location, check_in: check_in ?? null, check_out: check_out ?? null, adults, currency: 'INR', hotels };
      },
    });

    const serpapiImagesTool = tool({
      name: 'serpapi_images_search',
      description: 'Search Google Images and return images suitable for embedding in chat (via SerpApi)',
      parameters: z.object({
        query: z.string(),
        count: z.number().int().min(1).max(12).default(6),
        license: z.enum(['any', 'cc']).default('any'),
        size: z.enum(['any', 'large', 'medium', 'icon']).default('any'),
      }),
      async execute({ query, count, license, size }: { query: string; count: number; license: 'any' | 'cc'; size: 'any' | 'large' | 'medium' | 'icon' }) {
        const apiKey = (env?.SERPAPI_KEY as string) || '';
        if (!apiKey) return { error: 'Missing SERPAPI_KEY' };
        const params = new URLSearchParams({ engine: 'google_images', api_key: apiKey, q: query, hl: 'en', gl: 'in' });
        const tbs: string[] = [];
        if (license === 'cc') tbs.push('sur:cl');
        if (size === 'large') tbs.push('isz:l');
        else if (size === 'medium') tbs.push('isz:m');
        else if (size === 'icon') tbs.push('isz:i');
        if (tbs.length) params.set('tbs', tbs.join(','));
        const url = `https://serpapi.com/search.json?${params.toString()}`;
        const json: any = await fetch(url).then((r) => r.json()).catch(() => null as any);
        const arr = Array.isArray(json?.images_results) ? json.images_results : [];
        const images = arr
          .slice(0, count)
          .map((im: any) => ({
            title: im.title || null,
            original: im.original || im.image || null,
            thumbnail: im.thumbnail || null,
            source: im.source || im.link || null,
            displayed_link: im.displayed_link || null,
            width: im?.original_width ?? im?.width ?? null,
            height: im?.original_height ?? im?.height ?? null,
          }))
          .filter((x: any) => !!x.original);
        return { query, count: images.length, images };
      },
    });

    const agent = new Agent({
      name: 'Heritage Trip Planner',
      instructions: systemPrompt,
      model: 'o4-mini',
      tools: [
        weatherTool,
        flightTool,
        trainTool,
        routeTool,
        serpapiMapsTool,
        serpapiMapsReviewsTool,
        serpapiTripadvisorTool,
        serpapiEventsTool,
        serpapiHotelsTool,
        serpapiImagesTool,
      ],
    });

    const userText = chatMessages.length
      ? chatMessages.map((m) => `${m.role}: ${m.content}`).join('\n')
      : 'Help plan a heritage trip.';

    const stream = new ReadableStream({
      start: async (controller) => {
        const enc = new TextEncoder();
        const send = (obj: any) => controller.enqueue(enc.encode(JSON.stringify(obj) + '\n'));
        const label = (toolName: string) => {
          switch (toolName) {
            case 'serpapi_images_search':
              return 'Searching images';
            case 'flight_search':
              return 'Searching cheapest flights';
            case 'serpapi_hotels_search':
              return 'Searching hotels';
            case 'weather_get':
              return 'Fetching weather';
            case 'train_search':
              return 'Searching trains';
            case 'maps_route':
              return 'Calculating route';
            case 'serpapi_maps_search':
              return 'Searching places on Google Maps';
            case 'serpapi_maps_reviews':
              return 'Fetching Google reviews';
            case 'serpapi_tripadvisor_search':
              return 'Searching Tripadvisor';
            case 'serpapi_events_search':
              return 'Searching events';
            default:
              return `Running ${toolName}`;
          }
        };

        const onStart = (_ctx: any, tool: any) => {
          try {
            const name = (tool as any)?.name || 'tool';
            console.log('[tool_start]', name);
            send({ type: 'status', text: label(name) });
          } catch {}
        };
        const onEnd = (_ctx: any, tool: any) => {
          try {
            const name = (tool as any)?.name || 'tool';
            console.log('[tool_end]', name);
            send({ type: 'status', text: `${label(name)} — done` });
          } catch {}
        };

        agent.on('agent_tool_start', onStart);
        agent.on('agent_tool_end', onEnd);

        try {
          const result = await run(agent, userText);
          const text = typeof result.finalOutput === 'string' ? result.finalOutput : JSON.stringify(result.finalOutput);
          send({ type: 'final', text });
        } catch (err) {
          send({ type: 'final', text: 'Sorry, something went wrong while generating the response.' });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('Agent error:', error);
    return c.json({ error: 'Failed to run agent' }, 500);
  }
});

export default app;
