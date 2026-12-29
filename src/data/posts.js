import { publicAssetUrl } from "../utils/publicAssets";

export const POST_TOPICS = ["Học tập", "Công nghệ", "Chia sẻ"];

export const initialPosts = [
  {
    id: 1,
    author: "Nguyễn Minh Anh",
    time: "08:30",
    content: "Hôm nay bắt đầu học React!",
    likes: 4,
    topic: "Học tập",
    image: publicAssetUrl("/post-react.svg"),
    imageAlt: "Bàn học lập trình với laptop đang mở mã React",
  },
  {
    id: 2,
    author: "Trần Quốc Bảo",
    time: "09:15",
    content: "Mình vừa tạo Component đầu tiên.",
    likes: 7,
    topic: "Học tập",
    image: publicAssetUrl("/post-components.svg"),
    imageAlt: "Các khối giao diện được kết nối thành một component",
  },
  {
    id: 3,
    author: "Lê Hoài Nam",
    time: "10:00",
    content: "Props giúp tái sử dụng giao diện.",
    likes: 2,
    topic: "Công nghệ",
  },
  {
    id: 4,
    author: "Phạm Thu Hà",
    time: "11:20",
    content: "State thay đổi, giao diện cập nhật.",
    likes: 9,
    topic: "Học tập",
    image: publicAssetUrl("/post-state.svg"),
    imageAlt: "Minh họa giao diện ứng dụng cập nhật theo trạng thái",
  },
  {
    id: 5,
    author: "Võ Gia Huy",
    time: "13:45",
    content: "Cùng xây dựng Letters Social Mini!",
    likes: 3,
    topic: "Chia sẻ",
  },
];
