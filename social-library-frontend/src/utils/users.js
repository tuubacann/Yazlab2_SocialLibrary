// src/utils/users.js

export function getUserId() {
  return localStorage.getItem("user_id") || "";
}

export function setUserId(id) {
  localStorage.setItem("user_id", id);
}
