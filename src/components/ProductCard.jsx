import { useOutletContext } from 'react-router-dom';
import { money } from '../utils/format';
import Icon from './Icon';

// One fragrance in a grid: photo, family, name, notes, price and "Add" button.
export default function ProductCard({ product }) {
  const { addToBag } = useOutletContext();
  const soldOut = product.stock === 0;

  return (
    <article className={`product-card${soldOut ? ' is-sold-out' : ''}`}>
      <div className="product-img">
        <img src={product.image} alt={product.imageAlt || product.name} loading="lazy" />
        <span className="family-badge">{product.family?.name}</span>
        {soldOut
          ? <span className="stock-badge sold-out">Sold out</span>
          : product.stock <= 5 ? <span className="stock-badge">Only {product.stock} left</span> : null}
      </div>
      <div className="product-body">
        {product.mood ? <span className="product-mood">{product.mood}</span> : null}
        <h3>{product.name}</h3>
        {product.tagline ? <p className="product-tagline">{product.tagline}</p> : null}
        {product.notes.length ? (
          <div className="pills">{product.notes.map((note) => <span key={note} className="pill">{note}</span>)}</div>
        ) : null}
        <div className="product-foot">
          <span className="price">{money(product.price)} <small>/ {product.size}</small></span>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => addToBag(product)} disabled={soldOut}
            aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}>
            <Icon name="plus" size={16} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
