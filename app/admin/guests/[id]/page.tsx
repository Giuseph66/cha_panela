'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { driver } from '@/lib/data';
import { Guest } from '@/lib/types';
import { generateId, generateSlug, generateToken } from '@/lib/utils';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function GuestFormPage() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === 'new';

  const [formData, setFormData] = useState<Guest>({
    id: generateId(),
    name: '',
    phone: '',
    inviteSlug: '',
    accessToken: generateToken(),
    notes: '',
  });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  const loadGuest = useCallback(async () => {
    try {
      const guest = await driver.getGuest(params.id as string);
      if (guest) {
        setFormData(guest);
      }
    } catch (error) {
      console.error('Error loading guest:', error);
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

    if (!isNew) {
      loadGuest();
    }
  }, [router, isNew, loadGuest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const slug = formData.inviteSlug || generateSlug(formData.name);
      await driver.saveGuest({ ...formData, inviteSlug: slug });
      router.push('/admin/guests');
    } catch (error) {
      console.error('Error saving guest:', error);
      alert('Erro ao salvar convidado');
    } finally {
      setSaving(false);
    }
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
            {isNew ? 'Novo Convidado' : 'Editar Convidado'}
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-lg space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nome *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Telefone
            </label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="(00) 00000-0000"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Slug do Convite
            </label>
            <input
              type="text"
              value={formData.inviteSlug}
              onChange={(e) => setFormData({ ...formData, inviteSlug: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent font-mono text-sm"
              placeholder="Deixe em branco para gerar automaticamente"
            />
            <p className="text-sm text-gray-600 mt-1">
              URL: /i/{formData.inviteSlug || generateSlug(formData.name)}
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Token de Acesso
            </label>
            <input
              type="text"
              value={formData.accessToken}
              readOnly
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 font-mono text-sm"
            />
            <p className="text-sm text-gray-600 mt-1">
              Token gerado automaticamente
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Notas
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              rows={4}
              placeholder="Observações sobre o convidado..."
            />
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
              href="/admin/guests"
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

