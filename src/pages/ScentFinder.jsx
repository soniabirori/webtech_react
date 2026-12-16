import { useState } from 'react';
import ProductCard from '../components/ProductCard';
import LoadState from '../components/LoadState';
import { getFragrances } from '../api/scentApi';
import { useApiData } from '../hooks/useApiData';

const moods = [
  { label: 'Fresh start', family: 'Fresh', symbol: '☼', description: 'Bright, green, and full of possibility.' },
  { label: 'After hours', family: 'Soft', symbol: '☁', description: 'Warm woods, quiet spice, and a close-to-you feeling.' },
  { label: 'Golden evening', family: 'Warm', symbol: '◒', description: 'Warm light, soft petals, and nowhere to rush.' },
];

export default function ScentFinder() {
  const { data: fragrances, loading, error, reload } = useApiData(getFragrances, []);
  const [selectedMood, setSelectedMood] = useState(null);

  // best match: a fragrance in the chosen family that is in stock, featured ones first
  const matches = fragrances
    .filter((fragrance) => fragrance.family.name === selectedMood?.family && fragrance.stock > 0)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
  const match = matches[0];

  return (
    <>
      <div className="page-head">
        <span className="kicker">Scent finder</span>
        <h1>How does today feel?</h1>
        <p>There are no wrong answers. Pick a mood and we will find the scent story that might fit.</p>
      </div>

      <div className="mood-grid" role="group" aria-label="Choose the mood that feels right">
        {moods.map((mood) => (
          <button key={mood.family} type="button" className={`mood-card${selectedMood?.family === mood.family ? ' selected' : ''}`}
            aria-pressed={selectedMood?.family === mood.family} onClick={() => setSelectedMood(mood)}>
            <span className="mood-symbol" aria-hidden="true">{mood.symbol}</span>
            <span className="mood-title">{mood.label}</span>
            <span className="mood-description">{mood.description}</span>
          </button>
        ))}
      </div>

      <LoadState loading={loading} error={error} onRetry={reload}>
        {match ? (
          <section className="card finder-result" aria-live="polite">
            <div>
              <span className="kicker">Your story for today</span>
              <h2>{match.name}</h2>
              <p className="muted">{match.description}</p>
              {matches.length > 1 ? <span className="pill pill-brand">+ {matches.length - 1} more in the {selectedMood.family} family</span> : null}
            </div>
            <ProductCard product={match} />
          </section>
        ) : (
          <div className="empty">
            {selectedMood
              ? `Nothing in the ${selectedMood.family} family is in stock right now. Try another mood.`
              : 'Choose a mood above and your scent story will appear here.'}
          </div>
        )}
      </LoadState>
    </>
  );
}
