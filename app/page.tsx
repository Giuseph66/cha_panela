'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Verificar se há dados de convidado no localStorage
    const checkGuestData = () => {
      try {
        const guestData = localStorage.getItem('guestData');
        if (guestData) {
          const guest = JSON.parse(guestData);
          if (guest.slug) {
            console.log('🎉 Convidado encontrado, redirecionando para:', guest.slug);
            router.push(`/i/${guest.slug}`);
            return;
          }
        }
      } catch (error) {
        console.log('❌ Erro ao verificar dados do convidado:', error);
      }
      setIsLoading(false);
    };

    checkGuestData();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando seu convite...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50 flex items-center justify-center px-4">
      <div className="text-center max-w-4xl">
        {/* Header Principal */}
        <div className="mb-12">
          <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-400 to-blue-400 rounded-full flex items-center justify-center">
              <span className="text-2xl">🎉</span>
            </div>
          </div>
          <h1 className="text-6xl font-bold text-gray-800 mb-4">
            Você foi convidado!
          </h1>
          <p className="text-2xl text-gray-600 mb-8">
            Para um chá de panela especial
          </p>
        </div>

        {/* Cards de Ação */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-4xl mb-4">📧</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">Recebeu um convite?</h3>
            <p className="text-gray-600 mb-6">
              Clique no link que recebeu por WhatsApp, email ou mensagem para acessar seu convite personalizado.
            </p>
            <div className="bg-pink-50 rounded-lg p-4 text-sm text-pink-700">
              💡 <strong>Dica:</strong> O link contém informações específicas para você!
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="text-4xl mb-4">🎁</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">Lista de Presentes</h3>
            <p className="text-gray-600 mb-6">
              Veja os presentes sugeridos, confirme sua presença e reserve o presente que deseja dar.
            </p>
            <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-700">
              ✨ <strong>Facilidade:</strong> Tudo em um só lugar!
            </div>
          </div>
        </div>

        {/* Informações do Evento */}
        <div className="bg-white rounded-2xl p-8 shadow-lg mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Sobre o Evento</h2>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="p-4">
              <div className="text-3xl mb-2">📅</div>
              <h4 className="font-semibold text-gray-800 mb-2">Data</h4>
              <p className="text-gray-600">A ser definida</p>
            </div>
            <div className="p-4">
              <div className="text-3xl mb-2">📍</div>
              <h4 className="font-semibold text-gray-800 mb-2">Local</h4>
              <p className="text-gray-600">A ser definido</p>
            </div>
            <div className="p-4">
              <div className="text-3xl mb-2">⏰</div>
              <h4 className="font-semibold text-gray-800 mb-2">Horário</h4>
              <p className="text-gray-600">A ser definido</p>
            </div>
          </div>
        </div>

        {/* Recursos */}
        <div className="bg-white rounded-2xl p-8 shadow-lg mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">O que você pode fazer</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
              <span className="text-pink-500 font-bold text-lg">✓</span>
              <span className="text-gray-700">Confirmar sua presença (RSVP)</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-500 font-bold text-lg">✓</span>
              <span className="text-gray-700">Ver a lista de presentes sugeridos</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <span className="text-green-500 font-bold text-lg">✓</span>
              <span className="text-gray-700">Reservar um presente</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <span className="text-purple-500 font-bold text-lg">✓</span>
              <span className="text-gray-700">Ver informações do evento</span>
            </div>
          </div>
        </div>


        {/* Footer */}
        <div className="mt-12 text-sm text-gray-500">
          <p>💝 Feito com carinho para tornar seu chá de panela ainda mais especial</p>
        </div>
      </div>
    </div>
  );
}

