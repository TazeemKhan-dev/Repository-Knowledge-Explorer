import RepoShell from "@/components/RepoShell";
import { fetchRepoTree } from "@/lib/github";
import { buildIndex } from "@/lib/indexer";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{
    owner: string;
    repo: string;
  }>;
};

export default async function RepoPage({ params }: Props) {
  const { owner, repo } = await params;

  const repoData = await fetchRepoTree(owner, repo);

  const index = buildIndex(repoData.tree);

  return (
    <RepoShell owner={owner} repo={repo} index={index} initialPath={null} />
  );
}
