export function getTodayKST(): Date {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const kstOffset = 9 * 60 * 60000;
  return new Date(utc + kstOffset);
}

export function formatKoreanDate(date: Date): string {
  const months = date.getMonth() + 1;
  const days = date.getDate();
  const dayNames = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  const dayName = dayNames[date.getDay()];
  return `${months}월 ${days}일 ${dayName}`;
}

export function formatDateKey(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

export function getWeekDates(date: Date): Date[] {
  const currentDay = date.getDay();
  // 월요일(1) 기준 오프셋:
  // 일(0): -6, 월(1): 0, 화(2): -1, 수(3): -2, 목(4): -3, 금(5): -4, 토(6): -5
  const offsetToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  
  const monday = new Date(date);
  monday.setDate(date.getDate() + offsetToMonday);
  
  const dates: Date[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setFullYear(monday.getFullYear());
    d.setMonth(monday.getMonth());
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function getWeekOfMonth(date: Date): string {
  const month = date.getMonth() + 1;
  const currentDate = date.getDate();
  
  const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const firstDayOfWeek = firstDayOfMonth.getDay(); // 0(일) ~ 6(토)
  
  // 월요일을 주의 첫날로 볼 때의 오프셋
  const offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const weekNum = Math.floor((currentDate + offset - 1) / 7) + 1;
  
  return `${month}월 ${weekNum}주차`;
}

export function getDefaultSelectedDate(today: Date): Date {
  const day = today.getDay();
  // 오늘이 토요일(6)이면 다음주 월요일(+2일)
  if (day === 6) {
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + 2);
    return nextMonday;
  }
  // 오늘이 일요일(0)이면 다음주 월요일(+1일)
  if (day === 0) {
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + 1);
    return nextMonday;
  }
  return today;
}

export function getKoreanDayOfWeek(date: Date): string {
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  return dayNames[date.getDay()];
}
