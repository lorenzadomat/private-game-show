export function openTvWindow() {
  const url = `${location.pathname}${location.search}#/tv`;
  window.open(url, 'gameshow-tv', 'popup=yes,width=1280,height=720');
}
