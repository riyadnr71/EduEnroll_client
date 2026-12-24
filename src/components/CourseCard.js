import Link from "next/link";
export default function CourseCard({ course }) {
  return (
    <article className="card" style={{ overflow: "hidden" }}>
      <Link href={`/courses/${course.slug}`}>
        <div
          style={{
            height: 175,
            background: course.thumbnail
              ? `url(${course.thumbnail}) center/cover`
              : "linear-gradient(135deg,#e6edff,#f4f6fb)",
            display: "flex",
            alignItems: "end",
            padding: 16,
          }}
        >
          <span
            style={{
              background: "white",
              borderRadius: 30,
              padding: "6px 10px",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {course.category}
          </span>
        </div>
      </Link>
      <div style={{ padding: 18 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
            color: "#697991",
            fontSize: 12,
          }}
        >
          <span>{course.level}</span>
          <span>{course.duration}</span>
        </div>
        <Link href={`/courses/${course.slug}`}>
          <h3 style={{ fontSize: 18, margin: "11px 0", lineHeight: 1.35 }}>
            {course.title}
          </h3>
        </Link>
        <p
          style={{
            fontSize: 14,
            color: "#65748a",
            lineHeight: 1.55,
            minHeight: 44,
            margin: "0 0 16px",
          }}
        >
          {course.shortDescription}
        </p>
        <div
          style={{
            borderTop: "1px solid #edf0f5",
            paddingTop: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 19, fontWeight: 800 }}>
            {course.price === 0
              ? "Free"
              : `$${(course.price / 100).toFixed(2)}`}
          </span>
          <Link href={`/courses/${course.slug}`} className="navlink">
            View course →
          </Link>
        </div>
      </div>
    </article>
  );
}
