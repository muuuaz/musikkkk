// Cloudflare Worker: transkripsi audio dengan OpenAI Whisper
// Set secret OPENAI_API_KEY di Cloudflare Worker Settings > Variables and Secrets.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (url.pathname !== '/transcribe' || request.method !== 'POST')
      return Response.json({ error: 'Endpoint tidak ditemukan.' }, { status: 404, headers: cors });
    if (!env.OPENAI_API_KEY)
      return Response.json({ error: 'OPENAI_API_KEY belum dipasang pada Cloudflare Worker.' }, { status: 500, headers: cors });
    try {
      const incoming = await request.formData();
      const file = incoming.get('file');
      if (!(file instanceof File)) return Response.json({ error: 'File audio tidak ditemukan.' }, { status: 400, headers: cors });
      if (file.size > 25 * 1024 * 1024) return Response.json({ error: 'Ukuran audio maksimal 25 MB.' }, { status: 413, headers: cors });
      if (!file.type.startsWith('audio/')) return Response.json({ error: 'Format file harus berupa audio.' }, { status: 400, headers: cors });
      const form = new FormData();
      form.append('file', file, file.name);
      form.append('model', 'whisper-1');
      form.append('response_format', 'verbose_json');
      form.append('timestamp_granularities[]', 'word');
      const upstream = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
        body: form
      });
      const payload = await upstream.json();
      if (!upstream.ok) {
        const message = payload?.error?.message || 'Layanan transkripsi menolak audio.';
        return Response.json({ error: message }, { status: upstream.status, headers: cors });
      }
      return Response.json({ text: payload.text || '', words: payload.words || [] }, { headers: { ...cors, 'Cache-Control': 'no-store' } });
    } catch (err) {
      return Response.json({ error: 'Kesalahan Worker: ' + (err?.message || 'tidak diketahui') }, { status: 500, headers: cors });
    }
  }
};
