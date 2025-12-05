import { useEffect, useState } from "react";
import {
  Dialog,
  Box,
  Typography,
  List,
  ListItemButton,
  Button,
} from "@mui/material";
import client from "../api/client";
import { getUserId } from "../utils/users";

function AddToListModal({ open, onClose, content }) {
  const [lists, setLists] = useState([]);

  const loadLists = async () => {
    const id = getUserId();
    const res = await client.get(`/lists/user/${id}`);
    setLists(res.data || []);
  };

  const addToList = async (listId) => {
  await client.post("/lists/add", {
    list_id: Number(listId),
    movie_id: Number(content.id),
    title: content.title ?? "",
    poster: content.poster ?? content.cover_url ?? "",  // zorunlu string
  });

  onClose();
};


  useEffect(() => {
    if (open) loadLists();
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose}>
      <Box p={3} minWidth={300}>
        <Typography fontWeight="bold" mb={2}>
          Listeye Ekle
        </Typography>

        <List>
          {lists.map((l) => (
            <ListItemButton key={l.id} onClick={() => addToList(l.id)}>
              {l.name}
            </ListItemButton>
          ))}
        </List>

        <Button fullWidth sx={{ mt: 2 }} onClick={onClose}>
          Kapat
        </Button>
      </Box>
    </Dialog>
  );
}

export default AddToListModal;
