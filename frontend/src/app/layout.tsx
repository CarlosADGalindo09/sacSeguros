import React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./css/globals.css";
import { Flowbite, ThemeModeScript } from "flowbite-react";
import customTheme from "@/utils/theme/custom-theme";
import "../utils/i18n";
import NextTopLoader from "nextjs-toploader";
//import { Toaster } from "@/app/components/shadcn-ui/Default-Ui/toaster";
import { CustomizerContextProvider } from "./context/CustomizerContext";
import SessionProvider from "./auth/context/SessionProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SAC - Seguros",
  description: "Asesores en materia de Seguros y Fianzas."
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logoSacIcono.png" type="image/svg+xml" />
        <ThemeModeScript />
      </head>
      <body className={`${inter.className}`}>
        <Flowbite theme={{ theme: customTheme }}>
          <NextTopLoader color="var(--color-primary)" />
          <CustomizerContextProvider>
            <SessionProvider>
              {children}
            </SessionProvider>
          </CustomizerContextProvider>
        </Flowbite>
        {/* <Toaster /> */}
      </body>
    </html>
  );
}
