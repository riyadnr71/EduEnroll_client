"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function StudentNav() {
  const path = usePathname();
  const items = [
    ["/dashboard/student", "Overview"],
    ["/dashboard/student/enrollments", "My learning"],
    ["/dashboard/student/payments", "Payments"],
    ["/dashboard/student/profile", "Profile"],
  ];
  return (
    <nav className="student-dashboard-nav" aria-label="Student dashboard">
      {items.map(([href, label]) => (
        <Link key={href} className={path === href ? "active" : ""} href={href}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
