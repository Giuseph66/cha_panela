'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, HelpCircle } from 'lucide-react';

interface RSVPFormProps {
  currentStatus?: 'yes' | 'no' | 'maybe';
  onSubmit: (status: 'yes' | 'no' | 'maybe') => Promise<void>;
}

export default function RSVPForm({ currentStatus, onSubmit }: RSVPFormProps) {
  const [selected, setSelected] = useState<'yes' | 'no' | 'maybe' | undefined>(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (status: 'yes' | 'no' | 'maybe') => {
    setLoading(true);
    setSelected(status);
    try {
      await onSubmit(status);
    } finally {
      setLoading(false);
    }
  };

  const options = [
    { value: 'yes' as const, label: 'Confirmar Presença', icon: CheckCircle, color: 'bg-green-500 hover:bg-green-600' },
    { value: 'maybe' as const, label: 'Talvez', icon: HelpCircle, color: 'bg-yellow-500 hover:bg-yellow-600' },
    { value: 'no' as const, label: 'Não Posso', icon: XCircle, color: 'bg-red-500 hover:bg-red-600' },
  ];

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg">
      <h3 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Confirme sua Presença</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option) => {
          const Icon = option.icon;
          const isSelected = selected === option.value;
          return (
            <button
              key={option.value}
              onClick={() => handleSubmit(option.value)}
              disabled={loading}
              className={`${option.color} ${
                isSelected ? 'ring-4 ring-offset-2 ring-pink-400' : ''
              } text-white rounded-xl p-6 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center gap-3`}
            >
              <Icon className="w-8 h-8" />
              <span className="font-semibold">{option.label}</span>
            </button>
          );
        })}
      </div>
      {selected && (
        <p className="text-center mt-6 text-gray-600">
          Status atual: <span className="font-semibold text-pink-600">
            {selected === 'yes' ? 'Confirmado' : selected === 'maybe' ? 'Talvez' : 'Não posso ir'}
          </span>
        </p>
      )}
    </div>
  );
}

