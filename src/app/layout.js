import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
export const metadata = {
  title: "EduEnroll | Learn with direction",
  description:
    "Find practical courses and build your next skill with EduEnroll.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
