import { notFound } from "next/navigation";
import { fetchMarkdownFile } from "@/lib/github";
import MarkdownViewer from "@/components/MarkdownViewer";

type PageProps = {
  params: Promise<{
    owner: string;
    repo: string;
    path: string[];
  }>;
};

export default async function ProblemPage({ params }: PageProps) {
  const { owner, repo, path } = await params;

  if (!path?.length) notFound();

  const filePath = path.join("/");

  const branch = "main"; // branch resolution already handled upstream if needed

  const content = await fetchMarkdownFile(owner, repo, branch, filePath);

  return <MarkdownViewer content={content} />;
}
