'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { driver } from '@/lib/data';
import { Invite, Guest } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { Save, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function InviteFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [formData, setFormData] = useState<Invite>({
    id: generateId(),
    guestId: '',
    guestIds: [],
    title: '',
    eventDateTime: '',
    location: { address: '', mapLink: '' },
    attire: '',
    menu: [],
    message: '',
    showCuriosities: false,
    curiosities: [],
    theme: {
      primary: '#F8BBD0',
      secondary: '#BBDEFB',
    },
    faq: [
      {
        question: 'Como confirmar presença?',
        answer: 'Clique em um dos botões de RSVP na página do convite: Confirmar, Talvez ou Não Posso.',
      },
      {
        question: 'Como visualizar/comprar itens?',
        answer: 'Role até a seção "Lista de Presentes" e clique em "Ver Item" para abrir o link da loja. Você pode reservar o item clicando em "Reservar".',
      },
      {
        question: 'O que fazer se o item já foi comprado?',
        answer: 'Escolha outro item da lista ou entre em contato com os organizadores através do WhatsApp.',
      },
      {
        question: 'Qual é a localização do evento?',
        answer: 'O endereço completo está disponível na seção "Localização" do convite. Clique em "Abrir Mapa" para ver no Google Maps.',
      },
      {
        question: 'Qual é o traje recomendado?',
        answer: 'As recomendações de traje estão na seção "Traje" do convite.',
      },
      {
        question: 'Qual será o menu da janta?',
        answer: 'O menu completo está disponível na seção "Menu da Janta" do convite.',
      },
    ],
  });
  const [guests, setGuests] = useState<Guest[]>([]);
  const [newMenuItem, setNewMenuItem] = useState('');
  const [newCuriosity, setNewCuriosity] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  const loadGuests = useCallback(async () => {
    try {
      const data = await driver.getGuests();
      setGuests(data);
    } catch (error) {
      console.error('Error loading guests:', error);
    }
  }, []);

  const loadInvite = useCallback(async () => {
    try {
      const invite = await driver.getInvite(params.id as string);
      if (invite) {
        setFormData({ ...invite, guestIds: invite.guestIds || [] });
      }
    } catch (error) {
      console.error('Error loading invite:', error);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  // Converte "YYYY-MM-DDTHH:mm" (local) para string com timezone: "YYYY-MM-DDTHH:mm:00±HH:MM"
  const toOffsetDateTimeString = (value: string): string => {
    // já possui timezone? retorna como está
    if (/Z|[+-]\d{2}:?\d{2}$/.test(value)) return value;
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (!m) return value;
    const [, y, mo, d, hh, mm, ss] = m;
    const date = new Date(Number(y), Number(mo) - 1, Number(d), Number(hh), Number(mm), ss ? Number(ss) : 0, 0);
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    const yyyy = date.getFullYear();
    const MM = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const HH = pad(date.getHours());
    const mm2 = pad(date.getMinutes());
    const ss2 = pad(date.getSeconds());
    const tzMin = -date.getTimezoneOffset();
    const sign = tzMin >= 0 ? '+' : '-';
    const tzH = pad(Math.floor(Math.abs(tzMin) / 60));
    const tzM = pad(Math.abs(tzMin) % 60);
    return `${yyyy}-${MM}-${dd}T${HH}:${mm2}:${ss2}${sign}${tzH}:${tzM}`;
  };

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
      loadInvite();
    }
  }, [router, isNew, loadGuests, loadInvite]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const normalized = {
        ...formData,
        eventDateTime: toOffsetDateTimeString(formData.eventDateTime),
      } as Invite;
      await driver.saveInvite(normalized);
      router.push('/admin/invites');
    } catch (error) {
      console.error('Error saving invite:', error);
      alert('Erro ao salvar convite');
    } finally {
      setSaving(false);
    }
  };

  const addMenuItem = () => {
    if (newMenuItem.trim()) {
      setFormData({ ...formData, menu: [...(formData.menu || []), newMenuItem.trim()] });
      setNewMenuItem('');
    }
  };

  const removeMenuItem = (index: number) => {
    setFormData({ ...formData, menu: formData.menu?.filter((_, i) => i !== index) });
  };

  const addCuriosity = () => {
    if (newCuriosity.trim()) {
      setFormData({ ...formData, curiosities: [...(formData.curiosities || []), newCuriosity.trim()] });
      setNewCuriosity('');
    }
  };

  const removeCuriosity = (index: number) => {
    setFormData({ ...formData, curiosities: formData.curiosities?.filter((_, i) => i !== index) });
  };

  const updateFAQ = (index: number, field: 'question' | 'answer', value: string) => {
    const updated = [...formData.faq];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, faq: updated });
  };

  const addFAQ = () => {
    setFormData({
      ...formData,
      faq: [...formData.faq, { question: '', answer: '' }],
    });
  };

  const removeFAQ = (index: number) => {
    setFormData({ ...formData, faq: formData.faq.filter((_, i) => i !== index) });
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
            {isNew ? 'Novo Convite' : 'Editar Convite'}
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Informações Básicas */}
          <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Informações Básicas</h2>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Título do Convite *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="Chá de Panela da Maria"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Convidado Associado
              </label>
              <select
                value={formData.guestId}
                onChange={(e) => setFormData({ ...formData, guestId: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="">Selecione um convidado</option>
                {guests.map((guest) => (
                  <option key={guest.id} value={guest.id}>
                    {guest.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Convidados Associados (múltiplos)
              </label>
              <div className="flex items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, guestIds: guests.map(g => g.id) })}
                  className="px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg"
                >
                  Selecionar todos
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, guestIds: [] })}
                  className="px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg"
                >
                  Desmarcar todos
                </button>
                <span className="text-sm text-gray-600">{formData.guestIds?.length || 0} selecionado(s)</span>
              </div>
              <div className="border border-gray-300 rounded-lg p-4 max-h-56 overflow-y-auto">
                {guests.length === 0 ? (
                  <p className="text-gray-600 text-sm">Nenhum convidado cadastrado</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {guests.map((guest) => {
                      const checked = (formData.guestIds || []).includes(guest.id);
                      return (
                        <label key={guest.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const current = new Set(formData.guestIds || []);
                              if (current.has(guest.id)) {
                                current.delete(guest.id);
                              } else {
                                current.add(guest.id);
                              }
                              setFormData({ ...formData, guestIds: Array.from(current) });
                            }}
                            className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500"
                          />
                          <span className="text-gray-800">{guest.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Data e Hora do Evento *
              </label>
              <input
                type="datetime-local"
                value={formData.eventDateTime}
                onChange={(e) => setFormData({ ...formData, eventDateTime: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Mensagem Personalizada
              </label>
              <textarea
                value={formData.message || ''}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                rows={4}
                placeholder="Escreva uma mensagem especial para os convidados..."
              />
            </div>
          </div>

          {/* Localização */}
          <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Localização</h2>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Endereço *
              </label>
              <input
                type="text"
                value={formData.location.address}
                onChange={(e) => setFormData({ ...formData, location: { ...formData.location, address: e.target.value } })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Link do Mapa (Google Maps)
              </label>
              <input
                type="url"
                value={formData.location.mapLink || ''}
                onChange={(e) => setFormData({ ...formData, location: { ...formData.location, mapLink: e.target.value } })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="https://maps.google.com/..."
              />
            </div>
          </div>

          {/* Traje */}
          <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Traje</h2>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Recomendações de Traje
              </label>
              <input
                type="text"
                value={formData.attire || ''}
                onChange={(e) => setFormData({ ...formData, attire: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="Esporte fino, casual elegante, etc."
              />
            </div>
          </div>

          {/* Menu */}
          <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Menu da Janta</h2>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={newMenuItem}
                onChange={(e) => setNewMenuItem(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMenuItem())}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="Nome do prato"
              />
              <button
                type="button"
                onClick={addMenuItem}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <ul className="space-y-2">
              {formData.menu?.map((item, index) => (
                <li key={index} className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-lg">
                  <span className="text-gray-800">{item}</span>
                  <button
                    type="button"
                    onClick={() => removeMenuItem(index)}
                    className="text-red-600 hover:bg-red-50 p-2 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Curiosidades */}
          <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-800">Curiosidades do Casal</h2>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.showCuriosities}
                  onChange={(e) => setFormData({ ...formData, showCuriosities: e.target.checked })}
                  className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500"
                />
                <span className="text-sm font-semibold text-gray-700">Mostrar no convite</span>
              </label>
            </div>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={newCuriosity}
                onChange={(e) => setNewCuriosity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCuriosity())}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="Uma curiosidade sobre o casal..."
              />
              <button
                type="button"
                onClick={addCuriosity}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <ul className="space-y-2">
              {formData.curiosities?.map((item, index) => (
                <li key={index} className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-lg">
                  <span className="text-gray-800">{item}</span>
                  <button
                    type="button"
                    onClick={() => removeCuriosity(index)}
                    className="text-red-600 hover:bg-red-50 p-2 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* FAQ */}
          <div className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-800">FAQ</h2>
              <button
                type="button"
                onClick={addFAQ}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>

            <div className="space-y-4">
              {formData.faq.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <input
                        type="text"
                        value={item.question}
                        onChange={(e) => updateFAQ(index, 'question', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        placeholder="Pergunta"
                      />
                      <textarea
                        value={item.answer}
                        onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        rows={2}
                        placeholder="Resposta"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFAQ(index)}
                      className="text-red-600 hover:bg-red-50 p-2 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Botões */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
            <Link
              href="/admin/invites"
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Cancelar
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}

