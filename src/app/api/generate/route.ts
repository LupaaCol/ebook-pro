import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: Request) {
  try {
    const { topic, geminiKey } = await request.json();

    if (!topic || !geminiKey) {
      return NextResponse.json({ error: 'Faltan parámetros.' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(geminiKey);
    // Usaremos gemini-1.5-flash que es rápido y gratuito
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Actúa como un escritor experto de best-sellers de no ficción.
Tu tarea es escribir el contenido de un eBook corto (aprox. 3-4 capítulos cortos) sobre este tema: "${topic}".

Devuelve la respuesta estrictamente en formato JSON válido, con la siguiente estructura:
{
  "title": "El título del libro",
  "chapters": [
    {
      "title": "Título del capítulo",
      "content": "Contenido completo y detallado del capítulo en texto plano (varios párrafos). Asegúrate de que sea muy profesional, fácil de leer y aporte mucho valor.",
      "imageSearchKeyword": "Una o dos palabras en inglés (ej. 'salad', 'office', 'workout') para buscar una foto ilustrativa en Unsplash."
    }
  ]
}

No incluyas nada más en tu respuesta que el puro JSON válido (sin backticks ni markdown de código).`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Limpiar markdown si Gemini lo envuelve en ```json ... ```
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const parsedData = JSON.parse(text);

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('Error in generate API:', error);
    return NextResponse.json(
      { error: 'Error al generar contenido con Gemini. Verifica tu API Key.' },
      { status: 500 }
    );
  }
}
