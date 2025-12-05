import {
  Box,
  Typography,
  Stack,
  Chip,
  Button,
  Avatar,
} from "@mui/material";

import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";

import { useNavigate } from "react-router-dom";
import client from "../api/client.js";
import { getUserId, getUsername } from "../utils/users.js";
import { useState } from "react";

function timeAgo(dateString) {
  const now = new Date();
  const past = new Date(dateString);
  const diff = Math.floor((now - past) / 1000);

  if (diff < 60) return "az önce";
  if (diff < 3600) return `${Math.floor(diff / 60)} dakika önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} saat önce`;
  return `${Math.floor(diff / 86400)} gün önce`;
}

export default function FeedCard({ activity, onRefresh }) {
  const navigate = useNavigate();
  const userId = getUserId();

  const actions = {
    library_add: "kütüphanesine ekledi",
    library_remove: "kütüphanesinden kaldırdı",
    library_update: "kütüphane durumunu güncelledi",
    like_add: "beğendi",
    like_remove: "beğeniyi geri aldı",
    review_add: "yorum yaptı",
    follow: "takip etti",
  };

  // Likes
  const [liked, setLiked] = useState(!!activity.user_liked);
  const [likeCount, setLikeCount] = useState(activity.like_count ?? 0);

  // Comments
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState(""); // cevap yazma inputu
  const [replyTo, setReplyTo] = useState(null); // hangi yoruma cevap yazıldığı

  const [comments, setComments] = useState([]);

  const goToContent = () => {
    if (activity.content_id) navigate(`/content/${activity.content_id}`);
  };

  // 🔥 Aktivite beğen
  const handleActivityLike = async (e) => {
    e.stopPropagation();

    try {
      const res = await client.post("/activity-likes/toggle", null, {
        params: {
          user_id: userId,
          activity_id: activity.activity_id,
        },
      });

      if (res.data.liked) {
        setLiked(true);
        setLikeCount((x) => x + 1);
      } else {
        setLiked(false);
        setLikeCount((x) => Math.max(0, x - 1));
      }
    } catch (err) {
      console.error("Aktivite beğeni hatası:", err);
    }
  };

  // 🔥 Takip et
  const handleFollow = async (e) => {
    e.stopPropagation();
    try {
      await client.post("/follows/toggle", {
        follower_id: userId,
        following_id: activity.user_id,
      });

      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Takip hatası:", err);
    }
  };

  // 🔥 Ana yorum ekle
  const handleAddComment = async () => {
    if (!commentText.trim()) return;

    try {
      await client.post("/activity-comments/add", {
        activity_id: activity.activity_id,
        user_id: userId,
        comment: commentText,
        reply_to: null,
      });

      setCommentText("");
      loadComments();
    } catch (err) {
      console.error("Yorum ekleme hatası:", err);
    }
  };

  // 🔥 Cevap gönder
  const sendReply = async (parentId) => {
    if (!replyText.trim()) return;

    try {
      await client.post("/activity-comments/add", {
        activity_id: activity.activity_id,
        user_id: userId,
        comment: replyText,
        reply_to: parentId,
      });

      setReplyText("");
      setReplyTo(null);
      loadComments();
    } catch (err) {
      console.error("Cevap ekleme hatası:", err);
    }
  };

  // 🔥 Yorumları al
  const loadComments = async () => {
    try {
      const res = await client.get(`/activity-comments/${activity.activity_id}`, {
        params: { user_id: userId }
      });
      setComments(res.data);
    } catch (err) {
      console.error("Yorumlar alınamadı:", err);
    }
  };

  // 🔥 Yorum beğen
  const toggleCommentLike = async (commentId) => {
    try {
      await client.post("/activity-comment-likes/toggle", null, {
        params: {
          user_id: userId,
          comment_id: commentId,
        },
      });

      loadComments();
    } catch (err) {
      console.error("Yorum beğeni hatası:", err);
    }
  };

  // 🔥 Yorum sil
  const deleteComment = async (commentId) => {
    try {
      await client.delete(`/activity-comments/delete/${commentId}`, {
        params: { user_id: userId },
      });

      loadComments();
    } catch (err) {
      console.error("Yorum silme hatası:", err);
    }
  };

  const actionText = actions[activity.action] || activity.action;

  return (
    <Box
      sx={{
        bgcolor: "rgba(30,41,59,0.5)",
        borderRadius: 3,
        p: 2,
        mb: 3,
        border: "1px solid rgba(148,163,184,0.1)",
      }}
    >
      {/* USER + TIME */}
      <Stack direction="row" alignItems="center" spacing={2}>
        <Avatar>{activity.username?.[0]?.toUpperCase()}</Avatar>

        <Box sx={{ flexGrow: 1 }}>
          <Typography sx={{ color: "white", fontWeight: 600 }}>
            {activity.username}
          </Typography>
          <Typography sx={{ fontSize: 12, color: "gray" }}>
            {timeAgo(activity.created_at)}
          </Typography>
        </Box>
      </Stack>

      {/* ACTIVITY TEXT */}
      <Typography sx={{ mt: 2, color: "white" }}>
        <Chip
          label={activity.action}
          sx={{
            mr: 1,
            bgcolor: "rgba(255,255,255,0.1)",
            color: "white",
            borderRadius: 1,
          }}
        />
        "{activity.title}" içeriğini {actionText}
      </Typography>

      {/* CONTENT PREVIEW */}
      <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
        <Box
          component="img"
          src={activity.cover_url}
          onClick={goToContent}
          sx={{
            width: 80,
            height: 120,
            borderRadius: 2,
            objectFit: "cover",
            cursor: "pointer",
          }}
        />

        <Box onClick={goToContent} sx={{ cursor: "pointer" }}>
          <Typography sx={{ fontWeight: 600, color: "white" }}>
            {activity.title}
          </Typography>
          <Typography sx={{ fontSize: 14, color: "gray" }}>
            {activity.type === "movie" ? "Film" : "Kitap"} • {activity.year}
          </Typography>
        </Box>
      </Stack>

      {/* ACTION BUTTONS */}
      <Stack direction="row" spacing={3} sx={{ mt: 2 }}>
        <Button
          startIcon={liked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          sx={{ color: "white" }}
          onClick={handleActivityLike}
        >
          {likeCount} Beğeni
        </Button>

        <Button
          startIcon={<ChatBubbleOutlineIcon />}
          sx={{ color: "white" }}
          onClick={() => {
            setShowComments(!showComments);
            loadComments();
          }}
        >
          💬 {comments.length} Yorum
        </Button>

        <Button
          startIcon={<PersonAddAltIcon />}
          sx={{ color: "white" }}
          onClick={handleFollow}
        >
          Takip Et
        </Button>
      </Stack>

      {/* COMMENTS SECTION */}
      {showComments && (
        <Box
          sx={{
            mt: 2,
            p: 2,
            bgcolor: "rgba(255,255,255,0.05)",
            borderRadius: 2,
          }}
        >
          <Typography sx={{ color: "white", fontWeight: 600, mb: 1 }}>
            💬 Yorumlar
          </Typography>

          {/* ANA YORUMLAR */}
          {comments
            .filter((c) => c.reply_to === null)
            .map((c) => (
              <Box
                key={c.id}
                sx={{ mb: 2, p: 1, borderBottom: "1px solid #333" }}
              >
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ color: "white", fontWeight: 600 }}>
                    {c.username}
                  </Typography>

                  {c.user_id === userId && (
                    <Button
                      sx={{ color: "red", fontSize: "10px" }}
                      onClick={() => deleteComment(c.id)}
                    >
                      Sil
                    </Button>
                  )}
                </Stack>

                <Typography sx={{ color: "gray", fontSize: 14 }}>
                  {c.comment}
                </Typography>

                {/* YORUM BEĞEN */}
                <Button
                  sx={{ color: "white", fontSize: "12px", mt: 1 }}
                  onClick={() => toggleCommentLike(c.id)}
                >
                  {c.user_liked ? "❤️" : "🤍"} {c.like_count}
                </Button>

                {/* CEVAPLA */}
                <Button
                  sx={{ color: "#94a3b8", fontSize: "12px", ml: 1 }}
                  onClick={() => setReplyTo(c.id)}
                >
                  ➤ Cevapla
                </Button>

                {/* ALT YORUMLAR */}
                {comments
                  .filter((r) => r.reply_to === c.id)
                  .map((r) => (
                    <Box
                      key={r.id}
                      sx={{
                        ml: 4,
                        mt: 1,
                        p: 1,
                        borderLeft: "2px solid #555",
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between">
                        <Typography sx={{ color: "white", fontWeight: 600 }}>
                          {r.username}
                        </Typography>

                        {r.user_id === userId && (
                          <Button
                            sx={{ color: "red", fontSize: "10px" }}
                            onClick={() => deleteComment(r.id)}
                          >
                            Sil
                          </Button>
                        )}
                      </Stack>

                      <Typography sx={{ color: "gray", fontSize: 14 }}>
                        {r.comment}
                      </Typography>

                      {/* ALT YORUM BEĞENME */}
                      <Button
                        sx={{
                          color: "white",
                          fontSize: "12px",
                          mt: 1,
                        }}
                        onClick={() => toggleCommentLike(r.id)}
                      >
                        {r.user_liked ? "❤️" : "🤍"} {r.like_count}
                      </Button>
                    </Box>
                  ))}

                {/* CEVAP YAZMA ALANI */}
                {replyTo === c.id && (
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Yanıt yaz..."
                      style={{
                        flex: 1,
                        padding: "6px",
                        borderRadius: "6px",
                        background: "#111",
                        border: "1px solid #555",
                        color: "white",
                      }}
                    />
                    <Button
                      sx={{ color: "white" }}
                      onClick={() => sendReply(c.id)}
                    >
                      Gönder
                    </Button>
                  </Stack>
                )}
              </Box>
            ))}

          {/* ANA YORUM YAZMA */}
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "6px",
                background: "#111",
                border: "1px solid #555",
                color: "white",
              }}
              placeholder="Yorum yaz..."
            />
            <Button sx={{ color: "white" }} onClick={handleAddComment}>
              Gönder
            </Button>
          </Stack>
        </Box>
      )}
    </Box>
  );
}
