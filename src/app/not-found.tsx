import Link from "next/link";
export default function NotFound() {
  return (
    <section
      className="page-hero"
      style={{ minHeight: "80vh", display: "grid", alignItems: "center" }}
    >
      <div className="container">
        <div className="eyebrow">404 · Page not found</div>
        <h1 className="display">
          This page
          <br />
          <em>is elsewhere.</em>
        </h1>
        <p>Let’s get you back to Metropolitan School.</p>
        <Link href="/" className="button-dark">
          Return home
        </Link>
      </div>
    </section>
  );
}
