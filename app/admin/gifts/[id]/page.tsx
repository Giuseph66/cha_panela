'use client';

import { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useParams } from 'next/navigation';
import { driver } from '@/lib/data';
import { GiftItem, Guest } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { Save, ArrowLeft, X } from 'lucide-react';
import Link from 'next/link';

export default function GiftFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [formData, setFormData] = useState<GiftItem>({
    id: generateId(),
    title: '',
    description: '',
    price: 0,
    linkUrl: '',
    imageUrl: '',
    status: 'available',
    updatedAt: new Date().toISOString(),
    assignedGuestIds: [],
  });
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const loadGuests = useCallback(async () => {
    try {
      const data = await driver.getGuests();
      setGuests(data);
    } catch (error) {
      console.error('Error loading guests:', error);
    }
  }, []);

  const loadGift = useCallback(async () => {
    try {
      const gift = await driver.getGift(params.id as string);
      if (gift) {
        setFormData(gift);
      }
    } catch (error) {
      console.error('Error loading gift:', error);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('admin_logged_in');
      if (!isLoggedIn) {
        router.push('/admin/login');
        return;
      }
    }

    loadGuests();
    if (!isNew) {
      loadGift();
    }
  }, [router, isNew, loadGuests, loadGift]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await driver.saveGift(formData);
      router.push('/admin/gifts');
    } catch (error) {
      console.error('Error saving gift:', error);
      alert('Erro ao salvar item');
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteFromLink = async () => {
    const url = (formData.linkUrl || '').trim();
    console.log('🔍 handleCompleteFromLink iniciado:', { url, hasUrl: !!url });
    
    if (!url) {
      console.log('❌ URL vazia, retornando');
      return;
    }
    
    try {
      console.log('⏳ Iniciando processo de extração...');
      setCompleting(true);
      
      console.log('📡 Fazendo requisição para /api/extract-product');
      const response = await fetch('/api/extract-product', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });
      
      console.log('📨 Resposta recebida:', { 
        status: response.status, 
        ok: response.ok,
        statusText: response.statusText 
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Erro na resposta:', errorText);
        throw new Error(`Erro na API: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Dados extraídos:', data);
      
      setFormData(prev => {
        const newData = {
          ...prev,
          title: data.title || prev.title,
          price: (data.price != null ? data.price : prev.price) || 0,
          imageUrl: data.imageUrl || prev.imageUrl,
        };
        console.log('📝 FormData atualizado:', newData);
        return newData;
      });
      
      console.log('🎉 Processo concluído com sucesso!');
    } catch (e) {
      console.error('💥 Erro ao completar dados do produto:', e);
      const errorMessage = e instanceof Error ? e.message : 'Erro desconhecido';
      alert(`Erro ao completar dados do produto: ${errorMessage}`);
    } finally {
      console.log('🏁 Finalizando processo...');
      setCompleting(false);
    }
  };

  const toggleGuestAssignment = (guestId: string) => {
    const current = formData.assignedGuestIds || [];
    const updated = current.includes(guestId)
      ? current.filter(id => id !== guestId)
      : [...current, guestId];
    setFormData({ ...formData, assignedGuestIds: updated });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-blue-50">
        <div className="text-xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50">
      <header className="bg-gradient-to-r from-pink-200 to-blue-200 py-6 shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-800">
            {isNew ? 'Novo Item' : 'Editar Item'}
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Título *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Descrição
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Preço (R$)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.price || ''}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'available' | 'reserved' | 'purchased' })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="available">Disponível</option>
                <option value="reserved">Reservado</option>
                <option value="purchased">Comprado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Link do Produto
            </label>
            <input
              type="url"
              value={formData.linkUrl || ''}
              onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="https://..."
            />
            {formData.linkUrl && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={handleCompleteFromLink}
                  disabled={completing}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-yellow-500 hover:bg-yellow-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {completing ? 'Completando...' : 'Completar do link'}
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              URL da Imagem
            </label>
            <input
              type="url"
              value={formData.imageUrl || ''}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="https://..."
            />
            {formData.imageUrl && (
              <div
                className="mt-4 rounded-lg overflow-hidden h-48 bg-gray-100 cursor-pointer"
                onClick={() => setIsImageModalOpen(true)}
                title="Clique para ampliar"
              >
                <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Atribuir a Convidados Específicos (opcional)
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-48 overflow-y-auto">
              {guests.length === 0 ? (
                <p className="text-gray-600 text-sm">Nenhum convidado cadastrado</p>
              ) : (
                <div className="space-y-2">
                  {guests.map((guest) => (
                    <label key={guest.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                      <input
                        type="checkbox"
                        checked={(formData.assignedGuestIds || []).includes(guest.id)}
                        onChange={() => toggleGuestAssignment(guest.id)}
                        className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500"
                      />
                      <span className="text-gray-800">{guest.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Se nenhum convidado for selecionado, o item ficará visível para todos.
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
            <Link
              href="/admin/gifts"
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Cancelar
            </Link>
          </div>
          {/* Modal de visualização da imagem */}
          {isImageModalOpen && typeof document !== 'undefined' && createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal="true" role="dialog">
              <div className="absolute inset-0 bg-black/60" onClick={() => setIsImageModalOpen(false)} />
              <div className="relative bg-white rounded-2xl shadow-xl max-w-3xl w-[92%] md:w-[900px] overflow-hidden">
                <button
                  aria-label="Fechar"
                  onClick={() => setIsImageModalOpen(false)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/90 shadow hover:bg-white"
                >
                  <X className="w-5 h-5 text-gray-700" />
                </button>
                {formData.imageUrl && (
                  <div className="bg-gray-100">
                    <img src={formData.imageUrl} alt="Preview ampliada" className="w-full max-h-[80vh] object-contain" />
                  </div>
                )}
              </div>
            </div>,
            document.body
          )}
        </form>
      </main>
    </div>
  );
}

