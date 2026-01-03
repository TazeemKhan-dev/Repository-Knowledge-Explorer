import { redirect } from "next/navigation";
import { fetchRepoTree } from "@/lib/github";
import { buildIndex } from "@/lib/indexer";

export default async function RepoPage({
  params,
}: {
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo } = await params;

  // Fetch repo tree (cached by Next fetch)
  const data = await fetchRepoTree(owner, repo);
  const index = buildIndex(data.tree);

  // Pick first topic by id
  const topics = Object.values(index).sort((a: any, b: any) => a.id - b.id);

  if (!topics.length) {
    return null;
  }

  const firstTopic = topics[0];
  if (!firstTopic.files.length) {
    return null;
  }

  const firstFile = firstTopic.files[0];

  redirect(
    `/repo/${owner}/${repo}/file/${firstFile.path
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`
  );
}
