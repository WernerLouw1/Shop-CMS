export function pageNumbers(pages: number) {
  return Array.from({ length: pages }, (_, index) => index + 1);
}
