import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dinner Box - 今晚吃什么？",
  description: "家庭餐厅随机抽选器",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
