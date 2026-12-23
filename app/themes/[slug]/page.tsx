import { redirect, notFound } from "next/navigation";
import themeData from "@/data/themes.json";

export function generateStaticParams() {
  return themeData.themes.map((theme) => ({ slug: theme.slug }));
}

export default async function ThemePreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const theme = themeData.themes.find((item) => item.slug === slug);
  if (!theme) notFound();
  redirect(theme.previewUrl);
}
