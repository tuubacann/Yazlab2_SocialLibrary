// src/components/FeedCard.jsx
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
import { getUserId } from "../utils/users.js";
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

export default function FeedCard({ activity }) {
  const navigate = useNavigate();
  const userId = Number(getUserId());

  const isFollowAction =
    activity.action === "follow" || activity.action === "unfollow";

  // Local follow state (tıklayınca değişir)
  const [isFollowing, setIsFollowing] = useState(activity.is_following);

  // FOLLOW DURUMUNUN GERÇEK VE DOĞRU HALİ
  const followStatus =
    isFollowing !== undefined ? isFollowing : activity.is_following;

  // --- Beğeni state ---
  const [liked, setLiked] = useState(!!activity.user_liked);
  const [likeCount, setLikeCount] = useState(activity.like_count ?? 0);

  // --- Yorum state ---
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [comments, setComments] = useState([]);

  const goToContent = () => {
    if (activity.content_id) navigate(`/content/${activity.content_id}`);
  };

  const goToProfile = () => {
    if (activity.actor_id) navigate(`/profile/${activity.actor_id}`);
  };

  // 🔥 Aktivite beğeni toggle
  const handleActivityLike = async (e) => {
    e.stopPropagation();
    try {
      const res = await client.post("/activity-likes/toggle", null, {
        params: { user_id: userId, activity_id: activity.activity_id },
      });

      if (res.data.liked) {
        setLiked(true);
        setLikeCount((x) => x + 1);
      } else {
        setLiked(false);
        setLikeCount((x) => Math.max(0, x - 1));
      }
    } catch (err) {
      console.error("Beğeni hatası:", err);
    }
  };

  // 🔥 Takip toggle
  const handleFollow = async (e) => {
    e.stopPropagation();

    if (!activity.actor_id || userId === Number(activity.actor_id)) return;

    try {
      await client.post("/follows/toggle", {
        follower_id: userId,
        following_id: Number(activity.actor_id),
      });

      // LOCAL STATE güncelle → UI ANINDA değişsin
      setIsFollowing((prev) => !prev);
    } catch (err) {
      console.error("Takip hatası:", err);
    }
  };

  // 🔥 Yorumları yükle
  const loadComments = async () => {
    try {
      const res = await client.get(`/activity-comments/${activity.activity_id}`, {
        params: { user_id: userId },
      });
      setComments(res.data);
    } catch (err) {
      console.error("Yorum hatası:", err);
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
      console.error("Cevap hatası:", err);
    }
  };

  // 🔥 Yorum beğeni
  const toggleCommentLike = async (id) => {
    try {
      await client.post("/activity-comment-likes/toggle", null, {
        params: { user_id: userId, comment_id: id },
      });
      loadComments();
    } catch (err) {
      console.error("Yorum beğeni hata:", err);
    }
  };

  // 🔥 Yorum sil
  const deleteComment = async (id) => {
    try {
      await client.delete(`/activity-comments/delete/${id}`, {
        params: { user_id: userId },
      });
      loadComments();
    } catch (err) {
      console.error("Silme hata:", err);
    }
  };

  const firstLetter = activity.username?.charAt(0)?.toUpperCase();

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
      {/* USER BAR */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        onClick={goToProfile}
        sx={{ cursor: "pointer" }}
      >
        <Avatar
  src={
    activity.profile_image
      ? `http://localhost:8000/${activity.profile_image}`
      : undefined
  }
>
  {!activity.profile_image && (activity.username?.[0]?.toUpperCase() || "?" )}
</Avatar>



        <Box sx={{ flexGrow: 1 }}>
          <Typography sx={{ color: "white", fontWeight: 600 }}>
            {activity.username}
          </Typography>
          <Typography sx={{ fontSize: 12, color: "gray" }}>
            {timeAgo(activity.created_at)}
          </Typography>
        </Box>
      </Stack>

      {/* TEXT */}
      <Typography sx={{ mt: 2, color: "white" }}>
        <Chip
          label={activity.action}
          sx={{
            mr: 1,
            bgcolor: "rgba(255,255,255,0.1)",
            color: "white",
          }}
        />

        {isFollowAction ? (
          followStatus ? (
            <>kullanıcıyı takip ediyor</>
          ) : (
            <>kullanıcıyı takip etti</>
          )
        ) : (
          <>“{activity.title}” içeriğini {activity.action}</>
        )}
      </Typography>

      {/* CONTENT (Takip aktivitelerinde gizli) */}
      {!isFollowAction && (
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
      )}

      {/* BUTTONS */}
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
            if (!showComments) loadComments();
          }}
        >
          💬 {comments.length} Yorum
        </Button>

        {/* TAKİP BUTONU → HER ŞEYİ ÇÖZEN BLOK */}
        {activity.actor_id && userId !== Number(activity.actor_id) && (
          <Button
            startIcon={<PersonAddAltIcon />}
            sx={{ color: "white" }}
            onClick={handleFollow}
          >
            {followStatus ? "Takipten Çık" : "Takip Et"}
          </Button>
        )}
      </Stack>

      {/* COMMENTS */}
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

                  {Number(c.user_id) === userId && (
                    <Button
                      sx={{ color: "red", fontSize: "11px" }}
                      onClick={() => deleteComment(c.id)}
                    >
                      Sil
                    </Button>
                  )}
                </Stack>

                <Typography sx={{ color: "gray", fontSize: 14 }}>
                  {c.comment}
                </Typography>

                <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                  <Button
                    sx={{ color: "white", fontSize: "12px" }}
                    onClick={() => toggleCommentLike(c.id)}
                  >
                    {c.user_liked ? "❤️" : "🤍"} {c.like_count}
                  </Button>

                  <Button
                    sx={{ color: "gray", fontSize: "12px" }}
                    onClick={() => setReplyTo(c.id)}
                  >
                    ➤ Cevapla
                  </Button>
                </Stack>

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

                        {Number(r.user_id) === userId && (
                          <Button
                            sx={{ color: "red", fontSize: "11px" }}
                            onClick={() => deleteComment(r.id)}
                          >
                            Sil
                          </Button>
                        )}
                      </Stack>

                      <Typography sx={{ color: "gray", fontSize: 14 }}>
                        {r.comment}
                      </Typography>

                      <Button
                        sx={{ color: "white", fontSize: "12px", mt: 1 }}
                        onClick={() => toggleCommentLike(r.id)}
                      >
                        {r.user_liked ? "❤️" : "🤍"} {r.like_count}
                      </Button>
                    </Box>
                  ))}

                {/* CEVAP INPUTU */}
                {replyTo === c.id && (
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Yanıt yaz..."
                      style={{
                        flex: 1,
                        padding: "8px",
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

          {/* Yorum ekleme */}
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Yorum yaz..."
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "6px",
                background: "#111",
                border: "1px solid #555",
                color: "white",
              }}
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
