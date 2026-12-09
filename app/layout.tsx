export const metadata = {
  title: "Can I work here? — Italy work-permit checker",
  description:
    "Check which legal pathway could let you work in Italy, based on your status and a job offer. Open source, not legal advice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#fafaf8" }}>
        {children}
      </body>
    </html>
  );
}
