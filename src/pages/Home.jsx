import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { getFragrances } from '../api/scentApi';
import { useApiData } from '../hooks/useApiData';
import { money } from '../utils/format';
import Icon from '../components/Icon';
import LoadState from '../components/LoadState';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: fragrances, loading, error, reload } = useApiData(getFragrances, []);

  // the home page shows the featured fragrances (or the first three if none are featured)
  const featured = fragrances.filter((fragrance) => fragrance.featured);
  const highlights = (featured.length ? featured : fragrances).slice(0, 3);
  const familyCount = new Set(fragrances.map((fragrance) => fragrance.family.name)).size;
  const fromPrice = fragrances.length ? Math.min(...fragrances.map((fragrance) => Number(fragrance.price))) : 0;
  const inStock = fragrances.filter((fragrance) => fragrance.stock > 0).length;

  function search(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q')?.toString().trim();
    navigate(value ? `/collection?search=${encodeURIComponent(value)}` : '/collection');
  }

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">{user ? `Welcome back, ${user.firstName}` : 'Small-batch fragrances'}</span>
          <h1>A scent can<br /><span className="soft">say everything.</span></h1>
          <p className="lead">Discover the notes, moods and little moments that make a fragrance feel like yours, then have it delivered to your door.</p>
          <form className="hero-search" role="search" onSubmit={search}>
            <Icon name="search" size={18} />
            <input name="q" type="search" placeholder="Search a fragrance or a note, e.g. rose…" aria-label="Search fragrances" />
            <button className="btn btn-primary" type="submit">Search</button>
          </form>
          <div className="quick-actions">
            <Link to="/collection" className="quick"><Icon name="bottle" /> Shop the collection</Link>
            <Link to="/scent-finder" className="quick rose"><Icon name="sparkle" /> Find your scent</Link>
          </div>
        </div>

        <div className="stats" aria-label="Shop at a glance">
          <div className="stat"><div className="stat-number">{loading ? '–' : fragrances.length}</div><div className="stat-label">Fragrances</div></div>
          <div className="stat stat-rose"><div className="stat-number">{loading ? '–' : familyCount}</div><div className="stat-label">Scent families</div></div>
          <div className="stat stat-green"><div className="stat-number">{loading ? '–' : inStock}</div><div className="stat-label">In stock now</div></div>
          <div className="stat stat-gold"><div className="stat-number">{loading ? '–' : money(fromPrice).replace('.00', '')}</div><div className="stat-label">Bottles from</div></div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <span className="kicker">The fragrance edit</span>
            <h2>Find your next chapter</h2>
          </div>
          <Link to="/collection" className="btn btn-outline">View all</Link>
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} label="Loading our fragrances…">
          <div className="card-grid">
            {highlights.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </LoadState>
      </section>

      <section className="section">
        <div className="section-head center">
          <div>
            <span className="kicker">How it works</span>
            <h2>From mood to doorstep</h2>
          </div>
        </div>
        <ol className="steps">
          <li><span className="step-num">1</span><h3>Pick a mood</h3><p>Browse the collection or let the scent finder suggest a match.</p></li>
          <li><span className="step-num">2</span><h3>Fill your bag</h3><p>Add the bottles you love. We only sell what is really in stock.</p></li>
          <li><span className="step-num">3</span><h3>We deliver</h3><p>Check out with your address and follow your order from your profile.</p></li>
        </ol>
      </section>

      <section className="cta">
        <div>
          <h2>Not sure where to start?</h2>
          <p>Tell us how today feels and we will find the scent story that fits.</p>
        </div>
        <Link to="/scent-finder" className="btn btn-lg">Find your scent</Link>
      </section>
    </>
  );
}
