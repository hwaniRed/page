import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

import { storage } from "./firebase-init.js";

export async function uploadProfileImage(username, file) {
  const fileRef = ref(storage, `profile/${username}/profile-${Date.now()}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

export async function uploadLinkThumbnail(username, linkId, file) {
  const fileRef = ref(
    storage,
    `links/${username}/${linkId}/thumb-${Date.now()}`,
  );
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

export async function deleteFileByPath(path) {
  const fileRef = ref(storage, path);
  await deleteObject(fileRef);
}
