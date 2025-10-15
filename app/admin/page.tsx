'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { driver } from '@/lib/data';
import { Invite, Guest, GiftItem, AnalyticsCounters } from '@/lib/types';
import AnalyticsChart from '@/components/admin/AnalyticsChart';
import { Users, Gift, Mail, TrendingUp, Plus } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();
  const [invites, setInvites] = useState<Invite[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsCounters | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('admin_logged_in');
      if (!isLoggedIn) {
        router.push('/admin/login');
        return;
      }
    }
    loadData();
  }, [router]);

  const loadData = async () => {
    try {
      const [invitesData, guestsData, giftsData] = await Promise.all([
        driver.getInvites(),
        driver.getGuests(),
        driver.getGifts(),
      ]);

      setInvites(invitesData);
      setGuests(guestsData);
      setGifts(giftsData);

      if (invitesData.length > 0) {
        const analyticsData = await driver.getAnalytics(invitesData[0].id);
        setAnalytics(analyticsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_logged_in');
    }
    router.push('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-blue-50">
        <div className="text-xl text-gray-600">Carregando...</div>
      </div>
    );
  }

  const availableGifts = gifts.filter(g => g.status === 'available').length;
  const reservedGifts = gifts.filter(g => g.status === 'reserved').length;
  const purchasedGifts = gifts.filter(g => g.status === 'purchased').length;

  const totalViews = analytics ? Object.values(analytics.byDateViews).reduce((a, b) => a + b, 0) : 0;
  const totalRSVP = analytics ? analytics.rsvpCounts.yes : 0;
  const conversionRate = totalViews > 0 ? ((totalRSVP / totalViews) * 100).toFixed(1) : '0';

  const chartData = analytics
    ? Object.entries(analytics.byDateViews).map(([date, views]) => ({
        date: new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        views,
      }))
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50">
      <header className="bg-gradient-to-r from-pink-200 to-blue-200 py-6 shadow-lg">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Painel Administrativo</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-xl">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total de Convidados</p>
                <p className="text-2xl font-bold text-gray-800">{guests.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-xl">
                <Gift className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Itens Disponíveis</p>
                <p className="text-2xl font-bold text-gray-800">{availableGifts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="bg-pink-100 p-3 rounded-xl">
                <Mail className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Convites Ativos</p>
                <p className="text-2xl font-bold text-gray-800">{invites.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 p-3 rounded-xl">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Taxa de Conversão</p>
                <p className="text-2xl font-bold text-gray-800">{conversionRate}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Analytics */}
        <div className="mb-12">
          <AnalyticsChart data={chartData} />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-8 shadow-lg mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Ações Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/admin/invites/new"
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-xl p-6 transition-all duration-200 transform hover:scale-105 flex items-center gap-3"
            >
              <Plus className="w-6 h-6" />
              <span className="font-semibold">Novo Convite</span>
            </Link>
            <Link
              href="/admin/guests/new"
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl p-6 transition-all duration-200 transform hover:scale-105 flex items-center gap-3"
            >
              <Plus className="w-6 h-6" />
              <span className="font-semibold">Novo Convidado</span>
            </Link>
            <Link
              href="/admin/gifts/new"
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl p-6 transition-all duration-200 transform hover:scale-105 flex items-center gap-3"
            >
              <Plus className="w-6 h-6" />
              <span className="font-semibold">Novo Item</span>
            </Link>
          </div>
        </div>

        {/* Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/admin/invites"
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
          >
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Gerenciar Convites</h3>
            <p className="text-gray-600">Visualizar e editar todos os convites</p>
          </Link>
          <Link
            href="/admin/guests"
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
          >
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Gerenciar Convidados</h3>
            <p className="text-gray-600">Visualizar e editar todos os convidados</p>
          </Link>
          <Link
            href="/admin/gifts"
            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
          >
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Gerenciar Itens</h3>
            <p className="text-gray-600">Visualizar e editar lista de presentes</p>
          </Link>
        </div>

        {/* Gift Status Summary */}
        <div className="mt-12 bg-white rounded-2xl p-8 shadow-lg">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Status dos Presentes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">{availableGifts}</div>
              <div className="text-gray-600">Disponíveis</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-yellow-600 mb-2">{reservedGifts}</div>
              <div className="text-gray-600">Reservados</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">{purchasedGifts}</div>
              <div className="text-gray-600">Comprados</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

