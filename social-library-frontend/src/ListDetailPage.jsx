import { useEffect, useState } from "react";
import { Box, Typography, Grid, Paper, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import client from "./api/client";
import { useParams } from "react-router-dom";

function ListDetailPage() {
  const { id } = useParams();
  const [items, setItems] = useState([]);

  const loadItems = async () => {
    const res = await client.get(`/lists/items/${id}`);
    setItems(res.data || []);
  };

  const removeItem = async (itemId) => {
    await client.delete(`/lists/items/${itemId}`);
    loadItems();
  };

  useEffect(() => {
    loadItems();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        Liste İçeriği
      </Typography>

      <Grid container spacing={2}>
        {items.map((item) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={item.id}>
            <Paper
              elevation={2}
              sx={{
                p: 1,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <img
                src={item.poster}
                alt=""
                style={{ width: "100%", borderRadius: 6 }}
              />

              <Typography variant="body2" mt={1}>
                {item.title}
              </Typography>

              <IconButton
                size="small"
                sx={{ position: "absolute", top: 5, right: 5, background: "#fff" }}
                onClick={() => removeItem(item.id)}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default ListDetailPage;
