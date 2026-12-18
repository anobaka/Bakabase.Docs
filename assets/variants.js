// Only the published walkthrough contains a variant table. Local static
// previews, print and the zoom dialog can always use the original images.
(() => {
  const table = document.getElementById("bb-image-variants");
  if (!table) return;
  const variants = JSON.parse(table.textContent);
  const root = document.body.dataset.root;
  window.bakabaseImageSet = (path) => {
    if (!path.startsWith(root)) return "";
    return (variants[path.slice(root.length)] || [])
      .map(({ src, width }) => root + src + " " + width + "w")
      .join(", ");
  };
})();
