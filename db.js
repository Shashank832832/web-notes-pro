export async function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("NotesDB", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("images")) {
        request.result.createObjectStore("images", { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveScreenshot(blob) {
  const db = await openDB();
  const tx = db.transaction("images", "readwrite");
  tx.objectStore("images").add({ blob, timestamp: new Date().toLocaleString() });
}

export async function deleteScreenshot(id) {
  const db = await openDB();
  const tx = db.transaction("images", "readwrite");
  tx.objectStore("images").delete(id);
  return tx.complete;
}

export async function getAllScreenshots() {
  const db = await openDB();
  return new Promise((resolve) => {
    const request = db.transaction("images").objectStore("images").getAll();
    request.onsuccess = () => resolve(request.result);
  });
}

export async function clearDatabase() {
  const db = await openDB();
  const tx = db.transaction("images", "readwrite");
  tx.objectStore("images").clear();
}