let isSelecting = false, startX, startY, selectionBox, overlay;

document.addEventListener('keydown', async (e) => {
  const data = await chrome.storage.local.get(["extensionEnabled", "cropMode"]);
  if (data.extensionEnabled === false) return;
  const isTyping = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable;
  
  if (e.key.toLowerCase() === 's' && !isTyping) {
    if (data.cropMode) {
      startCrop();
    } else {
      chrome.runtime.sendMessage({ action: "capture_screen" }, (response) => {
        if (response && response.status === "captured") { showFlash(); }
      });
    }
  }
});

function startCrop() {
  if (isSelecting) return;
  isSelecting = true;
  document.body.style.cursor = 'crosshair';
  overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.3);z-index:999999;';
  document.body.appendChild(overlay);

  selectionBox = document.createElement('div');
  selectionBox.style.cssText = 'border:2px dashed #fff;position:fixed;z-index:1000000;pointer-events:none;';
  document.body.appendChild(selectionBox);

  overlay.onmousedown = (e) => {
    startX = e.clientX; startY = e.clientY;
    overlay.onmousemove = (moveEvent) => {
      selectionBox.style.left = Math.min(startX, moveEvent.clientX) + 'px';
      selectionBox.style.top = Math.min(startY, moveEvent.clientY) + 'px';
      selectionBox.style.width = Math.abs(moveEvent.clientX - startX) + 'px';
      selectionBox.style.height = Math.abs(moveEvent.clientY - startY) + 'px';
    };
  };

  window.onmouseup = () => {
    const rect = selectionBox.getBoundingClientRect();
    const dpr = window.devicePixelRatio;
    if (overlay) overlay.remove(); 
    if (selectionBox) selectionBox.remove();
    document.body.style.cursor = 'default';
    isSelecting = false;
    
    if (rect.width > 10) {
      const area = { x: rect.left, y: rect.top, w: rect.width, h: rect.height, devicePixelRatio: dpr };
      setTimeout(() => {
        chrome.runtime.sendMessage({ action: "capture_screen", area: area }, (response) => {
          if (response && response.status === "captured") { showFlash(area); }
        });
      }, 50);
    }
  };
}

function showFlash(area = null) {
  const f = document.createElement('div');
  if (area) {
    f.style.cssText = `position:fixed;top:${area.y}px;left:${area.x}px;width:${area.w}px;height:${area.h}px;background:rgba(34,96,204,0.9);opacity:0.8;z-index:999999;pointer-events:none;transition:opacity 0.2s;`;
  } else {
    f.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(34,96,204,0.9);opacity:0.7;z-index:999999;pointer-events:none;transition:opacity 0.2s;';
  }
  document.body.appendChild(f);
  setTimeout(() => { f.style.opacity = '0'; setTimeout(() => f.remove(), 200); }, 50);
}