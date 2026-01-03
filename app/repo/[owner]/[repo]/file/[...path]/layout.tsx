import RepoShell from "@/components/RepoShell";
import { fetchRepoTree } from "@/lib/github";
import { buildIndex } from "@/lib/indexer";

export default async function FileLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{
    owner: string;
    repo: string;
    path: string[];
  }>;
}) {
  const { owner, repo, path } = await params;

  /* -------- fetch repo once -------- */
  const repoData = await fetchRepoTree(owner, repo);
  const index = buildIndex(repoData.tree);

  /* -------- current file -------- */
  const filePath = path.join("/");

  /* -------- compute prev / next -------- */
  const orderedTopics = Object.values(index).sort(
    (a: any, b: any) => a.id - b.id
  );

  const allFiles = orderedTopics.flatMap((topic: any) => topic.files);

  const normalizePath = (p: string) =>
    decodeURIComponent(p).normalize("NFKD").replace(/\s+/g, " ").trim();

  const currentIdx = allFiles.findIndex(
    (f: any) => normalizePath(f.path) === normalizePath(filePath)
  );

  const prev = currentIdx > 0 ? allFiles[currentIdx - 1] : null;
  const next =
    currentIdx >= 0 && currentIdx < allFiles.length - 1
      ? allFiles[currentIdx + 1]
      : null;

  return (
    <RepoShell owner={owner} repo={repo} index={index} prev={prev} next={next}>
      {children}
    </RepoShell>
  );
}
