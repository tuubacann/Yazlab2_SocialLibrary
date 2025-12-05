import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Button,
  Paper,
  Dialog,
  TextField,
} from "@mui/material";

import client from "./api/client";
import { getUserId } from "./utils/users";

function ListsPage() {
  const [lists, setLists] = useState([]);
  const [open, setOpen] = useState(false);
  const [newListName, setNewListName] = useState("");

  const loadLists = async () => {
    const id = getUserId();
    const res = await client.get(`/lists/user/${id}`);
    setLists(res.data || []);
  };

  const createList = async () => {
    const id = getUserId();
    await client.post("/lists/create", {
      user_id: id,
      name: newListName,
    });
    setOpen(false);
    setNewListName("");
    loadLists();
  };

  useEffect(() => {
    loadLists();
  }, []);

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          Listelerim
        </Typography>

        <Button variant="contained" onClick={() => setOpen(true)}>
          Yeni Liste Oluştur
        </Button>
      </Box>

      <Grid container spacing={2}>
        {lists.map((list) => (
          <Grid item xs={12} md={4} lg={3} key={list.id}>
            <Paper
              elevation={2}
              sx={{
                p: 2,
                cursor: "pointer",
                "&:hover": { backgroundColor: "#f5f5f5" },
              }}
              onClick={() => (window.location.href = `/lists/${list.id}`)}
            >
              <Typography fontWeight="bold">{list.name}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Modal */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <Box p={3}>
          <Typography mb={2}>Yeni Liste Adı</Typography>
          <TextField
            fullWidth
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
          />

          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 2 }}
            onClick={createList}
          >
            Oluştur
          </Button>
        </Box>
      </Dialog>
    </Box>
  );
}

export default ListsPage;
