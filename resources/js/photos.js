// Keep ordinary image links for browsers without dialogs and for new tabs.
(() => {
  const viewer = document.createElement("dialog");
  if (!viewer.showModal) return;

  viewer.className = "photo-viewer";
  viewer.setAttribute("aria-label", "Full photo");
  const photo = new Image();
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close photo");
  viewer.append(photo, close);
  document.body.append(viewer);
  viewer.addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => {
    photo.removeAttribute("src");
    photo.alt = "";
  });

  for (const link of document.querySelectorAll("a.hero-duo, .personal-photo a, .dog-card a, .photo-gallery a")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.alt = link.querySelector("img").alt;
      photo.src = link.href;
      viewer.showModal();
    });
  }
})();
