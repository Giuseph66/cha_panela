'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { driver } from '@/lib/data';
import { Guest } from '@/lib/types';
import { Plus, Edit, Trash2, Copy, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import Link from 'next/link';

export default function GuestsPage() {
  const router = useRouter();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rsvpFilter, setRsvpFilter] = useState<'all' | 'yes' | 'no' | 'maybe' | 'none'>('all');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('admin_logged_in');
      if (!isLoggedIn) {
        router.push('/admin/login');
        return;
      }
    }
    loadGuests();
  }, [router]);

  const loadGuests = async () => {
    try {
      const data = await driver.getGuests();
      setGuests(data);
    } catch (error) {
      console.error('Error loading guests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este convidado?')) return;
    
    try {
      await driver.deleteGuest(id);
      setGuests(guests.filter(g => g.id !== id));
    } catch (error) {
      console.error('Error deleting guest:', error);
    }
  };

  const copyLink = (guest: Guest) => {
    const link = `${window.location.origin}/i/${guest.inviteSlug}?t=${guest.accessToken}`;
    navigator.clipboard.writeText(link);
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getRSVPIcon = (status?: 'yes' | 'no' | 'maybe') => {
    if (status === 'yes') return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (status === 'no') return <XCircle className="w-5 h-5 text-red-600" />;
    if (status === 'maybe') return <HelpCircle className="w-5 h-5 text-yellow-600" />;
    return <span className="text-gray-400">-</span>;
  };

  const getRSVPLabel = (status?: 'yes' | 'no' | 'maybe') => {
    if (status === 'yes') return 'Vai';
    if (status === 'no') return 'Não vai';
    if (status === 'maybe') return 'Talvez';
    return 'Sem resposta';
  };

  const counts = useMemo(() => {
    const yes = guests.filter(g => g.rsvpStatus === 'yes').length;
    const no = guests.filter(g => g.rsvpStatus === 'no').length;
    const maybe = guests.filter(g => g.rsvpStatus === 'maybe').length;
    const none = guests.filter(g => !g.rsvpStatus).length;
    return { total: guests.length, yes, no, maybe, none };
  }, [guests]);

  const filteredGuests = useMemo(() => {
    if (rsvpFilter === 'all') return guests;
    if (rsvpFilter === 'none') return guests.filter(g => !g.rsvpStatus);
    return guests.filter(g => g.rsvpStatus === rsvpFilter);
  }, [guests, rsvpFilter]);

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
          <h1 className="text-3xl font-bold text-gray-800">Gerenciar Convidados</h1>
          <div className="flex gap-4">
            <Link
              href="/admin/guests/new"
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Novo Convidado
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
          <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800">Total: <strong>{counts.total}</strong></span>
              <span className="px-3 py-1 rounded-full bg-green-100 text-green-800">Vai: <strong>{counts.yes}</strong></span>
              <span className="px-3 py-1 rounded-full bg-red-100 text-red-800">Não vai: <strong>{counts.no}</strong></span>
              <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800">Talvez: <strong>{counts.maybe}</strong></span>
              <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800">Sem resposta: <strong>{counts.none}</strong></span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setRsvpFilter('all')} className={`px-3 py-1 rounded-md text-sm font-semibold ${rsvpFilter==='all' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}>Todos</button>
              <button onClick={() => setRsvpFilter('yes')} className={`px-3 py-1 rounded-md text-sm font-semibold ${rsvpFilter==='yes' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}>Vai</button>
              <button onClick={() => setRsvpFilter('no')} className={`px-3 py-1 rounded-md text-sm font-semibold ${rsvpFilter==='no' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}>Não vai</button>
              <button onClick={() => setRsvpFilter('maybe')} className={`px-3 py-1 rounded-md text-sm font-semibold ${rsvpFilter==='maybe' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'}`}>Talvez</button>
              <button onClick={() => setRsvpFilter('none')} className={`px-3 py-1 rounded-md text-sm font-semibold ${rsvpFilter==='none' ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}>Sem resposta</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nome</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Telefone</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">RSVP</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Slug</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredGuests.map((guest) => (
                  <tr key={guest.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-gray-800 font-medium">{guest.name}</td>
                    <td className="px-6 py-4 text-gray-600">{guest.phone || '-'}</td>
                    <td className="px-6 py-4">{getRSVPIcon(guest.rsvpStatus)}</td>
                    <td className="px-6 py-4 text-gray-700 text-sm">{getRSVPLabel(guest.rsvpStatus)}</td>
                    <td className="px-6 py-4 text-gray-600 text-sm font-mono">{guest.inviteSlug}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => copyLink(guest)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Copiar link"
                        >
                          {copiedId === guest.id ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Copy className="w-5 h-5" />
                          )}
                        </button>
                        <Link
                          href={`/admin/guests/${guest.id}`}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(guest.id)}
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
            {guests.length === 0 && (
              <div className="text-center py-12 text-gray-600">
                Nenhum convidado cadastrado ainda.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

