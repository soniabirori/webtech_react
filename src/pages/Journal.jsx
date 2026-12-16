import { Link } from 'react-router-dom';
import { stories } from '../data/stories';

export default function Journal() {
  return (
    <>
      <div className="page-head">
        <span className="kicker">Our stories</span>
        <h1>Little things, lingering</h1>
        <p>Thoughts on scent, memory, and making the everyday feel a little more like yours.</p>
      </div>
      <div className="journal-grid">
        {stories.map((story) => (
          <article className="card journal-card" key={story.id}>
            <img src={story.image} alt={story.imageAlt} loading="lazy" />
            <div className="journal-body">
              <div className="journal-meta"><span className="kicker">{story.category}</span><span>{story.date}</span></div>
              <h2 className="h3">{story.title}</h2>
              <p>{story.body}</p>
              <Link to="/collection" className="btn btn-outline btn-sm">Find a scent to go with it</Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
