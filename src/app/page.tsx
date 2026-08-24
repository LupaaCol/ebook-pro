"use client";

import { useState } from "react";
import { BookOpen, Key, Image as ImageIcon, Sparkles, Download, Loader2 } from "lucide-react";
import html2pdf from "html2pdf.js";
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function Home() {
  const [topic, setTopic] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [unsplashKey, setUnsplashKey] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState("");
  const [bookData, setBookData] = useState<any>(null);

  const handleGenerate = async () => {
    if (!topic || !geminiKey || !unsplashKey) {
      alert("Por favor completa todos los campos y llaves API.");
      return;
    }
    
    setIsGenerating(true);
    setBookData(null);
    setProgress("Conectando con la IA de Google Gemini...");
    
    try {
      // 1. Generar texto e índice (Cliente-side directo a Google)
      const genAI = new GoogleGenerativeAI(geminiKey);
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
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const book = JSON.parse(text);
      
      setProgress("Buscando imágenes premium en Unsplash...");
      
      // 2. Buscar imágenes para cada capítulo (Cliente-side directo a Unsplash)
      for (let i = 0; i < book.chapters.length; i++) {
        const keyword = book.chapters[i].imageSearchKeyword;
        const imgRes = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(keyword)}&per_page=1&orientation=landscape`, {
          headers: { Authorization: `Client-ID ${unsplashKey}` }
        });
        
        if (imgRes.ok) {
          const imgData = await imgRes.json();
          if (imgData.results && imgData.results.length > 0) {
            book.chapters[i].imageUrl = imgData.results[0].urls.regular;
          } else {
            book.chapters[i].imageUrl = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=2070&auto=format&fit=crop';
          }
        }
      }
      
      setBookData(book);
      setProgress("¡Libro generado con éxito!");
    } catch (error: any) {
      console.error(error);
      alert("Error al generar el eBook. Verifica que tus llaves sean válidas.");
      setProgress("Error en la generación.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    const element = document.getElementById("book-content");
    if (!element) return;
    
    const opt = {
      margin:       0,
      filename:     'mi-ebook-premium.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-indigo-500/30 font-sans pb-20">
      <main className="max-w-6xl mx-auto p-8 pt-20">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl mb-6 border border-indigo-500/20">
            <BookOpen className="text-indigo-400 w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Fábrica de <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">eBooks con IA</span>
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            Genera libros digitales completos, formateados y listos para vender en formato PDF.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Configuración - Columna Izquierda */}
          <div className="lg:col-span-4 bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-2xl h-fit sticky top-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Key className="text-indigo-400 w-5 h-5" /> Configuración
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Google Gemini API Key</label>
                <input 
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  placeholder="Pega tu llave aquí..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Unsplash Access Key</label>
                <input 
                  type="password"
                  value={unsplashKey}
                  onChange={(e) => setUnsplashKey(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  placeholder="Tu Access Key de Unsplash..."
                />
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-neutral-800">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Sparkles className="text-cyan-400 w-5 h-5" /> Producción
              </h2>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">¿Sobre qué trata tu eBook?</label>
                <textarea 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  rows={4}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all resize-none"
                  placeholder="Ej: Dieta Keto para principiantes..."
                />
              </div>

              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:opacity-90 disabled:opacity-50 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Procesando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" /> Generar eBook
                  </>
                )}
              </button>

              {progress && (
                <p className="text-center text-xs text-neutral-500 mt-4 animate-pulse">{progress}</p>
              )}
            </div>
          </div>

          {/* Vista Previa - Columna Derecha */}
          <div className="lg:col-span-8 bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-2xl flex flex-col min-h-[600px]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ImageIcon className="text-purple-400 w-5 h-5" /> Vista Previa del eBook
              </h2>
              {bookData && (
                <button onClick={handleDownload} className="bg-white hover:bg-neutral-200 text-black text-sm font-bold py-2 px-4 rounded-lg transition-all flex items-center gap-2 shadow-lg">
                  <Download className="w-4 h-4" /> Descargar PDF
                </button>
              )}
            </div>
            
            <div className="flex-1 bg-white rounded-2xl overflow-hidden shadow-inner text-black relative">
              {!bookData ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-neutral-950">
                  <BookOpen className="w-16 h-16 text-neutral-800 mb-6" />
                  <p className="text-neutral-500 text-lg max-w-sm">
                    El diseño ultra-profesional de tu libro aparecerá aquí una vez que la IA termine de escribir y maquetar.
                  </p>
                </div>
              ) : (
                /* Contenedor del PDF (El HTML que se exportará) */
                <div id="book-content" className="w-full bg-white text-neutral-900 font-serif">
                  
                  {/* PORTADA */}
                  <div className="w-full h-[11in] flex flex-col items-center justify-center bg-neutral-900 text-white relative overflow-hidden text-center p-12" style={{ pageBreakAfter: 'always' }}>
                    {bookData.chapters[0]?.imageUrl && (
                      <img src={bookData.chapters[0].imageUrl} alt="Cover bg" className="absolute inset-0 w-full h-full object-cover opacity-20" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-900/80 to-transparent"></div>
                    <div className="relative z-10 w-full">
                      <div className="w-20 h-1 bg-indigo-500 mx-auto mb-8"></div>
                      <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tight">{bookData.title}</h1>
                      <p className="text-xl text-neutral-300 font-sans tracking-widest uppercase mb-12">La Guía Definitiva</p>
                      <div className="mt-20 inline-block border-t border-b border-white/20 py-4 px-12">
                        <p className="font-sans font-bold tracking-[0.2em]">EDICIÓN PREMIUM</p>
                      </div>
                    </div>
                  </div>

                  {/* CAPÍTULOS */}
                  {bookData.chapters.map((chapter: any, idx: number) => (
                    <div key={idx} className="w-full min-h-[11in] p-12 md:p-20 relative" style={{ pageBreakAfter: 'always' }}>
                      <div className="mb-12">
                        <span className="text-indigo-600 font-sans font-bold tracking-widest text-sm uppercase">Capítulo {idx + 1}</span>
                        <h2 className="text-4xl font-bold mt-2 text-neutral-900 leading-tight">{chapter.title}</h2>
                      </div>
                      
                      {chapter.imageUrl && (
                        <div className="w-full h-64 md:h-96 mb-12 rounded-xl overflow-hidden shadow-2xl">
                          <img src={chapter.imageUrl} alt={chapter.title} className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="prose prose-lg prose-neutral max-w-none font-serif leading-relaxed text-neutral-800">
                        {chapter.content.split('\n').map((paragraph: string, i: number) => (
                          paragraph.trim() ? <p key={i} className="mb-6">{paragraph}</p> : null
                        ))}
                      </div>
                      
                      {/* Footer de página */}
                      <div className="absolute bottom-12 left-20 right-20 flex justify-between items-center text-xs font-sans text-neutral-400 border-t border-neutral-200 pt-6">
                        <span>{bookData.title}</span>
                        <span>{idx + 1}</span>
                      </div>
                    </div>
                  ))}

                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
