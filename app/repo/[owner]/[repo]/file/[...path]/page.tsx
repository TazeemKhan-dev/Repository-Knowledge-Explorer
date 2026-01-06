import { notFound } from "next/navigation";
import Link from "next/link";
import { fetchRepoTree, fetchMarkdownFile } from "@/lib/github";
import { buildIndex } from "@/lib/indexer";
import MarkdownViewer from "@/components/MarkdownViewer";
import { ArrowLeft, ArrowRight } from "lucide-react";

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

  // ✅ SAFE: cached fetch, not duplicated network call
  const repoData = await fetchRepoTree(owner, repo);
  const index = buildIndex(repoData.tree);

  const branch =
    (repoData as any).defaultBranch ||
    (repoData as any).default_branch ||
    "main";

  const content = await fetchMarkdownFile(owner, repo, branch, filePath);

  const orderedTopics = Object.values(index).sort(
    (a: any, b: any) => a.id - b.id
  );
  const allFiles = orderedTopics.flatMap((topic: any) => topic.files);

  function normalizePath(p: string) {
    return decodeURIComponent(p).normalize("NFKD").replace(/\s+/g, " ").trim();
  }

  const currentIdx = allFiles.findIndex(
    (f: any) => normalizePath(f.path) === normalizePath(filePath)
  );

  const prev = currentIdx > 0 ? allFiles[currentIdx - 1] : null;
  const next =
    currentIdx < allFiles.length - 1 ? allFiles[currentIdx + 1] : null;

  return (
    <>
      {/* ⬅️ ➡️ NAVIGATION */}
        <div className="md-nav-links mb-6 flex items-center justify-between">

        {prev ? (
          <Link
            href={`/repo/${owner}/${repo}/file/${prev.path
              .split("/")
              .map(encodeURIComponent)
              .join("/")}`}
            className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <ArrowLeft size={16} />
            {prev.title}
          </Link>
        ) : (
          <span />
        )}

        {next ? (
          <Link
            href={`/repo/${owner}/${repo}/file/${next.path
              .split("/")
              .map(encodeURIComponent)
              .join("/")}`}
            className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            {next.title}
            <ArrowRight size={16} />
          </Link>
        ) : (
          <span />
        )}
      </div>

      <MarkdownViewer content={content} />
    </>
  );
}
