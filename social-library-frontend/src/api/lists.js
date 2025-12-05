import client from "./client";

export const createList = (userId, name) =>
  client.post("/lists/create", { user_id: userId, name });

export const getUserLists = (userId) =>
  client.get(`/lists/user/${userId}`);

export const addToList = (listId, content) =>
  client.post("/lists/add", {
    list_id: listId,
    movie_id: content.id,
    title: content.title,
    poster: content.poster,
  });

export const getListItems = (listId) =>
  client.get(`/lists/items/${listId}`);

export const deleteList = (listId) =>
  client.delete(`/lists/${listId}`);

export const removeFromList = (itemId) =>
  client.delete(`/lists/items/${itemId}`);
