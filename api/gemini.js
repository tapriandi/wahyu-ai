const MAX_BODY_BYTES = 4_000_000;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Gunakan POST.' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY belum diatur di server.' });
  }

  try {
    let body = req.body;
    if (body === undefined) {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += Buffer.byteLength(chunk);
        if (size > MAX_BODY_BYTES) {
          return res.status(413).json({ error: 'Gambar terlalu besar. Gunakan gambar di bawah 2,8 MB.' });
        }
        chunks.push(Buffer.from(chunk));
      }
      body = Buffer.concat(chunks).toString('utf8');
    }
    if (Buffer.byteLength(typeof body === 'string' ? body : JSON.stringify(body)) > MAX_BODY_BYTES) {
      return res.status(413).json({ error: 'Gambar terlalu besar. Gunakan gambar di bawah 2,8 MB.' });
    }
    if (typeof body === 'string') {
      try { body = JSON.parse(body); }
      catch { return res.status(400).json({ error: 'JSON tidak valid.' }); }
    }
    const parts = body?.contents?.[0]?.parts;
    const image = parts?.[1]?.inlineData;
    if (!Array.isArray(parts) || parts.length !== 2 ||
        typeof parts[0]?.text !== 'string' || parts[0].text.length > 6000 ||
        !['image/png', 'image/jpeg', 'image/webp'].includes(image?.mimeType) ||
        typeof image?.data !== 'string' || !image.data.length ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(image.data) ||
        !body?.generationConfig?.responseSchema) {
      return res.status(400).json({ error: 'Payload gambar tidak valid. Gunakan PNG, JPEG, atau WebP.' });
    }
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: body.generationConfig.responseSchema,
            maxOutputTokens: 2048,
          },
        }),
        signal: AbortSignal.timeout(45_000),
      },
    );
    if (!response.ok) {
      return res.status(response.status === 429 ? 429 : 502).json({
        error: response.status === 429 ? 'Kuota AI habis. Coba lagi nanti.' : 'Layanan AI gagal memproses gambar.',
      });
    }
    return res.status(200).json(await response.json());
  } catch (error) {
    return res.status(error.name === 'TimeoutError' ? 504 : 502).json({
      error: error.name === 'TimeoutError' ? 'Layanan AI melewati batas waktu.' : 'Gagal menghubungi layanan AI.',
    });
  }
}
