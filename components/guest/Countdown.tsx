'use client';

import { useEffect, useState } from 'react';
import { parseISO, isValid as isValidDate } from 'date-fns';
import { Timer } from 'lucide-react';

interface CountdownProps {
  targetDate: string;
  storageKey?: string; // chave opcional para ancorar o alvo no localStorage
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function Countdown({ targetDate, storageKey }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Parsing robusto (ISO com/sem timezone) e alinhamento do tick no segundo exato
    const getTargetMs = (value: string): number => {
      const parsed = parseISO(value);
      if (isValidDate(parsed)) return parsed.getTime();
      const ms = Date.parse(value);
      if (!Number.isNaN(ms)) return ms;
      const m = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
      if (m) {
        const [, y, mo, d, hh, mm, ss] = m;
        const manual = new Date(Number(y), Number(mo) - 1, Number(d), Number(hh), Number(mm), ss ? Number(ss) : 0, 0);
        return manual.getTime();
      }
      return Date.now();
    };

    // Descobre/ancora o alvo em ms com validação contra a string original
    let targetMs = getTargetMs(targetDate);
    if (typeof window !== 'undefined' && storageKey) {
      const k = `countdown.anchor:${storageKey}`;
      try {
        const raw = window.localStorage.getItem(k);
        if (raw) {
          const saved = JSON.parse(raw) as { ms?: number; iso?: string };
          const savedMs = typeof saved?.ms === 'number' ? saved.ms : undefined;
          const savedIso = typeof saved?.iso === 'string' ? saved.iso : undefined;
          const expectedMs = targetMs;
          // Se a ISO mudou ou o ms salvo diverge muito, atualiza âncora
          if (!savedMs || Math.abs(savedMs - expectedMs) > 60_000 || savedIso !== targetDate) {
            window.localStorage.setItem(k, JSON.stringify({ ms: expectedMs, iso: targetDate }));
          } else {
            targetMs = savedMs;
          }
        } else {
          window.localStorage.setItem(k, JSON.stringify({ ms: targetMs, iso: targetDate }));
        }
      } catch {
        // fallback simples
        try { window.localStorage.setItem(k, JSON.stringify({ ms: targetMs, iso: targetDate })); } catch {}
      }
    }

    const tick = () => {
      // Usa ceil para evitar pular 1s no mobile/Safari
      const totalSeconds = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      setTimeLeft({ days, hours, minutes, seconds });
    };

    // Primeiro render já coerente
    tick();
    const firstDelay = 1000 - (Date.now() % 1000);
    const firstTimeout = setTimeout(() => {
      tick();
      const interval = setInterval(() => tick(), 1000);
      (cleanup as { interval?: NodeJS.Timeout }).interval = interval;
    }, firstDelay);

    const cleanup: { interval?: NodeJS.Timeout } = {};

    return () => {
      clearTimeout(firstTimeout);
      if (cleanup.interval) clearInterval(cleanup.interval);
    };
  }, [targetDate, storageKey]);

  return (
    <div className="bg-gradient-to-r from-pink-100 to-blue-100 rounded-2xl p-8 shadow-lg">
      <div className="flex items-center justify-center gap-2 mb-6">
        <Timer className="w-6 h-6 text-pink-600" />
        <h3 className="text-2xl font-semibold text-gray-800">Contagem Regressiva</h3>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Dias', value: timeLeft.days },
          { label: 'Horas', value: timeLeft.hours },
          { label: 'Min', value: timeLeft.minutes },
          { label: 'Seg', value: timeLeft.seconds },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl p-4 text-center shadow-md">
            <div className="text-3xl font-bold text-pink-600">{item.value}</div>
            <div className="text-sm text-gray-600 mt-1">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

