import { getUserPage, getUserLinks } from "./api.js";
import {
  getUsernameFromPath,
  escapeHtml,
  isOpenDateAvailable,
  showAlert,
} from "./utils.js";
import { copyCurrentUrl, shareCurrentPage, shareToKakao } from "./share.js";

const state = {
  username: "",
  pageInfo: null,
  links: [],
  filteredLinks: [],
};

const elements = {
  root: document.getElementById("app"),
  profileImage: document.getElementById("profileImage"),
  pageTitle: document.getElementById("pageTitle"),
  searchInput: document.getElementById("searchInput"),
  linkList: document.getElementById("linkList"),
  businessSection: document.getElementById("businessSection"),
  businessTitle: document.getElementById("businessTitle"),
  businessDescription: document.getElementById("businessDescription"),
  businessEmail: document.getElementById("businessEmail"),
  joinButton: document.getElementById("joinButton"),
  copyLinkButton: document.getElementById("copyLinkButton"),
  kakaoShareButton: document.getElementById("kakaoShareButton"),
  moreShareButton: document.getElementById("moreShareButton"),
};

function applyTheme(theme) {
  document.body.classList.remove("theme-light", "theme-dark");
  document.body.classList.add(`theme-${theme || "light"}`);
}

function renderLinks(list) {
  if (!list.length) {
    elements.linkList.innerHTML =
      '<div class="card">표시할 링크가 없습니다.</div>';
    return;
  }

  elements.linkList.innerHTML = list
    .map((link) => {
      const thumb = link.thumbnailUrl || "/assets/img/default-thumb.png";

      return `
      <a class="link-item" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
        <img class="link-thumb" src="${escapeHtml(thumb)}" alt="${escapeHtml(link.title)}">
        <div class="link-content">
          <div class="link-title">${escapeHtml(link.title)}</div>
          <div class="link-url">${escapeHtml(link.url)}</div>
        </div>
      </a>
    `;
    })
    .join("");
}

function bindSearch() {
  elements.searchInput.addEventListener("input", (event) => {
    const keyword = event.target.value.trim().toLowerCase();

    if (!keyword) {
      state.filteredLinks = [...state.links];
    } else {
      state.filteredLinks = state.links.filter((item) =>
        item.title.toLowerCase().includes(keyword),
      );
    }

    renderLinks(state.filteredLinks);
  });
}

function bindShare() {
  elements.copyLinkButton.addEventListener("click", () => copyCurrentUrl());
  elements.kakaoShareButton.addEventListener("click", () => shareToKakao());
  elements.moreShareButton.addEventListener("click", () =>
    shareCurrentPage(state.pageInfo?.pageTitle || "MyLink"),
  );
}

function renderPageInfo(pageInfo) {
  elements.profileImage.src =
    pageInfo.profileImageUrl || "/assets/img/default-profile.png";
  elements.pageTitle.textContent = pageInfo.pageTitle || "MyLink";
  elements.businessTitle.textContent =
    pageInfo.businessTitle || "비즈니스 제안";
  elements.businessDescription.textContent = pageInfo.businessDescription || "";

  if (pageInfo.businessEmail) {
    elements.businessEmail.innerHTML = `<a href="mailto:${escapeHtml(pageInfo.businessEmail)}">${escapeHtml(pageInfo.businessEmail)}</a>`;
  } else {
    elements.businessEmail.innerHTML = "";
  }

  if (pageInfo.joinButtonUrl) {
    elements.joinButton.href = pageInfo.joinButtonUrl;
    elements.joinButton.textContent = pageInfo.joinButtonText || "가입하기";
    elements.joinButton.classList.remove("hidden");
  } else {
    elements.joinButton.classList.add("hidden");
  }

  applyTheme(pageInfo.theme);
}

async function init() {
  try {
    const username = getUsernameFromPath();

    if (!username) {
      elements.root.innerHTML =
        '<div class="card">잘못된 접근입니다. /@사용자아이디 형태로 접속해 주세요.</div>';
      return;
    }

    state.username = username;

    const pageInfo = await getUserPage(username);

    if (!pageInfo || pageInfo.isActive === false) {
      elements.root.innerHTML =
        '<div class="card">존재하지 않거나 비활성화된 페이지입니다.</div>';
      return;
    }

    const allLinks = await getUserLinks(username);
    const visibleLinks = allLinks.filter(
      (item) => item.isVisible !== false && isOpenDateAvailable(item.openDate),
    );

    state.pageInfo = pageInfo;
    state.links = visibleLinks;
    state.filteredLinks = [...visibleLinks];

    renderPageInfo(pageInfo);
    renderLinks(state.filteredLinks);
    bindSearch();
    bindShare();
  } catch (error) {
    console.error(error);
    showAlert("페이지를 불러오는 중 오류가 발생했습니다.");
  }
}

init();

function renderLinks(list) {
  if (!list.length) {
    elements.linkList.innerHTML = `
      <div class="card border-0 shadow-sm rounded-4">
        <div class="card-body text-center text-secondary">
          표시할 링크가 없습니다.
        </div>
      </div>
    `;
    return;
  }

  elements.linkList.innerHTML = list
    .map((link) => {
      const thumb = link.thumbnailUrl || "/assets/img/default-thumb.png";

      return `
      <a
        href="${escapeHtml(link.url)}"
        target="_blank"
        rel="noopener noreferrer"
        class="card link-card shadow-sm text-decoration-none"
      >
        <div class="card-body d-flex align-items-center gap-3">
          <img
            src="${escapeHtml(thumb)}"
            alt="${escapeHtml(link.title)}"
            class="link-thumb flex-shrink-0"
          />
          <div class="flex-grow-1 min-w-0">
            <div class="fw-semibold text-dark mb-1">${escapeHtml(link.title)}</div>
            <div class="small text-secondary text-truncate">
              ${escapeHtml(link.url)}
            </div>
          </div>
          <i class="bi bi-chevron-right text-secondary"></i>
        </div>
      </a>
    `;
    })
    .join("");
}
