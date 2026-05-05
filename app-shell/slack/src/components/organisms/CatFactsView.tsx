import { useState, useEffect, useCallback } from 'react';
import { fallbackCatFacts } from '../../data/catFactsFallback';

interface CatFactState {
  fact: string;
  imageUrl: string;
}

export function CatFactsView() {
  const [current, setCurrent] = useState<CatFactState | null>(null);
  const [loading, setLoading] = useState(true);
  const [fallbackIndex, setFallbackIndex] = useState(0);

  const fetchWithTimeout = (url: string, ms: number): Promise<Response> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ms);
    return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(timeout));
  };

  const loadNext = useCallback(async () => {
    setLoading(true);

    try {
      const [factRes, imageRes] = await Promise.all([
        fetchWithTimeout('https://catfact.ninja/fact', 3000),
        fetchWithTimeout('https://api.thecatapi.com/v1/images/search', 3000),
      ]);

      if (!factRes.ok || !imageRes.ok) throw new Error('API error');

      const factData = await factRes.json();
      const imageData = await imageRes.json();

      setCurrent({
        fact: factData.fact,
        imageUrl: imageData[0].url,
      });
    } catch {
      const item = fallbackCatFacts[fallbackIndex % fallbackCatFacts.length];
      setCurrent({ fact: item.fact, imageUrl: item.imageUrl });
      setFallbackIndex((i) => i + 1);
    } finally {
      setLoading(false);
    }
  }, [fallbackIndex]);

  useEffect(() => {
    loadNext();
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        padding: '32px',
        gap: '24px',
      }}
    >
      <h1
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-headline)',
          fontWeight: 900,
          color: '#000000',
          margin: 0,
        }}
      >
        🐱 Cat Facts 🐱
      </h1>

      {loading ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '400px',
            height: '300px',
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              border: '4px solid rgba(255, 255, 255, 0.2)',
              borderTopColor: '#ffffff',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <>
          {current && (
            <>
              <img
                src={current.imageUrl}
                alt="A cat"
                style={{
                  maxWidth: '400px',
                  maxHeight: '300px',
                  width: '100%',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                }}
              />
              <div
                style={{
                  maxWidth: '500px',
                  width: '100%',
                  backgroundColor: 'var(--base-primary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px 20px',
                }}
              >
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'var(--text-base)',
                    lineHeight: '1.5',
                    color: 'var(--content-primary)',
                    margin: 0,
                  }}
                >
                  {current.fact}
                </p>
              </div>
            </>
          )}
        </>
      )}

      <button
        onClick={loadNext}
        disabled={loading}
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-base)',
          fontWeight: 600,
          color: '#ffffff',
          backgroundColor: 'var(--color-ocean-50)',
          border: 'none',
          borderRadius: 'var(--radius-md)',
          padding: '10px 24px',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.5 : 1,
        }}
      >
        Next Cat 🐱
      </button>
    </div>
  );
}
