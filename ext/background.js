// Copyright (c) 2026 KibaOfficial
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

// Current track state
let currentTrack = {
  title: "",
  artist: "",
  albumArt: "",
  videoID: "",
  isPlaying: false,
};

// OBS WebSocket state
let obsWebSocket = null;
let obsConnected = false;
let reconnectInterval = null;
const OBS_WS_URL = "ws://localhost:4455";

// ========== OBS WEBSOCKET v5 ==========

async function connectToOBS() {
  if (obsWebSocket && obsWebSocket.readyState === WebSocket.OPEN) {
    console.log("[WhoMeListenTo] Already connected to OBS");
    return;
  }

  try {
    obsWebSocket = new WebSocket(OBS_WS_URL);

    obsWebSocket.onopen = () => {
      console.log("[WhoMeListenTo] WebSocket connected to OBS");
      // OBS WebSocket v5 requires identification
      // Since no password, we send a simple Identify
    };

    obsWebSocket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      handleOBSMessage(message);
    };

    obsWebSocket.onclose = () => {
      console.log("[WhoMeListenTo] OBS WebSocket closed");
      obsConnected = false;
      scheduleReconnect();
    };

    obsWebSocket.onerror = (error) => {
      console.error("[WhoMeListenTo] OBS WebSocket error:", error);
      obsConnected = false;
    };

  } catch (error) {
    console.error("[WhoMeListenTo] Failed to connect to OBS:", error);
    scheduleReconnect();
  }
}

function handleOBSMessage(message) {
  const { op, d } = message;

  // op 0 = Hello (server greeting)
  if (op === 0) {
    console.log("[WhoMeListenTo] OBS Hello received, identifying...");
    // Send Identify (op 1) - no auth needed
    sendOBSMessage(1, { rpcVersion: 1 });
  }

  // op 2 = Identified (auth successful)
  if (op === 2) {
    console.log("[WhoMeListenTo] OBS Identified successfully!");
    obsConnected = true;
    // Clear reconnect timer
    if (reconnectInterval) {
      clearInterval(reconnectInterval);
      reconnectInterval = null;
    }
    // Send current track if we have one
    if (currentTrack.title) {
      sendTrackToOBS(currentTrack);
    }
  }

  // op 7 = RequestResponse
  if (op === 7) {
    console.log("[WhoMeListenTo] OBS Response:", d);
  }
}

function sendOBSMessage(op, data) {
  if (!obsWebSocket || obsWebSocket.readyState !== WebSocket.OPEN) return;
  
  obsWebSocket.send(JSON.stringify({ op, d: data }));
}

function sendOBSRequest(requestType, requestData = {}) {
  const requestId = crypto.randomUUID();
  sendOBSMessage(6, {
    requestType,
    requestId,
    requestData,
  });
  return requestId;
}

function sendTrackToOBS(track) {
  if (!obsConnected) {
    console.log("[WhoMeListenTo] Not connected to OBS, skipping send");
    return;
  }

  // Use CallVendorRequest with obs-browser to emit event directly to Browser Sources
  // This uses the obs-browser vendor integration which delivers events via window.addEventListener
  sendOBSRequest("CallVendorRequest", {
    vendorName: "obs-browser",
    requestType: "emit_event",
    requestData: {
      event_name: "whomelistento_track",
      event_data: track,
    },
  });

  console.log("[WhoMeListenTo] Sent track to OBS:", track.title);
}

function scheduleReconnect() {
  if (reconnectInterval) return;
  
  console.log("[WhoMeListenTo] Scheduling OBS reconnect in 5s...");
  reconnectInterval = setInterval(() => {
    if (!obsConnected) {
      console.log("[WhoMeListenTo] Attempting OBS reconnect...");
      connectToOBS();
    }
  }, 5000);
}

// ========== MESSAGE HANDLING ==========

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "TRACK_UPDATE") {
    currentTrack = message.data;
    console.log("[WhoMeListenTo Background] Track updated:", currentTrack);

    // Send to OBS
    sendTrackToOBS(currentTrack);

    // Broadcast to popup if open
    chrome.runtime.sendMessage({
      type: "TRACK_BROADCAST",
      data: currentTrack,
    }).catch(() => {});

    sendResponse({ success: true });
  }

  if (message.type === "GET_CURRENT_TRACK") {
    sendResponse({ track: currentTrack });
  }

  if (message.type === "OBS_CONNECT") {
    connectToOBS();
    sendResponse({ success: true });
  }

  if (message.type === "OBS_STATUS") {
    sendResponse({ connected: obsConnected });
  }

  return true;
});

// ========== INIT ==========

console.log("[WhoMeListenTo Background] Service worker started");
connectToOBS();