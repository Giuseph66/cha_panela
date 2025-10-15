'use server';

// Tipos de retorno da extração
export interface ExtractedProductData {
  title?: string;
  price?: number;
  imageUrl?: string;
  currency?: string;
  originalPrice?: number;
}

// Utilitário simples para extrair JSON de <script type="application/ld+json">
function extractJsonLd(html: string): Record<string, unknown>[] {
  const results: Record<string, unknown>[] = [];
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html))) {
    const raw = match[1].trim();
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) results.push(...parsed);
      else results.push(parsed);
    } catch {}
  }
  return results;
}

function extractMetaContent(html: string, property: string): string | undefined {
  const regex = new RegExp(`<meta[^>]+property=["']${property}["'][^>]*content=["']([^"']+)["'][^>]*>`, 'i');
  const m = html.match(regex);
  return m?.[1];
}

function extractOgContent(html: string, name: string): string | undefined {
  const regex = new RegExp(`<meta[^>]+name=["']${name}["'][^>]*content=["']([^"']+)["'][^>]*>`, 'i');
  const m = html.match(regex);
  return m?.[1];
}

function parsePrice(value?: string): number | undefined {
  if (!value) return undefined;
  // Remove currency symbols and normalize decimal separator
  const cleaned = value.replace(/[^0-9,\.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

// Nota: helpers exportados aqui devem ser async quando este arquivo é um Server Action module

export async function extractFromMercadoLivre(html: string): Promise<ExtractedProductData> {
  const data: ExtractedProductData = {};

  // Tentar por JSON-LD de Product
  const jsonLd = extractJsonLd(html);
  for (const node of jsonLd) {
    const list = Array.isArray(node['@graph']) ? node['@graph'] : [node];
    for (const it of list) {
      if ((it['@type'] === 'Product') || (Array.isArray(it['@type']) && it['@type'].includes('Product'))) {
        if (it.name && !data.title) data.title = String(it.name);
        if (it.image && !data.imageUrl) data.imageUrl = Array.isArray(it.image) ? it.image[0] : String(it.image);
        const offers = it.offers || (Array.isArray(it.offers) ? it.offers[0] : undefined);
        if (offers) {
          if (offers.price && data.price == null) data.price = parsePrice(String(offers.price));
          if (offers.priceCurrency && !data.currency) data.currency = String(offers.priceCurrency);
          // priceSpecification pode conter o preço de lista
          const priceSpec = offers.priceSpecification || offers.priceSpecifications;
          const specs = Array.isArray(priceSpec) ? priceSpec : (priceSpec ? [priceSpec] : []);
          for (const spec of specs) {
            const type = String(spec.priceType || spec['@type'] || '').toUpperCase();
            if ((/LIST/.test(type) || /ORIGINAL/.test(type) || /REFERENCE/.test(type)) && data.originalPrice == null) {
              data.originalPrice = parsePrice(String(spec.price || spec.amount));
            }
          }
        }
      }
    }
  }

  // Fallback: OG tags
  if (!data.title) data.title = extractMetaContent(html, 'og:title') || extractOgContent(html, 'twitter:title');
  if (!data.imageUrl) data.imageUrl = extractMetaContent(html, 'og:image') || extractOgContent(html, 'twitter:image');
  if (!data.price) {
    const ogPrice = extractMetaContent(html, 'product:price:amount') || extractOgContent(html, 'twitter:data1');
    const p = parsePrice(ogPrice);
    if (p != null) data.price = p;
  }
  // Meta original price (se existir)
  if (data.originalPrice == null) {
    const ogOriginal = extractMetaContent(html, 'product:original_price:amount');
    const op = parsePrice(ogOriginal);
    if (op != null) data.originalPrice = op;
  }

  // Regex em scripts embutidos
  if (data.originalPrice == null) {
    const m = html.match(/"original_price"\s*:\s*([0-9]+[\.,]?[0-9]*)/i);
    if (m) {
      const op = parsePrice(m[1]);
      if (op != null) data.originalPrice = op;
    }
  }

  // Preferir preço original, se disponível
  if (data.originalPrice != null) {
    data.price = data.originalPrice;
  }

  return data;
}

export async function extractProductFromUrl(url: string): Promise<ExtractedProductData> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
      'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7'
    },
    cache: 'no-store',
  });
  const html = await res.text();

  if (/mercadolivre\.com(\.br)?/i.test(url) || /meli\.com(\.br)?/i.test(url)) {
    return extractFromMercadoLivre(html);
  }

  // Fallback genérico (OG tags)
  const data: ExtractedProductData = {
    title: extractMetaContent(html, 'og:title') || extractOgContent(html, 'twitter:title'),
    imageUrl: extractMetaContent(html, 'og:image') || extractOgContent(html, 'twitter:image'),
  };
  const ogPrice = extractMetaContent(html, 'product:price:amount') || extractOgContent(html, 'twitter:data1');
  const p = parsePrice(ogPrice);
  if (p != null) data.price = p;
  return data;
}


