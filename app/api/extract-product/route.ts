import { NextRequest, NextResponse } from 'next/server';
import { extractProductFromUrl } from '@/lib/extrair';

export async function POST(request: NextRequest) {
  console.log('🚀 API /api/extract-product chamada');
  
  try {
    const body = await request.json();
    console.log('📥 Body recebido:', body);
    
    const { url } = body;
    
    if (!url || typeof url !== 'string') {
      console.log('❌ URL inválida:', { url, type: typeof url });
      return NextResponse.json(
        { error: 'URL é obrigatória' },
        { status: 400 }
      );
    }

    console.log('🔍 Iniciando extração para URL:', url);
    const data = await extractProductFromUrl(url);
    console.log('✅ Dados extraídos com sucesso:', data);
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('💥 Erro na API extract-product:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error('Stack trace:', errorStack);
    return NextResponse.json(
      { error: 'Erro ao extrair dados do produto', details: errorMessage },
      { status: 500 }
    );
  }
}
