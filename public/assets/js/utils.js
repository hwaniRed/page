export function getUsernameFromPath() {
  const path = window.location.pathname.trim();

  if (path.startsWith("/@")) {
    return decodeURIComponent(path.slice(2));
  }

  return "";
}

export function escapeHtml(value = "") {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function formatDateInputValue(date) {
  if (!date) return "";
  const d = new Date(date);
  const year = d.getFullYear();
  const month = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isOpenDateAvailable(openDate) {
  if (!openDate) return true;
  const target = new Date(openDate).getTime();
  return Date.now() >= target;
}

export function showAlert(message) {
  window.alert(message);
}

export function goTo(url) {
  window.location.href = url;
}
