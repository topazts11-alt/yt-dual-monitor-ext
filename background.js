let playerTabId = null;

// 확장 프로그램 아이콘을 클릭하면 재생창을 엽니다.
chrome.action.onClicked.addListener(() => {
  openOrFocusPlayer('https://www.youtube.com');
});

function openOrFocusPlayer(url, videoId = null) {
  if (playerTabId !== null) {
    chrome.tabs.get(playerTabId, (tab) => {
      if (chrome.runtime.lastError || !tab) {
        createPlayerWindow(url);
      } else if (videoId) {
        // 재생창의 유튜브 실제 플레이어(#movie_player)에 직접 영상 ID 주입
        chrome.scripting.executeScript({
          target: { tabId: playerTabId },
          world: 'MAIN',
          func: (id) => {
            const player = document.getElementById('movie_player');
            if (player && typeof player.loadVideoById === 'function') {
              player.loadVideoById(id);
            } else {
              location.href = `https://www.youtube.com/watch?v=${id}`;
            }
          },
          args: [videoId]
        }).catch(() => {
          chrome.tabs.update(playerTabId, { url });
        });
      }
    });
  } else {
    createPlayerWindow(url);
  }
}

function createPlayerWindow(url) {
  chrome.windows.create(
    { url, type: 'popup', width: 1280, height: 720 },
    (win) => {
      if (win && win.tabs && win.tabs.length > 0) {
        playerTabId = win.tabs[0].id;
      }
    }
  );
}

// 선택창(youtube.com)에서 보낸 영상 재생 요청 수신
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'PLAY_VIDEO' && msg.videoId) {
    const url = `https://www.youtube.com/watch?v=${msg.videoId}&autoplay=1`;
    openOrFocusPlayer(url, msg.videoId);
  }
});

// 재생창이 닫히면 ID 초기화
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === playerTabId) {
    playerTabId = null;
  }
});