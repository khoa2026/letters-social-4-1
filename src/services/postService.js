const API_URL = "https://jsonplaceholder.typicode.com/posts";

const API_AVATAR_TONES = ["teal", "emerald", "terracotta", "ochre", "plum"];

// Ánh xạ nội dung mẫu tiếng Việt thay cho văn bản tiếng Latin từ JSONPlaceholder
const VIETNAMESE_API_CONTENTS = {
  1: "Hôm nay mình thực hành kết nối React với REST API bằng hàm fetch và useEffect.\nNhờ sử dụng AbortController trong hàm dọn dẹp (cleanup), ứng dụng tránh được lỗi cập nhật state khi component đã bị hủy, đồng thời hiển thị rõ ràng trạng thái đang tải và thông báo lỗi.",
  2: "Khi nhận dữ liệu JSON từ máy chủ bên ngoài, việc ánh xạ (map) các trường như id, userId và body sang đúng cấu trúc bài viết của ứng dụng giúp component PostCard tái sử dụng được ngay mà không cần chỉnh sửa lại giao diện cũ.",
  3: "Mình vừa thử kiểm tra thuộc tính response.ok sau mỗi lệnh fetch.\nVì fetch không tự ném lỗi với các mã trạng thái HTTP như 404 hay 500, kiểm tra response.ok là bước rất quan trọng để bắt lỗi chính xác và vẫn giữ lại dữ liệu mẫu cho người dùng.",
  4: "Gửi bài viết mới lên REST API bằng phương thức POST kèm header Content-Type là application/json giúp mô phỏng luồng đăng bài thực tế.\nNếu kết nối mạng bị lỗi, biểu mẫu vẫn giữ nguyên nội dung để người dùng thử gửi lại dễ dàng.",
  5: "Kết hợp Conditional Rendering với REST API giúp bảng tin hiển thị linh hoạt trạng thái đang tải, lỗi kết nối, số lượng bài cục bộ và số lượng bài tải từ API mà vẫn giữ đầy đủ chức năng lọc chủ đề, thích và bình luận bài viết.",
};

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=5`, { signal });
  if (!response.ok) throw new Error("Không tải được bài viết");
  const data = await response.json();

  // Ánh xạ dữ liệu API về đúng cấu trúc PostCard cũ (kèm nội dung tiếng Việt).
  return data.map((item, index) => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    avatarTone: API_AVATAR_TONES[index % API_AVATAR_TONES.length],
    topic: "Công nghệ",
    time: "REST API",
    badge: "Từ JSONPlaceholder",
    content:
      VIETNAMESE_API_CONTENTS[item.id] ||
      `Bài viết công nghệ #${item.id} được tải thành công từ REST API.`,
    likes: 0,
    liked: false,
    reaction: null,
    saved: false,
    comments: [],
  }));
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });
  if (!response.ok) throw new Error("Gửi bài viết thất bại");
  return response.json();
}
