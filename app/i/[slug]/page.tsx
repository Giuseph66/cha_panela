'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { driver } from '@/lib/data';
import { Invite, Guest, GiftItem } from '@/lib/types';
import Countdown from '@/components/guest/Countdown';
import RSVPForm from '@/components/guest/RSVPForm';
import GiftCard from '@/components/guest/GiftCard';
import FAQ from '@/components/guest/FAQ';
import { useToast } from '@/lib/hooks/useToast';
import { MapPin, Shirt, UtensilsCrossed, Heart } from 'lucide-react';

export default function GuestInvitePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const token = searchParams.get('t') || '';

  const [guest, setGuest] = useState<Guest | null>(null);
  const [invite, setInvite] = useState<Invite | null>(null);
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'assigned'>('all');
  const [loading, setLoading] = useState(true);

  const { showToast, ToastContainer } = useToast();

  // Evita chamadas duplicadas em StrictMode e em transições de slug/token
  const lastRunKeyRef = useRef<string | null>(null);
  const isLoadingRef = useRef(false);

  const loadData = useCallback(async (currentSlug: string, currentToken: string) => {
    try {
      console.log('🔍 Buscando guest:', { currentSlug, currentToken });
      const guestData = await driver.getGuestBySlug(currentSlug, currentToken);
      console.log('👤 Guest encontrado:', guestData);
      
      if (!guestData) {
        showToast('Convite não encontrado ou token inválido', 'error');
        return; // finalizar early
      }

      setGuest(guestData);

      let inviteData: Invite | null = null;
      if (guestData.inviteId) {
        console.log('🔍 Buscando invite por ID:', guestData.inviteId);
        inviteData = await driver.getInvite(guestData.inviteId);
      }
      if (!inviteData) {
        console.log('🔍 Buscando todos os invites...');
        const allInvites = await driver.getInvites();
        console.log('📋 Total de invites:', allInvites.length);
        inviteData =
          allInvites.find((i: Invite) => i.guestId === guestData.id)
          || allInvites.find((i: Invite) => Array.isArray(i.guestIds) && i.guestIds.includes(guestData.id))
          || null;
      }
      console.log('📨 Invite final:', inviteData);
      
      if (inviteData) {
        setInvite(inviteData);
        await driver.logView(inviteData.id);
      }

      console.log('🔍 Buscando gifts...');
      const allGifts = await driver.getGifts();
      console.log('🎁 Total de gifts:', allGifts.length);
      setGifts(allGifts);
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
      showToast('Erro ao carregar dados', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!slug) return;

    // Persiste e reutiliza o token no mobile (caso o parâmetro ?t seja perdido)
    let effectiveToken = token || '';
    try {
      if (typeof window !== 'undefined') {
        const storageKey = `guest_token:${slug}`;
        if (effectiveToken) {
          window.localStorage.setItem(storageKey, effectiveToken);
        } else {
          const saved = window.localStorage.getItem(storageKey);
          if (saved) effectiveToken = saved;
        }
      }
    } catch {}

    const key = `${slug}|${effectiveToken}`;

    // Evita reentrância e duplicidade em dev/StrictMode
    if (isLoadingRef.current) return;
    if (lastRunKeyRef.current === key) return;
    lastRunKeyRef.current = key;
    isLoadingRef.current = true;

    loadData(slug as string, effectiveToken).finally(() => {
      isLoadingRef.current = false;
    });
  }, [slug, token, loadData]);

  const handleRSVP = async (status: 'yes' | 'no' | 'maybe') => {
    if (!guest || !invite) return;
    
    try {
      await driver.saveRSVP(guest.id, status);
      await driver.logRSVP(invite.id, status);
      setGuest({ ...guest, rsvpStatus: status });
      showToast('Resposta registrada com sucesso!', 'success');
    } catch {
      showToast('Erro ao registrar resposta', 'error');
    }
  };

  const handleReserve = async (giftId: string) => {
    if (!guest) return;

    const gift = gifts.find(g => g.id === giftId);
    if (!gift) return;

    if (gift.status !== 'available') {
      showToast('Este item não está mais disponível', 'error');
      return;
    }

    try {
      const updatedGift = {
        ...gift,
        status: 'reserved' as const,
        reservedByGuestId: guest.id,
      };
      await driver.saveGift(updatedGift);
      setGifts(gifts.map(g => g.id === giftId ? updatedGift : g));
      showToast('Item reservado com sucesso!', 'success');
    } catch {
      showToast('Erro ao reservar item', 'error');
    }
  };

  const handlePurchase = async (giftId: string) => {
    if (!guest) return;

    const gift = gifts.find(g => g.id === giftId);
    if (!gift || gift.reservedByGuestId !== guest.id) {
      showToast('Você não pode confirmar a compra deste item', 'error');
      return;
    }

    try {
      const updatedGift = {
        ...gift,
        status: 'purchased' as const,
        purchasedByGuestId: guest.id,
      };
      await driver.saveGift(updatedGift);
      setGifts(gifts.map(g => g.id === giftId ? updatedGift : g));
      showToast('Compra confirmada! Obrigado!', 'success');
    } catch {
      showToast('Erro ao confirmar compra', 'error');
    }
  };

  const handleRelease = async (giftId: string) => {
    if (!guest) return;
    const gift = gifts.find(g => g.id === giftId);
    if (!gift || gift.reservedByGuestId !== guest.id) return;

    try {
      await driver.saveGift({
        ...gift,
        status: 'available',
        reservedByGuestId: null,
      });
      setGifts(gifts.map(g => g.id === giftId ? { ...gift, status: 'available', reservedByGuestId: null } : g));
      showToast('Reserva removida.', 'success');
    } catch {
      showToast('Erro ao remover reserva', 'error');
    }
  };

  const handleViewLink = async (giftId: string) => {
    if (!invite) return;
    await driver.logClick(giftId, invite.id);
  };

  // remover observar

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-blue-50">
        <div className="text-xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  if (!guest || !invite) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-blue-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Convite não encontrado</h1>
          <p className="text-gray-600">Verifique se o link está correto.</p>
        </div>
      </div>
    );
  }

  const filteredGifts = filter === 'assigned'
    ? gifts.filter(g => g.assignedGuestIds?.includes(guest.id))
    : gifts;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50">
      <ToastContainer />
      
      {/* Header */}
      <header className="bg-gradient-to-r from-pink-200 to-blue-200 py-8 shadow-lg">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">{invite.title}</h1>
          <p className="text-xl text-gray-700">Olá, {guest.name}! 💕</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-4xl space-y-12">
        {/* Mensagem */}
        {invite.message && (
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
            <p className="text-lg text-gray-700 leading-relaxed">{invite.message}</p>
          </div>
        )}

        {/* Countdown */}
        <Countdown targetDate={invite.eventDateTime} storageKey={`invite:${invite.id}`} />

        {/* RSVP */}
        <RSVPForm currentStatus={guest.rsvpStatus} onSubmit={handleRSVP} />

        {/* Lista de Presentes */}
        <div className="bg-white rounded-2xl p-8 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-semibold text-gray-800">Lista de Presentes</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  filter === 'all'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilter('assigned')}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  filter === 'assigned'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Meus Indicados
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredGifts.map((gift) => (
              <GiftCard
                key={gift.id}
                gift={gift}
                guestId={guest.id}
                onReserve={handleReserve}
                onPurchase={handlePurchase}
                onViewLink={handleViewLink}
                onRelease={handleRelease}
              />
            ))}
          </div>
          {filteredGifts.length === 0 && (
            <p className="text-center text-gray-600">Nenhum presente disponível nesta categoria.</p>
          )}
        </div>

        {/* FAQ */}
        <FAQ items={invite.faq} />

        {/* Localização */}
        <div className="bg-white rounded-2xl p-8 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-6 h-6 text-pink-600" />
            <h3 className="text-2xl font-semibold text-gray-800">Localização</h3>
          </div>
          <p className="text-gray-700 mb-4">{invite.location.address}</p>
          {invite.location.mapLink && (
            <a
              href={invite.location.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-pink-500 hover:bg-pink-600 text-white rounded-lg px-6 py-3 font-semibold transition-colors duration-200"
            >
              Abrir Mapa
            </a>
          )}
        </div>

        {/* Traje */}
        {invite.attire && (
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <Shirt className="w-6 h-6 text-pink-600" />
              <h3 className="text-2xl font-semibold text-gray-800">Traje</h3>
            </div>
            <p className="text-gray-700">{invite.attire}</p>
          </div>
        )}

        {/* Menu */}
        {invite.menu && invite.menu.length > 0 && (
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <UtensilsCrossed className="w-6 h-6 text-pink-600" />
              <h3 className="text-2xl font-semibold text-gray-800">Menu da Janta</h3>
            </div>
            <ul className="space-y-2">
              {invite.menu.map((item, index) => (
                <li key={index} className="flex items-center gap-2 text-gray-700">
                  <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Curiosidades */}
        {invite.showCuriosities && invite.curiosities && invite.curiosities.length > 0 && (
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-6 h-6 text-pink-600" />
              <h3 className="text-2xl font-semibold text-gray-800">Curiosidades do Casal</h3>
            </div>
            <ul className="space-y-3">
              {invite.curiosities.map((item, index) => (
                <li key={index} className="text-gray-700 pl-4 border-l-4 border-pink-300">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">
            <a href="/privacy" className="hover:underline">Política de Privacidade</a>
          </p>
        </div>
      </footer>
    </div>
  );
}

