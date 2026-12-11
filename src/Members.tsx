import { useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { ko } from "react-day-picker/locale";
import "react-day-picker/style.css";
import writeExcelFile, { type Row } from "write-excel-file/browser";
import "./Members.css";

type Status = "active" | "dormant";

type Member = {
  id: number;
  name: string;
  email: string;
  joinedAt: string;
  status: Status;
};

const STATUS_LABEL: Record<Status, string> = { active: "활성", dormant: "휴면" };

// 달력 날짜를 가입일과 같은 YYYY-MM-DD 로 바꾼다
const toYmd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const MEMBERS: Member[] = [
  { id: 1, name: "김민준", email: "minjun.kim@example.com", joinedAt: "2026-11-28", status: "active" },
  { id: 2, name: "이서연", email: "seoyeon.lee@example.com", joinedAt: "2026-10-15", status: "active" },
  { id: 3, name: "박지호", email: "jiho.park@example.com", joinedAt: "2026-09-02", status: "dormant" },
  { id: 4, name: "최수아", email: "sua.choi@example.com", joinedAt: "2026-07-21", status: "active" },
  { id: 5, name: "정예준", email: "yejun.jung@example.com", joinedAt: "2026-05-11", status: "dormant" },
  { id: 6, name: "강하은", email: "haeun.kang@example.com", joinedAt: "2026-03-30", status: "active" },
  { id: 7, name: "조도윤", email: "doyun.cho@example.com", joinedAt: "2025-12-19", status: "dormant" },
  { id: 8, name: "윤지우", email: "jiwoo.yoon@example.com", joinedAt: "2025-09-08", status: "active" },
  { id: 9, name: "장시우", email: "siwoo.jang@example.com", joinedAt: "2025-06-14", status: "dormant" },
  { id: 10, name: "임채원", email: "chaewon.lim@example.com", joinedAt: "2025-02-03", status: "active" },
];

// 엑셀 칸 너비(글자 수) — 한글은 영문 두 글자 폭으로 센다
const textWidth = (s: string) => [...s].reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 2 : 1), 0);

// 지금 보이는 회원만 .xlsx 로 내려받는다
function downloadXlsx(rows: Member[]) {
  const headers = ["이름", "이메일", "가입일", "상태"];
  const texts = rows.map((m) => [m.name, m.email, m.joinedAt, STATUS_LABEL[m.status]]);
  const data: Row[] = [
    headers.map((h) => ({ value: h, fontWeight: "bold" as const })),
    ...rows.map((m) => [
      m.name,
      m.email,
      // "YYYY-MM-DD" 는 UTC 자정으로 읽히고, 라이브러리도 UTC 기준이라 날짜가 밀리지 않는다
      { value: new Date(m.joinedAt), format: "yyyy-mm-dd" },
      STATUS_LABEL[m.status],
    ]),
  ];
  const columns = headers.map((h, i) => ({
    width: Math.max(textWidth(h), ...texts.map((t) => textWidth(t[i]))) + 2,
  }));
  return writeExcelFile(data, { columns }).toFile("회원목록.xlsx");
}

function Members() {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [range, setRange] = useState<DateRange | undefined>();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const q = keyword.trim().toLowerCase();
  const from = range?.from && toYmd(range.from);
  const to = range?.to ? toYmd(range.to) : from;
  const rows = MEMBERS.filter(
    (m) =>
      (status === "all" || m.status === status) &&
      (!from || (m.joinedAt >= from && m.joinedAt <= to!)) &&
      (m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)),
  ).sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));

  return (
    <section className="members">
      <h1 className="members__title">
        회원 목록 <span className="members__subtitle">회원 관리</span>
      </h1>

      <div className="members__toolbar">
        <input
          className="members__search"
          type="search"
          placeholder="이름·이메일로 회원 검색"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <select
          className="members__status-filter"
          value={status}
          onChange={(e) => setStatus(e.target.value as "all" | Status)}
        >
          <option value="all">전체</option>
          <option value="active">활성</option>
          <option value="dormant">휴면</option>
        </select>
        <span className="members__count">총 {rows.length}명</span>
        <button type="button" className="members__download" onClick={() => downloadXlsx(rows)}>
          엑셀 내려받기
        </button>
      </div>

      <table className="members__table">
        <thead>
          <tr>
            <th>이름</th>
            <th>이메일</th>
            <th className="members__joined-th">
              가입일
              <button
                type="button"
                className={`members__date-toggle${from ? " members__date-toggle--active" : ""}`}
                onClick={() => setCalendarOpen((o) => !o)}
              >
                📅 {from ? (from === to ? from : `${from} ~ ${to}`) : "기간"}
              </button>
              {calendarOpen && (
                <div className="members__calendar">
                  <DayPicker
                    mode="range"
                    locale={ko}
                    selected={range}
                    onSelect={setRange}
                    defaultMonth={range?.from}
                  />
                  <div className="members__calendar-actions">
                    <button type="button" onClick={() => setRange(undefined)}>
                      초기화
                    </button>
                    <button type="button" onClick={() => setCalendarOpen(false)}>
                      닫기
                    </button>
                  </div>
                </div>
              )}
            </th>
            <th>상태</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="members__empty" colSpan={4}>
                조건에 맞는 회원이 없습니다.
              </td>
            </tr>
          ) : (
            rows.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{m.joinedAt}</td>
                <td>
                  <span className={`members__badge members__badge--${m.status}`}>
                    {STATUS_LABEL[m.status]}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      <p className="members__note">예시 데이터입니다</p>
    </section>
  );
}

export default Members;
