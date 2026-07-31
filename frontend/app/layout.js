import "./globals.css";

export const metadata = {
  title: "Agentic AI Supply Chain Orchestrator for RMG",
  description: "Autonomous AI Agents Managing Your RMG Factory in Real-Time",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

