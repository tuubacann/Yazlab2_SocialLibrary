export function getUserId() {
  return localStorage.getItem("user_id") || "";
}

export function setUserId(id) {
  if (id && id.trim() !== "") {
    localStorage.setItem("user_id", id);
  }
}