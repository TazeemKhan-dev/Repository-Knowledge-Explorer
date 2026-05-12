export function getSavedPdfPage(fileUrl: string) {
  if (typeof window === "undefined") return 1;

  const saved = localStorage.getItem(
    `pdf-page-${fileUrl}`,
  );

  return saved ? Number(saved) : 1;
}

export function savePdfPage(
  fileUrl: string,
  page: number,
) {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    `pdf-page-${fileUrl}`,
    String(page),
  );
}