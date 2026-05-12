export type FileType =
  | "markdown"
  | "text"
  | "pdf";

export function getFileType(
  path: string
): FileType {
  const lower = path.toLowerCase();

  if (lower.endsWith(".pdf")) {
    return "pdf";
  }

  if (lower.endsWith(".txt")) {
    return "text";
  }

  return "markdown";
}