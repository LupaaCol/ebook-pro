import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { keyword, unsplashKey } = await request.json();

    if (!keyword || !unsplashKey) {
      return NextResponse.json({ error: 'Faltan parámetros.' }, { status: 400 });
    }

    const res = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&per_page=1&orientation=landscape`, {
      headers: {
        Authorization: `Client-ID ${unsplashKey}`
      }
    });

    const data = await res.json();
    
    if (data.results && data.results.length > 0) {
      return NextResponse.json({ imageUrl: data.results[0].urls.regular });
    } else {
      // Fallback a una imagen por defecto si no encuentra nada
      return NextResponse.json({ imageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=2070&auto=format&fit=crop' });
    }
  } catch (error: any) {
    console.error('Error in Unsplash API:', error);
    return NextResponse.json(
      { error: 'Error al buscar imagen.' },
      { status: 500 }
    );
  }
}
