import type { Metadata } from "next";
import { Archivo, Montserrat, Pacifico } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-archivo",
  display: "swap",
});

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-logo",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "TaskD", template: "%s · TaskD" },
  description: "Déléguez facilement les tâches n'importe quand et n'importe où",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${archivo.variable} ${pacifico.variable}`}>
      <body>{children}</body>
    </html>
  );
}
