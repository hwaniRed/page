import { showAlert } from "./utils.js";

export async function copyCurrentUrl() {
  await navigator.clipboard.writeText(window.location.href);
  showAlert("링크가 복사되었습니다.");
}

export async function shareCurrentPage(title = "MyLink") {
  if (navigator.share) {
    await navigator.share({
      title,
      url: window.location.href,
    });
    return;
  }

  await copyCurrentUrl();
}

export function shareToKakao() {
  showAlert("카카오 공유는 카카오 SDK 연동 후 사용 가능합니다.");
}
