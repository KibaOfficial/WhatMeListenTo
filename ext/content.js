// Copyright (c) 2026 KibaOfficial
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

const SELECTORS = {
  playerBar: "ytmusic-player-bar",
  title: "ytmusic-player-bar .title",
  artist: "ytmusic-player-bar .byline",
  albumArt: "ytmusic-player-bar .image",
  playPauseButton: "#play-pause-button",
};

let currentTrack = {
  title: "",
  artist: "",
  albumArt: "",
  isPlaying: false,
};

function getVideoID() {
  const params = new URLSearchParams(window.location.search);
  return params.get("v") || null;
}

function getTrackInfo() {
  const titleEl = document.querySelector(SELECTORS.title);
  const artistEl = document.querySelector(SELECTORS.artist);
  const playPauseEl = document.querySelector(SELECTORS.playPauseButton);

  const title = titleEl?.textContent?.trim() || "Unknown Title";

  let artist = "Unknown Artist";
  if (artistEl) {
    const fullByline = artistEl.textContent?.trim() || "";
    artist = fullByline.split("•")[0]?.trim() || fullByline;
  }

  const videoID = getVideoID();
  const albumArt = videoID
    ? `https://i.ytimg.com/vi/${videoID}/hqdefault.jpg`
    : "";

  const isPlaying = playPauseEl?.title === "Pausieren";

  return { title, artist, albumArt, videoID, isPlaying };
}

function checkForTrackChange() {
  const newTrack = getTrackInfo();

  const hasChanged =
    newTrack.title !== currentTrack.title ||
    newTrack.artist !== currentTrack.artist ||
    newTrack.videoID !== currentTrack.videoID ||
    newTrack.isPlaying !== currentTrack.isPlaying;

  if (hasChanged) {
    currentTrack = newTrack;

    chrome.runtime.sendMessage({
      type: "TRACK_UPDATE",
      data: currentTrack,
    });

    console.log("[WhoMeListenTo] Track update:", currentTrack);
  }
}

function startObserver() {
  const playerBar = document.querySelector(SELECTORS.playerBar);

  if (!playerBar) {
    console.log("[WhoMeListenTo] Waiting for player bar...");
    setTimeout(startObserver, 1000);
    return;
  }

  const observer = new MutationObserver(() => checkForTrackChange());

  observer.observe(playerBar, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  let lastUrl = location.href;
  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      checkForTrackChange();
    }
  }, 500);

  checkForTrackChange();
  console.log("[WhoMeListenTo] Observer started");
}

startObserver();
setInterval(checkForTrackChange, 2000);