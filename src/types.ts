export interface DayMenu {
  dayName: string; // "월", "화", "수", "목", "금", "토", "일"
  dateNumber: number; // 16, 17, 18, 19, 20, etc.
  fullDateString: string; // "10월 24일 목요일"
  dateKey?: string; // "YYYYMMDD"
  meals: {
    lunch: MealDetails;
    dinner: MealDetails;
  };
  recommended?: {
    title: string;
    imageUrl: string;
    calories: number;
    description?: string;
  };
}

export interface MealDetails {
  id?: string;
  schoolName?: string; // "씨마스고등학교"
  date?: string; // 표시용 대용
  dateKey?: string; // "YYYYMMDD"
  dayOfWeek?: string; // "월"
  mealType?: string; // "중식" | "석식"
  title?: string; // 메뉴 요약 타이틀 예: "치즈돈까스 정식"
  dishes?: string[]; // 식단 배열
  totalCalories?: number; // 칼로리
  nutrition?: {
    protein: number;
    carbs: number;
    fat: number;
    proteinRate: number;
  };
  calories: number; // 850 (이전 field 하위 호환)
  proteinRate: number; // 85 (percent)
  items: string[];
  allergens: string[]; // ["돼지고기", "대두", "난류", "우유", "밀", "쇠고기"]
}

export interface CalculatorFoodItem {
  id: string;
  name: string;
  category: "밥류" | "국/찌개" | "반찬" | "디저트";
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fat: number; // in grams
  allergens?: string[];
}

export interface UserProfile {
  name: string;
  grade: number;
  classNum: number;
  number: number;
  avatarUrl: string;
  allergies: string[]; // list of active allergies
  allergyAlertEnabled: boolean;
  dailyMenuAlertEnabled: boolean;
}
