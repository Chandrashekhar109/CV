import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lost">
      <h1 className="title title--xl">This page isn&apos;t here</h1>
      <p className="lead">The link may be old or mistyped. Everything is on one page.</p>
      <Link className="btn btn--fill" href="/">
        Go to the portfolio
      </Link>
    </main>
  );
}
