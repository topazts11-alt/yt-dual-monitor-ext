function extractVideoId(href) {
  try {
    const url = new URL(href, location.origin);
    if (url.pathname === '/watch' && url.searchParams.has('v')) {
      return url.searchParams.get('v');
    }
    const match = url.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (match) return match[1];
  } catch (e) {}
  return null;
}

// 선택창(youtube.com)에서 썸네일 클릭 가로채기
document.addEventListener(
  'click',
  (e) => {
    // 스크립트가 만든 가짜 클릭(isTrusted === false)이나 Alt+클릭은 그냥 통과시킴
    if (!e.isTrusted || e.altKey) return;

    const anchor = e.target.closest('a[href*="/watch"], a[href*="/shorts/"]');
    if (!anchor) return;

    const videoId = extractVideoId(anchor.href);
    if (!videoId) return;

    e.preventDefault();
    e.stopPropagation();

    chrome.runtime.sendMessage({ type: 'PLAY_VIDEO', videoId });
  },
  true
);

// 재생창에서 전체화면 유지한 채 영상만 교체
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'SWITCH_VIDEO' && msg.videoId) {
    const link = document.createElement('a');
    link.href = `/watch?v=${msg.videoId}`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
});