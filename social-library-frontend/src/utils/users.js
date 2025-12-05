// src/utils/users.js

// ----------------------------
// 👤 USER ID İşlemleri
// ----------------------------
export function getUserId() {
  return parseInt(localStorage.getItem("user_id")) || null;
}

export function setUserId(id) {
  localStorage.setItem("user_id", id);
}


// ----------------------------
// 👤 USERNAME İşlemleri
// ----------------------------
export function getUsername() {
  return localStorage.getItem("username") || "";
}

export function setUsername(username) {
  localStorage.setItem("username", username);
}


// ----------------------------
// 🔥 Tüm kullanıcı verilerini sil
// ----------------------------
export function clearUser() {
  localStorage.removeItem("user_id");
  localStorage.removeItem("username");
}
