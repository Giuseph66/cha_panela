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
  console.log('🛒 Iniciando extração específica do Mercado Livre');
  const data: ExtractedProductData = {};

  // Tentar por JSON-LD de Product
  const jsonLd = extractJsonLd(html);
  console.log('📊 JSON-LD encontrado:', jsonLd.length, 'itens');
  
  for (const node of jsonLd) {
    const list = Array.isArray(node['@graph']) ? node['@graph'] : [node];
    for (const it of list) {
      if ((it['@type'] === 'Product') || (Array.isArray(it['@type']) && it['@type'].includes('Product'))) {
        console.log('🏷️ Produto encontrado no JSON-LD:', it.name);
        if (it.name && !data.title) data.title = String(it.name);
        if (it.image && !data.imageUrl) data.imageUrl = Array.isArray(it.image) ? it.image[0] : String(it.image);
        const offers = it.offers || (Array.isArray(it.offers) ? it.offers[0] : undefined);
        if (offers) {
          console.log('💰 Oferta encontrada:', offers.price);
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
  console.log('🔍 Tentando extrair via OG tags...');
  if (!data.title) {
    data.title = extractMetaContent(html, 'og:title') || extractOgContent(html, 'twitter:title');
    console.log('📝 Título via OG:', data.title);
  }
  if (!data.imageUrl) {
    data.imageUrl = extractMetaContent(html, 'og:image') || extractOgContent(html, 'twitter:image');
    console.log('🖼️ Imagem via OG:', data.imageUrl);
  }
  if (!data.price) {
    const ogPrice = extractMetaContent(html, 'product:price:amount') || extractOgContent(html, 'twitter:data1');
    const p = parsePrice(ogPrice);
    if (p != null) data.price = p;
    console.log('💰 Preço via OG:', data.price);
  }
  
  // Meta original price (se existir)
  if (data.originalPrice == null) {
    const ogOriginal = extractMetaContent(html, 'product:original_price:amount');
    const op = parsePrice(ogOriginal);
    if (op != null) data.originalPrice = op;
  }

  // Regex em scripts embutidos para Mercado Livre
  console.log('🔍 Tentando extrair via regex específicas do ML...');
  
  // Título via regex
  if (!data.title) {
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      data.title = titleMatch[1].trim();
      console.log('📝 Título via regex:', data.title);
    }
  }
  
  // Preço via regex específicas do ML
  if (!data.price) {
    const pricePatterns = [
      /"price"\s*:\s*([0-9]+[\.,]?[0-9]*)/i,
      /"amount"\s*:\s*([0-9]+[\.,]?[0-9]*)/i,
      /"value"\s*:\s*([0-9]+[\.,]?[0-9]*)/i,
      /R\$\s*([0-9]+[\.,]?[0-9]*)/i,
      /preço[^>]*>R\$\s*([0-9]+[\.,]?[0-9]*)/i
    ];
    
    for (const pattern of pricePatterns) {
      const match = html.match(pattern);
      if (match) {
        const price = parsePrice(match[1]);
        if (price != null) {
          data.price = price;
          console.log('💰 Preço via regex:', data.price, 'padrão:', pattern);
          break;
        }
      }
    }
  }
  
  // Imagem via regex
  if (!data.imageUrl) {
    const imgPatterns = [
      /<img[^>]+src=["']([^"']*mlstatic[^"']*)["'][^>]*>/i,
      /<img[^>]+src=["']([^"']*mercadolivre[^"']*)["'][^>]*>/i,
      /"image"\s*:\s*["']([^"']+)["']/i
    ];
    
    for (const pattern of imgPatterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        data.imageUrl = match[1];
        console.log('🖼️ Imagem via regex:', data.imageUrl);
        break;
      }
    }
  }

  // Regex em scripts embutidos para preço original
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

  console.log('✅ Dados finais extraídos do ML:', data);
  return data;
}

// Função para extrair usando API externa de scraping
async function extractWithExternalAPI(url: string): Promise<ExtractedProductData> {
  console.log('🌐 Tentando extrair com API externa...');
  
  try {
    const response = await fetch('https://send-email.neurelix.com.br/api/scrape-product', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url })
    });
    
    if (!response.ok) {
      throw new Error(`API externa falhou: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Erro desconhecido da API');
    }
    
    console.log('✅ Dados extraídos com API externa:', result.data);
    
    return {
      title: result.data.title,
      price: result.data.price,
      imageUrl: result.data.imageUrl
    };
    
  } catch (error) {
    console.error('💥 Erro com API externa:', error);
    throw error;
  }
}

export async function extractProductFromUrl(url: string): Promise<ExtractedProductData> {
  console.log('🌐 extractProductFromUrl iniciado para:', url);
  
  // Primeiro, tentar com fetch simples
  try {
    console.log('📡 Tentando fetch simples primeiro...');
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Upgrade-Insecure-Requests': '1'
      },
      cache: 'no-store',
      redirect: 'follow'
    });
    
    console.log('📨 Resposta fetch:', { 
      status: res.status, 
      ok: res.ok,
      statusText: res.statusText,
      headers: Object.fromEntries(res.headers.entries())
    });
    
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    
    const html = await res.text();
    console.log('📄 HTML recebido, tamanho:', html.length);
    
    // Verificar se é uma página de erro ou bloqueio
    if (html.length < 50000) {
      console.log('⚠️ HTML muito pequeno, pode ser página de erro');
      console.log('📄 Primeiros 500 caracteres:', html.substring(0, 500));
    }
    
    // Verificar se contém indicadores de bloqueio
    if (html.includes('blocked') || html.includes('captcha') || html.includes('bot detection')) {
      console.log('🚫 Possível bloqueio detectado no HTML');
    }
    
    // Log específico para debug do problema do Vercel
    console.log('🔍 Debug Vercel - HTML recebido:');
    console.log('📏 Tamanho:', html.length, 'caracteres');
    console.log('🏷️ Contém "Filamento"?:', html.includes('Filamento'));
    console.log('🏷️ Contém "Petg"?:', html.includes('Petg'));
    console.log('🏷️ Contém "Masterprint"?:', html.includes('Masterprint'));
    console.log('💰 Contém "76.62"?:', html.includes('76.62'));
    console.log('📊 Contém JSON-LD?:', html.includes('application/ld+json'));
    console.log('📄 Primeiros 1000 caracteres:', html.substring(0, 1000));

    if (/mercadolivre\.com(\.br)?/i.test(url) || /meli\.com(\.br)?/i.test(url)) {
      console.log('🛒 Detectado Mercado Livre, usando extractor específico');
      const data = await extractFromMercadoLivre(html);
      console.log('✅ Dados ML extraídos:', data);
      
      // Se não conseguiu extrair dados úteis, tentar com API externa
      if (!data.title || data.title === 'Mercado Livre' || !data.price) {
        console.log('⚠️ Dados insuficientes com fetch, tentando API externa...');
        return await extractWithExternalAPI(url);
      }
      
      return data;
    }

    console.log('🔧 Usando fallback genérico');
    // Fallback genérico (OG tags)
    const data: ExtractedProductData = {
      title: extractMetaContent(html, 'og:title') || extractOgContent(html, 'twitter:title'),
      imageUrl: extractMetaContent(html, 'og:image') || extractOgContent(html, 'twitter:image'),
    };
    const ogPrice = extractMetaContent(html, 'product:price:amount') || extractOgContent(html, 'twitter:data1');
    const p = parsePrice(ogPrice);
    if (p != null) data.price = p;
    
    console.log('✅ Dados genéricos extraídos:', data);
    return data;
    
  } catch (error) {
    console.error('💥 Erro com fetch simples:', error);
    console.log('🔄 Tentando com API externa como fallback...');
    
    // Se fetch falhar, tentar com API externa
    try {
      return await extractWithExternalAPI(url);
    } catch (apiError) {
      console.error('💥 Erro também com API externa:', apiError);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      throw new Error(`Falha tanto com fetch simples quanto com API externa: ${errorMessage}`);
    }
  }
}


