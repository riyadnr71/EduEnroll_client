import Link from "next/link";
import SiteNav from "../../../components/SiteNav";
export default function Cancelled() {
  return (
    <>
      <SiteNav />
      <main
        className="container"
        style={{ padding: "80px 0", maxWidth: 650, textAlign: "center" }}
      >
        <div className="card" style={{ padding: 38 }}>
          <div className="eyebrow">Checkout cancelled</div>
          <h1>No payment was completed</h1>
          <p style={{ color: "#68778d" }}>
            Your checkout was cancelled. You can return to the course and try
            again when you’re ready.
          </p>
          <Link className="btn" href="/courses">
            Browse courses
          </Link>
        </div>
      </main>
    </>
  );
}
