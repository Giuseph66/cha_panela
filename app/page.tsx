'use client';

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50 flex items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold text-gray-800 mb-6">
          Sistema de Convites
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Plataforma completa para gerenciar convites de chá de panela com lista de presentes integrada
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/admin/login"
            className="bg-gradient-to-r from-pink-500 to-blue-500 hover:from-pink-600 hover:to-blue-600 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            Acessar Painel Admin
          </Link>
        </div>

        <div className="mt-12 bg-white rounded-2xl p-8 shadow-lg text-left">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Recursos</h2>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>Painel administrativo completo para gerenciar convites, convidados e presentes</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>Páginas personalizadas para cada convidado com link único</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>Sistema de RSVP (confirmação de presença)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>Lista de presentes com reserva e confirmação de compra</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>Analytics com visualizações e taxa de conversão</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>Contagem regressiva para o evento</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>FAQ personalizável</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-pink-500 font-bold">✓</span>
              <span>Preparado para integração com Firebase e WhatsApp</span>
            </li>
          </ul>
        </div>

        <div className="mt-8 text-sm text-gray-600">
          <p>Modo Demo - Dados armazenados localmente no navegador</p>
        </div>
      </div>
    </div>
  );
}

