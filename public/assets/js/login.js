import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { auth } from "./firebase-init.js";
import { getAdminProfile } from "./auth.js";
import { showAlert, goTo } from "./utils.js";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    showAlert("이메일과 비밀번호를 입력해 주세요.");
    return;
  }

  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const adminInfo = await getAdminProfile(result.user.uid);

    if (!adminInfo) {
      showAlert("관리자 권한이 없습니다.");
      return;
    }

    goTo("/admin.html");
  } catch (error) {
    console.error(error);
    showAlert("로그인에 실패했습니다.");
  }
});
