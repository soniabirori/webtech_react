import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import LoadState from '../components/LoadState';
import { getFragrances } from '../api/scentApi';
import { useApiData } from '../hooks/useApiData';
import { plural } from '../utils/format';

const ALL = 'All scents';

export default function Collection() {
  const { data: fragrances, loading, error, reload } = useApiData(getFragrances, []);
  // the search text and chosen family live in the URL (?search=amber&family=Warm), so the top search bar can link here
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const activeFamily = params.get('family') || ALL;

  function setFilter(key, value) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value && value !== ALL) next.set(key, value); else next.delete(key);
      return next;
    }, { replace: true });
  }

  const families = [ALL, ...new Set(fragrances.map((fragrance) => fragrance.family.name))];
  const query = search.trim().toLowerCase();
  const shown = fragrances.filter((fragrance) =>
    (activeFamily === ALL || fragrance.family.name === activeFamily)
    && (!query
      || fragrance.name.toLowerCase().includes(query)
      || fragrance.notes.some((note) => note.toLowerCase().includes(query))));

  return (
    <>
      <div className="page-head">
        <span className="kicker">Shop</span>
        <h1>The collection</h1>
        <p>Little worlds in a bottle. Find the one that feels most like yours.</p>
      </div>

      <LoadState loading={loading} error={error} onRetry={reload} label="Loading the collection…">
        <div className="filters">
          <div className="chips" role="group" aria-label="Filter by scent family">
            {families.map((family) => (
              <button key={family} type="button" className={`chip${activeFamily === family ? ' active' : ''}`}
                aria-pressed={activeFamily === family} onClick={() => setFilter('family', family)}>
                {family}
              </button>
            ))}
          </div>
          <input type="search" value={search} onChange={(event) => setFilter('search', event.target.value)}
            placeholder="Search name or note…" aria-label="Search fragrances by name or note" />
        </div>
        <p className="result-count">{plural(shown.length, 'fragrance')}</p>
        {shown.length ? (
          <div className="card-grid">
            {shown.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="empty">No fragrances match “{search}”. Try another note, like amber or rose.</div>
        )}
      </LoadState>
    </>
  );
}
