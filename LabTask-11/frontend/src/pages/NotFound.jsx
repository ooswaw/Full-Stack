import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States';

export default function NotFound() {
  return (
    <div className="container page">
      <EmptyState title="We can't find that page" action={<Link to="/" className="btn">Back to home</Link>}>
        The link may be out of date, or the page may have moved.
      </EmptyState>
    </div>
  );
}
