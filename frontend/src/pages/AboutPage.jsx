import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About | StayFinder</title>
        <meta
          name="description"
          content="Learn more about StayFinder hotel listings, search filters, and interactive maps."
        />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>About</span>
          </div>
          <h1 className="page-title">About StayFinder</h1>
          <p className="page-subtitle">
            A straightforward hotel directory for browsing stays, pricing, and locations.
          </p>
        </div>
      </section>

      <main className="container page-content">
        <div className="about-card">
          <h2>Simple Hotel Discovery &amp; Listing Management</h2>
          <p>
            StayFinder helps travelers and property managers browse hotel listings with clear
            nightly pricing, detailed property descriptions, and interactive map coordinates.
          </p>

          <div className="about-grid">
            <div className="about-feature">
              <h3>Search &amp; Filter</h3>
              <p>
                Find properties quickly by title and narrow down options using minimum and maximum
                nightly price filters.
              </p>
            </div>

            <div className="about-feature">
              <h3>Location Maps</h3>
              <p>
                Inspect exact hotel coordinates on an interactive map and compare them with your
                current location.
              </p>
            </div>

            <div className="about-feature">
              <h3>Easy Updates</h3>
              <p>
                Add new hotel entries with photo previews, update pricing or descriptions, and
                manage listings cleanly.
              </p>
            </div>
          </div>

          <Link to="/" className="btn btn-primary">
            Browse Hotels
          </Link>
        </div>
      </main>
    </>
  );
}

export default AboutPage;
