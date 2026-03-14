import { requireAdminAuth, logout } from "./auth.js";
import {
  getUserPage,
  saveUserPage,
  getUserLinks,
  createLink,
  updateLink,
  removeLink,
} from "./api.js";
import { uploadProfileImage, uploadLinkThumbnail } from "./storage.js";
import { formatDateInputValue, showAlert, goTo } from "./utils.js";

let adminState = {
  uid: "",
  username: "",
  pageInfo: null,
  links: [],
};

const el = {
  adminUsername: document.getElementById("adminUsername"),
  logoutButton: document.getElementById("logoutButton"),

  pageForm: document.getElementById("pageForm"),
  pageTitle: document.getElementById("pageTitleInput"),
  pageTheme: document.getElementById("pageThemeInput"),
  businessTitle: document.getElementById("businessTitleInput"),
  businessDescription: document.getElementById("businessDescriptionInput"),
  businessEmail: document.getElementById("businessEmailInput"),
  joinButtonText: document.getElementById("joinButtonTextInput"),
  joinButtonUrl: document.getElementById("joinButtonUrlInput"),
  profileImageFile: document.getElementById("profileImageFile"),

  linkForm: document.getElementById("linkForm"),
  editingLinkId: document.getElementById("editingLinkId"),
  linkTitle: document.getElementById("linkTitleInput"),
  linkUrl: document.getElementById("linkUrlInput"),
  linkSortOrder: document.getElementById("linkSortOrderInput"),
  linkOpenDate: document.getElementById("linkOpenDateInput"),
  linkVisible: document.getElementById("linkVisibleInput"),
  linkThumbFile: document.getElementById("linkThumbFile"),

  linkList: document.getElementById("linkAdminList"),
};

function fillPageForm(pageInfo) {
  el.pageTitle.value = pageInfo.pageTitle || "";
  el.pageTheme.value = pageInfo.theme || "light";
  el.businessTitle.value = pageInfo.businessTitle || "";
  el.businessDescription.value = pageInfo.businessDescription || "";
  el.businessEmail.value = pageInfo.businessEmail || "";
  el.joinButtonText.value = pageInfo.joinButtonText || "";
  el.joinButtonUrl.value = pageInfo.joinButtonUrl || "";
}

function resetLinkForm() {
  el.editingLinkId.value = "";
  el.linkTitle.value = "";
  el.linkUrl.value = "";
  el.linkSortOrder.value = "1";
  el.linkOpenDate.value = "";
  el.linkVisible.checked = true;
  el.linkThumbFile.value = "";
}

function renderAdminLinks() {
  if (!adminState.links.length) {
    el.linkList.innerHTML = '<div class="card">등록된 링크가 없습니다.</div>';
    return;
  }

  el.linkList.innerHTML = adminState.links
    .map(
      (link) => `
    <div class="link-admin-item">
      <div class="row">
        <img class="preview-thumb" src="${link.thumbnailUrl || "/assets/img/default-thumb.png"}" alt="">
        <div>
          <div><strong>${link.title}</strong></div>
          <div>${link.url}</div>
          <div>순서: ${link.sortOrder}</div>
          <div>공개: ${link.isVisible ? "Y" : "N"}</div>
          <div>개시일: ${link.openDate || "-"}</div>
        </div>
      </div>

      <div class="row space-top">
        <button type="button" class="btn secondary" data-action="edit" data-id="${link.id}">수정</button>
        <button type="button" class="btn" data-action="delete" data-id="${link.id}">삭제</button>
      </div>
    </div>
  `,
    )
    .join("");
}

function bindLinkListActions() {
  el.linkList.addEventListener("click", async (event) => {
    const target = event.target.closest("button");
    if (!target) return;

    const action = target.dataset.action;
    const linkId = target.dataset.id;
    const link = adminState.links.find((item) => item.id === linkId);

    if (!link) return;

    if (action === "edit") {
      el.editingLinkId.value = link.id;
      el.linkTitle.value = link.title || "";
      el.linkUrl.value = link.url || "";
      el.linkSortOrder.value = link.sortOrder || 1;
      el.linkOpenDate.value = formatDateInputValue(link.openDate);
      el.linkVisible.checked = !!link.isVisible;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (action === "delete") {
      const confirmed = window.confirm("정말 삭제하시겠습니까?");
      if (!confirmed) return;

      try {
        await removeLink(linkId);
        await loadLinks();
        showAlert("삭제되었습니다.");
      } catch (error) {
        console.error(error);
        showAlert("삭제 중 오류가 발생했습니다.");
      }
    }
  });
}

async function loadLinks() {
  const links = await getUserLinks(adminState.username);
  adminState.links = links;
  renderAdminLinks();
}

async function initPageInfo() {
  const pageInfo = await getUserPage(adminState.username);

  adminState.pageInfo = pageInfo;
  fillPageForm(pageInfo);
}

function bindLogout() {
  el.logoutButton.addEventListener("click", async () => {
    await logout();
    goTo("/login.html");
  });
}

function bindPageForm() {
  el.pageForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      let profileImageUrl = adminState.pageInfo?.profileImageUrl || "";

      const file = el.profileImageFile.files[0];
      if (file) {
        profileImageUrl = await uploadProfileImage(adminState.username, file);
      }

      await saveUserPage(adminState.username, {
        pageTitle: el.pageTitle.value.trim(),
        theme: el.pageTheme.value,
        businessTitle: el.businessTitle.value.trim(),
        businessDescription: el.businessDescription.value.trim(),
        businessEmail: el.businessEmail.value.trim(),
        joinButtonText: el.joinButtonText.value.trim(),
        joinButtonUrl: el.joinButtonUrl.value.trim(),
        profileImageUrl,
      });

      await initPageInfo();
      showAlert("페이지 정보가 저장되었습니다.");
    } catch (error) {
      console.error(error);
      showAlert("페이지 정보 저장에 실패했습니다.");
    }
  });
}

function bindLinkForm() {
  el.linkForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const editingId = el.editingLinkId.value.trim();
    const title = el.linkTitle.value.trim();
    const url = el.linkUrl.value.trim();
    const sortOrder = Number(el.linkSortOrder.value || 1);
    const openDate = el.linkOpenDate.value
      ? new Date(el.linkOpenDate.value).toISOString()
      : null;
    const isVisible = el.linkVisible.checked;
    const thumbFile = el.linkThumbFile.files[0];

    if (!title || !url) {
      showAlert("링크 제목과 URL을 입력해 주세요.");
      return;
    }

    try {
      if (!editingId) {
        const newLinkId = await createLink({
          username: adminState.username,
          title,
          url,
          thumbnailUrl: "",
          sortOrder,
          openDate,
          isVisible,
        });

        if (thumbFile) {
          const thumbnailUrl = await uploadLinkThumbnail(
            adminState.username,
            newLinkId,
            thumbFile,
          );
          await updateLink(newLinkId, { thumbnailUrl });
        }

        showAlert("링크가 등록되었습니다.");
      } else {
        const updatePayload = {
          title,
          url,
          sortOrder,
          openDate,
          isVisible,
        };

        if (thumbFile) {
          const thumbnailUrl = await uploadLinkThumbnail(
            adminState.username,
            editingId,
            thumbFile,
          );
          updatePayload.thumbnailUrl = thumbnailUrl;
        }

        await updateLink(editingId, updatePayload);
        showAlert("링크가 수정되었습니다.");
      }

      resetLinkForm();
      await loadLinks();
    } catch (error) {
      console.error(error);
      showAlert("링크 저장에 실패했습니다.");
    }
  });
}

async function init() {
  try {
    const { user, adminInfo } = await requireAdminAuth();

    adminState.uid = user.uid;
    adminState.username = adminInfo.username;
    el.adminUsername.textContent = adminInfo.username;

    await initPageInfo();
    await loadLinks();

    bindLogout();
    bindPageForm();
    bindLinkForm();
    bindLinkListActions();
  } catch (error) {
    console.error(error);
    showAlert(error.message || "접근 권한이 없습니다.");
    goTo("/login.html");
  }
}

init();
