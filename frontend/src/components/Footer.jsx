import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h3 className="footer-brand">StayFinder</h3>
          <p className="footer-text">
            Browse curated hotel listings, compare nightly rates, and view exact map locations.
          </p>
        </div>

        <div>
          <h4 className="footer-heading">Navigation</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/#hotels-list">Hotels</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/add-hotel">Add Hotel</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="footer-heading">Information</h4>
          <ul>
            <li><Link to="/about">How It Works</Link></li>
            <li><Link to="/">Price Filters</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="footer-heading">Contact</h4>
          <p className="footer-text">support@stayfinder.com</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} StayFinder. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
