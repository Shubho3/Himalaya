import Link from "next/link";

export default function NotFound() {
  return (
    <main className="band">
      <div className="in">
        <h1>Page not found.</h1>
        <p style={{ margin: "18px 0 24px" }}>
          The page you are looking for does not exist or may have moved.
        </p>
        <Link className="btn" href="/">
          Return home
        </Link>
      </div>
    </main>
  );
}
