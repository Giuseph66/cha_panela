'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { driver } from '@/lib/data';
import { GiftItem, Guest } from '@/lib/types';
import { Plus, Edit, Trash2, Check } from 'lucide-react';
import Link from 'next/link';

export default function GiftsPage() {
  const router = useRouter();
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('admin_logged_in');
      if (!isLoggedIn) {
        router.push('/admin/login');
        return;
      }
    }
    loadGifts();
  }, [router]);

  const loadGifts = async () => {
    try {
      const [giftsData, guestsData] = await Promise.all([
        driver.getGifts(),
        driver.getGuests(),
      ]);
      setGifts(giftsData);
      setGuests(guestsData);
    } catch (error) {
      console.error('Error loading gifts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este item?')) return;
    
    try {
      await driver.deleteGift(id);
      setGifts(gifts.filter(g => g.id !== id));
    } catch (error) {
      console.error('Error deleting gift:', error);
    }
  };

  const handleStatusChange = async (gift: GiftItem, newStatus: 'available' | 'reserved' | 'purchased') => {
    if (!confirm(`Marcar item como ${newStatus === 'available' ? 'disponível' : newStatus === 'reserved' ? 'reservado' : 'comprado'}?`)) return;
    
    try {
      const updated = { ...gift, status: newStatus };
      await driver.saveGift(updated);
      setGifts(gifts.map(g => g.id === gift.id ? updated : g));
    } catch (error) {
      console.error('Error updating gift status:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      available: 'bg-green-100 text-green-800',
      reserved: 'bg-yellow-100 text-yellow-800',
      purchased: 'bg-blue-100 text-blue-800',
    };
    const labels = {
      available: 'Disponível',
      reserved: 'Reservado',
      purchased: 'Comprado',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[status as keyof typeof colors]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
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
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Gerenciar Presentes</h1>
          <div className="flex gap-4">
            <Link
              href="/admin/gifts/new"
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Novo Item
            </Link>
            <Link
              href="/admin"
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
            >
              Voltar
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Título</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Preço</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Reservado por</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Comprado por</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Observadores</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {gifts.map((gift) => (
                  <tr key={gift.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-800">{gift.title}</div>
                      {gift.description && (
                        <div className="text-sm text-gray-600 mt-1">{gift.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-800">
                      {gift.price ? `R$ ${gift.price.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(gift.status)}</td>
                    <td className="px-6 py-4 text-gray-800">
                      {gift.reservedByGuestId ? (guests.find(g => g.id === gift.reservedByGuestId)?.name || '-') : '-'}
                    </td>
                    <td className="px-6 py-4 text-gray-800">
                      {gift.purchasedByGuestId ? (guests.find(g => g.id === gift.purchasedByGuestId)?.name || '-') : '-'}
                    </td>
                    <td className="px-6 py-4 text-gray-800">
                      {(gift.watchingGuestIds || []).length}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {gift.status !== 'purchased' && (
                          <button
                            onClick={() => handleStatusChange(gift, 'purchased')}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Marcar como comprado"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                        )}
                        <Link
                          href={`/admin/gifts/${gift.id}`}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(gift.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {gifts.length === 0 && (
              <div className="text-center py-12 text-gray-600">
                Nenhum item cadastrado ainda.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

