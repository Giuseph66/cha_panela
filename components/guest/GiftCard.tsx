'use client';

import { GiftItem } from '@/lib/types';
import { Gift, ExternalLink, Check, X } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';

interface GiftCardProps {
  gift: GiftItem;
  guestId: string;
  onReserve: (giftId: string) => Promise<void>;
  onPurchase: (giftId: string) => Promise<void>;
  onViewLink: (giftId: string) => void;
  onRelease: (giftId: string) => Promise<void>;
  // removed watch button
}

export default function GiftCard({ gift, guestId, onReserve, onPurchase, onViewLink, onRelease }: GiftCardProps) {
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isReservedByMe = gift.reservedByGuestId === guestId;
  const isReservedByOther = gift.status === 'reserved' && !isReservedByMe;
  const isPurchased = gift.status === 'purchased';
  // watch feature removed

  const handleReserve = async () => {
    setLoading(true);
    try {
      await onReserve(gift.id);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!confirm('Confirmar que você comprou este item?')) return;
    setLoading(true);
    try {
      await onPurchase(gift.id);
    } finally {
      setLoading(false);
    }
  };

  const handleViewLink = () => {
    if (gift.linkUrl) {
      onViewLink(gift.id);
      window.open(gift.linkUrl, '_blank');
    }
  };

  // watch feature removed

  const handleRelease = async () => {
    if (!confirm('Remover sua reserva deste item?')) return;
    setLoading(true);
    try {
      await onRelease(gift.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200">
      {gift.imageUrl && (
        <div
          className="mb-4 rounded-xl overflow-hidden h-48 bg-gray-100 cursor-pointer"
          onClick={() => setIsModalOpen(true)}
        >
          <img src={gift.imageUrl} alt={gift.title} className="w-full h-full object-cover" />
        </div>
      )}
      
      <div className="flex items-start gap-3 mb-3">
        <Gift className="w-6 h-6 text-pink-500 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-gray-800">{gift.title}</h4>
          {gift.description && (
            <p className="text-sm text-gray-600 mt-1">{gift.description}</p>
          )}
          {gift.price && (
            <p className="text-lg font-bold text-pink-600 mt-2">
              R$ {gift.price.toFixed(2)}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        {isPurchased && (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            <Check className="w-3 h-3" />
            Comprado
          </span>
        )}
        {isReservedByMe && !isPurchased && (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            Reservado por você
          </span>
        )}
        {isReservedByOther && (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
            Reservado
          </span>
        )}
        {gift.status === 'available' && (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            Disponível
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {gift.linkUrl && (
          <button
            onClick={handleViewLink}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Ver Item
          </button>
        )}
        {/* observar removido */}
        
        {gift.status === 'available' && (
          <button
            onClick={handleReserve}
            disabled={loading}
            className="flex-1 bg-pink-500 hover:bg-pink-600 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Reservando...' : 'Reservar'}
          </button>
        )}
        
        {isReservedByMe && !isPurchased && (
          <button
            onClick={handlePurchase}
            disabled={loading}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Confirmando...' : 'Confirmar Compra'}
          </button>
        )}

        {isReservedByMe && !isPurchased && (
          <button
            onClick={handleRelease}
            disabled={loading}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Removendo...' : 'Remover Reserva'}
          </button>
        )}
      </div>

      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          aria-modal="true"
          role="dialog"
        >
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl max-w-2xl w-[92%] md:w-[720px] overflow-hidden">
            <button
              aria-label="Fechar"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/90 shadow hover:bg-white"
            >
              <X className="w-5 h-5 text-gray-700" />
            </button>

            {gift.imageUrl && (
              <div className="bg-gray-100">
                <img src={gift.imageUrl} alt={gift.title} className="w-full max-h-[60vh] object-contain" />
              </div>
            )}

            <div className="p-5 space-y-3">
              <h4 className="text-xl font-semibold text-gray-800">{gift.title}</h4>
              {gift.description && (
                <p className="text-gray-600">{gift.description}</p>
              )}
              {gift.price && (
                <p className="text-lg font-bold text-pink-600">R$ {gift.price.toFixed(2)}</p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {isPurchased && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                    <Check className="w-3 h-3" />
                    Comprado
                  </span>
                )}
                {isReservedByMe && !isPurchased && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                    Reservado por você
                  </span>
                )}
                {isReservedByOther && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                    Reservado
                  </span>
                )}
                {gift.status === 'available' && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                    Disponível
                  </span>
                )}
              </div>

              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {gift.linkUrl && (
                  <button
                    onClick={() => { onViewLink(gift.id); window.open(gift.linkUrl!, '_blank'); }}
                    className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Ver Item
                  </button>
                )}
                {gift.status === 'available' && (
                  <button
                    onClick={async () => { await handleReserve(); setIsModalOpen(false); }}
                    disabled={loading}
                    className="bg-pink-500 hover:bg-pink-600 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Reservando...' : 'Reservar'}
                  </button>
                )}
                {isReservedByMe && !isPurchased && (
                  <button
                    onClick={async () => { await handlePurchase(); setIsModalOpen(false); }}
                    disabled={loading}
                    className="bg-green-500 hover:bg-green-600 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Confirmando...' : 'Confirmar Compra'}
                  </button>
                )}

                {isReservedByMe && !isPurchased && (
                  <button
                    onClick={async () => { await handleRelease(); setIsModalOpen(false); }}
                    disabled={loading}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Removendo...' : 'Remover Reserva'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

