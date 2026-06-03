'use client';

import { useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';
import { Client, AICaptionResult } from '@/types';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

interface AICaptionGeneratorProps {
  client: Client;
  notes: string;
  onSelect: (result: { caption: string; hook: string; cta: string; hashtags: string }) => void;
}

export default function AICaptionGenerator({ client, notes, onSelect }: AICaptionGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AICaptionResult | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/generate-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: client.id, notes }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate');
      }
      const data = await res.json();
      setResult(data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate captions');
    } finally {
      setLoading(false);
    }
  };

  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(id);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-600" />
            AI Caption Generator
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Generating for: <strong>{client.business_name}</strong>
          </p>
        </div>
        <Button onClick={generate} loading={loading} size="sm" className="bg-purple-600 hover:bg-purple-700">
          <Sparkles className="w-4 h-4" />
          {result ? 'Regenerate' : 'Generate'}
        </Button>
      </div>

      {result && (
        <div className="space-y-4 bg-gray-50 rounded-xl p-4">
          {/* Captions */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Captions</p>
            <div className="space-y-2">
              {result.captions.map((caption, i) => (
                <div key={i} className="bg-white rounded-lg p-3 border border-gray-200 group">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-gray-700 flex-1">{caption}</p>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => copy(caption, `cap-${i}`)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                        title="Copy"
                      >
                        {copiedIdx === `cap-${i}` ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => onSelect({ caption, hook: result.hooks[i] || result.hooks[0], cta: result.cta, hashtags: result.hashtags })}
                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded font-medium hover:bg-blue-700"
                      >
                        Use
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hooks */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Hooks</p>
            <div className="space-y-2">
              {result.hooks.map((hook, i) => (
                <div key={i} className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-gray-700 flex-1">{hook}</p>
                    <button
                      onClick={() => copy(hook, `hook-${i}`)}
                      className="p-1 text-gray-400 hover:text-gray-600 flex-shrink-0"
                    >
                      {copiedIdx === `hook-${i}` ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA + Hashtags */}
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">CTA</p>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-700">{result.cta}</p>
                <button onClick={() => copy(result.cta, 'cta')} className="p-1 text-gray-400 hover:text-gray-600">
                  {copiedIdx === 'cta' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Hashtags</p>
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs text-blue-600">{result.hashtags}</p>
                <button onClick={() => copy(result.hashtags, 'hash')} className="p-1 text-gray-400 hover:text-gray-600 flex-shrink-0">
                  {copiedIdx === 'hash' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            {result.platform_recommendation && (
              <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Platform Recommendation</p>
                <p className="text-sm text-purple-700">{result.platform_recommendation}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
