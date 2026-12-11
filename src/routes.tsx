import type { RouteObject } from "react-router-dom";
import App from "./App";
import Members from "./Members";

// 화면 등록: 새 화면은 여기에 { path, element } 로 더한다
export const routes: RouteObject[] = [
  { path: "/", element: <App /> },
  { path: "/members", element: <Members /> },
];
