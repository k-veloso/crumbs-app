export function loadProductDemoVideo(
  video: HTMLVideoElement,
  mp4: string,
  preload = video.preload,
) {
  const sources = video.querySelectorAll<HTMLSourceElement>("source[data-src]");
  if (video.hasAttribute("src") || video.querySelector("source[src]")) return;

  video.preload = preload;
  if (sources.length === 0) {
    video.src = mp4;
    return;
  }

  for (const source of sources) {
    source.src = source.dataset.src!;
  }
  video.load();
}
