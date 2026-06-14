import { saveScreenshot } from './db.js';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "capture_screen") {
    chrome.tabs.captureVisibleTab(null, { format: "png" }, async (dataUrl) => {
      if (chrome.runtime.lastError) {
        sendResponse({ status: "error" });
        return;
      }

      let finalBlob;
      if (request.area) {
        finalBlob = await cropImage(dataUrl, request.area);
      } else {
        const response = await fetch(dataUrl);
        finalBlob = await response.blob();
      }
      
      await saveScreenshot(finalBlob);
      sendResponse({ status: "captured" });
    });
    return true; 
  }
});

async function cropImage(dataUrl, area) {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const img = await createImageBitmap(blob);
  const dpr = area.devicePixelRatio || 1;
  
  const canvas = new OffscreenCanvas(area.w * dpr, area.h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false; 

  ctx.drawImage(
    img, 
    area.x * dpr, area.y * dpr, area.w * dpr, area.h * dpr, 
    0, 0, canvas.width, canvas.height
  );
  
  return await canvas.convertToBlob({ type: 'image/png' });
}