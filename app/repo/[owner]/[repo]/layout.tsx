import RepoShell from "@/components/RepoShell";
import { fetchRepoTree } from "@/lib/github";
import { buildIndex } from "@/lib/indexer";

export default async function RepoLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo } = await params;

  const data = await fetchRepoTree(owner, repo);
  const index = buildIndex(data.tree);

  return (
    <RepoShell owner={owner} repo={repo} index={index}>
      {children}
    </RepoShell>
  );
}
