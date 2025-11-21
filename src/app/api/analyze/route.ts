import { NextResponse } from 'next/server';
import { load } from 'cheerio';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

type PageData = {
  title: string;
  metaDescription: string;
  h1: string[];
  h2: string[];
  wordCount: number;
  imageCount: number;
  internalLinks: number;
  externalLinks: number;
  contentPreview: string;
  url: string;
};

function normalizeUrl(url: string) {
  let value = url.trim();
  if (!value.startsWith('http://') && !value.startsWith('https://')) {
    value = `https://${value}`;
  }
  return value;
}

function extractPageData(html: string, url: string): PageData {
  const $ = load(html);
  const title = $('title').first().text().trim() || 'Tidak ada';
  const metaDescription =
    $('meta[name="description"]').attr('content')?.trim() || 'Tidak ada';
  const h1 = $('h1')
    .map((_, el) => $(el).text().trim())
    .get()
    .filter(Boolean);
  const h2 = $('h2')
    .map((_, el) => $(el).text().trim())
    .get()
    .filter(Boolean)
    .slice(0, 5);

  const bodyText = $('body').text().replace(/\s+/g, ' ').trim();
  const words = bodyText ? bodyText.split(' ').filter(Boolean) : [];
  const contentPreview = bodyText.slice(0, 500);

  const baseHost = new URL(url).hostname.replace(/^www\./, '');
  let internalLinks = 0;
  let externalLinks = 0;

  $('a[href]').each((_, el) => {
    const rawHref = $(el).attr('href');
    if (!rawHref) return;
    const href = rawHref.trim();
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

    try {
      const parsed = new URL(href, url);
      const isInternal =
        parsed.hostname.replace(/^www\./, '') === baseHost ||
        !parsed.hostname;
      if (isInternal) internalLinks += 1;
      else externalLinks += 1;
    } catch {
      internalLinks += 1;
    }
  });

  return {
    title,
    metaDescription,
    h1,
    h2,
    wordCount: words.length,
    imageCount: $('img').length,
    internalLinks,
    externalLinks,
    contentPreview,
    url,
  };
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: 'OPENAI_API_KEY belum diset di environment' },
      { status: 500 },
    );
  }

  try {
    const body = await request.json();
    const url = typeof body?.url === 'string' ? body.url : '';
    if (!url.trim()) {
      return NextResponse.json(
        { error: 'Mohon masukkan URL yang valid' },
        { status: 400 },
      );
    }

    let normalized: string;
    try {
      normalized = normalizeUrl(url);
      const parsed = new URL(normalized);
      normalized = parsed.toString();
    } catch {
      return NextResponse.json(
        { error: 'Format URL tidak valid' },
        { status: 400 },
      );
    }

    const response = await fetch(normalized, {
      headers: {
        'User-Agent': 'SEOAnalyzerBot/1.0 (+https://vercel.com)',
        Accept: 'text/html,application/xhtml+xml',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Gagal mengambil data dari URL tersebut' },
        { status: 400 },
      );
    }

    const html = await response.text();
    const pageData = extractPageData(html, normalized);

    const prompt = `Sebagai pakar SEO, analisis data halaman berikut dan berikan penilaian yang terstruktur.

DATA HALAMAN:
${JSON.stringify(pageData, null, 2)}

Kembalikan JSON dengan struktur:
{
  "overallScore": number (0-100),
  "scoreCategory": "Excellent" | "Good" | "Fair" | "Poor",
  "strengths": ["3-5 kekuatan utama"],
  "issues": [
    {
      "severity": "Critical" | "Warning" | "Info",
      "title": "string",
      "description": "string",
      "recommendation": "string"
    }
  ],
  "metrics": {
    "titleScore": number (0-100),
    "metaScore": number (0-100),
    "headingScore": number (0-100),
    "contentScore": number (0-100),
    "technicalScore": number (0-100)
  },
  "recommendations": ["5-7 rekomendasi prioritas"]
}

Fokus pada panjang title/meta, struktur heading, kualitas konten, optimasi gambar, internal linking, serta aspek teknis dan readability.
Pastikan hanya mengembalikan JSON valid tanpa penjelasan tambahan.`;

    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are an experienced SEO consultant who memberikan analisis komprehensif dan to-the-point.',
        },
        { role: 'user', content: prompt },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Tidak ada respons dari OpenAI');
    }

    const seoAnalysis = JSON.parse(content);

    return NextResponse.json({
      pageData,
      seoAnalysis,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Analyze API error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menganalisis URL' },
      { status: 500 },
    );
  }
}
