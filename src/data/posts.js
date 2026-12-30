export const TOPICS = [
  "React",
  "JavaScript",
  "UI/UX",
  "Chia sẻ học tập",
  "Học tập",
  "Công nghệ",
  "Chia sẻ",
];

export const REACTIONS = [
  { key: "like", label: "Thích", emoji: "👍" },
  { key: "love", label: "Yêu thích", emoji: "❤️" },
  { key: "haha", label: "Haha", emoji: "😂" },
  { key: "wow", label: "Wow", emoji: "😮" },
  { key: "sad", label: "Buồn", emoji: "😢" },
];

const BASE = import.meta.env.BASE_URL;

export const PRESET_IMAGES = [
  { label: "Không đính kèm ảnh", value: "" },
  { label: "Bàn học React & Cà phê", value: `${BASE}images/post-react.jpg` },
  { label: "Nhóm thảo luận Component", value: `${BASE}images/post-component.jpg` },
  { label: "Code JavaScript tại quán cà phê", value: `${BASE}images/post-props.jpg` },
  { label: "Góc lập trình hai màn hình", value: `${BASE}images/post-state.jpg` },
  { label: "Cả lớp xây dựng dự án", value: `${BASE}images/post-team.jpg` },
];

export const PRESET_LOCATIONS = [
  { key: "vung-tau", name: "Vũng Tàu", lng: 107.0843, lat: 10.346, zoom: 13 },
  { key: "hcm", name: "TP. Hồ Chí Minh", lng: 106.7009, lat: 10.7769, zoom: 13 },
  { key: "da-lat", name: "Đà Lạt", lng: 108.4583, lat: 11.9404, zoom: 13 },
  { key: "ha-noi", name: "Hà Nội", lng: 105.8542, lat: 21.0285, zoom: 13 },
  { key: "da-nang", name: "Đà Nẵng", lng: 108.227, lat: 16.061, zoom: 13 },
  { key: "nha-trang", name: "Nha Trang", lng: 109.1967, lat: 12.2388, zoom: 13 },
  { key: "can-tho", name: "Cần Thơ", lng: 105.7882, lat: 10.0342, zoom: 13 },
];

export const FEATURE_HIGHLIGHTS = [
  {
    id: 1,
    type: "practice",
    title: "Tạo bài viết",
    description: "Ẩn và hiện biểu mẫu bằng state.",
  },
  {
    id: 2,
    type: "practice",
    title: "Bộ lọc kết hợp",
    description: "Lọc theo chủ đề và trạng thái đã thích.",
  },
  {
    id: 3,
    type: "extension",
    title: "Bộ đếm X/Y",
    description: "Cập nhật số bài hiển thị sau khi lọc.",
  },
  {
    id: 4,
    type: "practice",
    title: "Thích và bỏ thích",
    description: "Bấm lần nữa để giảm lượt thích.",
  },
  {
    id: 5,
    type: "extension",
    title: "Đổi cảm xúc",
    description: "Đổi cảm xúc vẫn giữ nguyên tổng lượt.",
  },
  {
    id: 6,
    type: "extension",
    title: "Lưu bài",
    description: "Mở mục Đã lưu để xem lại.",
  },
  {
    id: 7,
    type: "extension",
    title: "Bình luận",
    description: "Thêm và xóa bình luận trên từng bài.",
  },
  {
    id: 8,
    type: "practice",
    title: "Góp ý nhanh",
    description: "Đọc nội dung bằng useRef khi gửi.",
  },
];

export const initialNotifications = [
  {
    id: 101,
    actor: "Nguyễn Minh Anh",
    text: "đã nhắc đến bạn trong bài viết về buổi học React đầu tiên.",
    time: "15 phút trước",
    unread: true,
    postId: 1,
  },
  {
    id: 102,
    actor: "Phạm Thu Hà",
    text: "đã chia sẻ ghi chú thực hành Conditional Rendering mới.",
    time: "1 giờ trước",
    unread: true,
    postId: 4,
  },
  {
    id: 103,
    actor: "Trần Quốc Bảo",
    text: "đã đăng một bài viết mới trong chủ đề Công nghệ.",
    time: "2 giờ trước",
    unread: true,
    postId: 2,
  },
];

export const initialPosts = [
  {
    id: 6,
    author: "Bùi Thanh Khoa",
    avatarTone: "teal",
    topic: "Chia sẻ",
    time: "08:25",
    badge: "Đính kèm bản đồ",
    content:
      "Cuối tuần ghé Vũng Tàu hóng gió biển và tranh thủ thử tính năng tích hợp Mapbox GL JS cho Letters Social Mini 4.1! Mọi người có thể xem trực tiếp vị trí trên bản đồ ngay bên dưới bài viết hoặc tự chọn địa điểm yêu thích khi đăng bài mới.",
    location: {
      name: "Vũng Tàu",
      lng: 107.0843,
      lat: 10.346,
    },
    likes: 8,
    liked: true,
    reaction: "love",
    saved: false,
    comments: [
      {
        id: 1002,
        author: "Nguyễn Minh Anh",
        time: "08:28",
        text: "Bản đồ Vũng Tàu hiển thị ngay trong bài viết nhìn rất trực quan!",
      },
    ],
  },
  {
    id: 1,
    author: "Nguyễn Minh Anh",
    avatarTone: "emerald",
    topic: "Học tập",
    time: "08:30",
    badge: "Bài mẫu",
    content: "Hôm nay bắt đầu học React!",
    image: `${BASE}images/post-react.jpg`,
    imageCaption: "Góc học React buổi sáng cùng Vite & JSX",
    likes: 5,
    liked: true,
    reaction: "like",
    saved: true,
    comments: [
      {
        id: 1001,
        author: "Bùi Thanh Khoa",
        time: "08:42",
        text: "Bạn chia sẻ thêm cách dùng useState nhé!",
      },
    ],
  },
  {
    id: 2,
    author: "Trần Quốc Bảo",
    avatarTone: "terracotta",
    topic: "Công nghệ",
    time: "09:15",
    badge: "Bài mẫu",
    content: "Mình vừa tạo Component đầu tiên.",
    image: `${BASE}images/post-component.jpg`,
    imageCaption: "Cùng nhóm phác thảo cấu trúc Component trên giấy",
    likes: 7,
    liked: false,
    reaction: null,
    saved: false,
    comments: [],
  },
  {
    id: 3,
    author: "Lê Hoài Nam",
    avatarTone: "ochre",
    topic: "React",
    time: "10:00",
    badge: "Bài mẫu",
    content: "Props giúp tái sử dụng giao diện.",
    image: `${BASE}images/post-props.jpg`,
    imageCaption: "Ôn lại truyền Props & tách component nhỏ gọn",
    likes: 2,
    liked: false,
    reaction: null,
    saved: false,
    comments: [],
  },
  {
    id: 4,
    author: "Phạm Thu Hà",
    avatarTone: "plum",
    topic: "Chia sẻ",
    time: "11:20",
    badge: "Bài mẫu",
    content:
      "State thay đổi, giao diện cập nhật. Hôm nay thực hành Conditional Rendering trong React với if, toán tử ba ngôi (? :) và toán tử &&. Nhờ kết hợp State và lọc dữ liệu, bảng tin có thể ẩn hiện biểu mẫu, thu gọn bài dài và lọc theo chủ đề rất gọn gàng.",
    image: `${BASE}images/post-state.jpg`,
    imageCaption: "Không gian thực hành State & Conditional Rendering",
    likes: 9,
    liked: false,
    reaction: null,
    saved: false,
    comments: [],
  },
  {
    id: 5,
    author: "Võ Gia Huy",
    avatarTone: "teal",
    topic: "Chia sẻ học tập",
    time: "13:45",
    badge: "Bài mẫu",
    content:
      "Cùng xây dựng Letters Social Mini! Khi quản lý trạng thái liked ngay tại App.jsx, mình có thể bấm Thích hoặc bỏ thích từng bài viết, đổi cảm xúc mà vẫn giữ nguyên tổng lượt và lọc riêng các bài đã thích trên toàn bảng tin.",
    image: `${BASE}images/post-team.jpg`,
    imageCaption: "Nhóm lớp Ứng dụng Web hoàn thiện bảng tin Letters",
    likes: 3,
    liked: false,
    reaction: null,
    saved: false,
    comments: [],
  },
];
