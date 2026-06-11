import "./globals.css";

export const metadata = {
  title: "家づくり対話室",
  description: "理想の暮らしを、対話から。",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
