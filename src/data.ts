import { DayMenu, CalculatorFoodItem, UserProfile } from "./types";
import { getTodayKST, getWeekDates, formatKoreanDate, formatDateKey, getKoreanDayOfWeek } from "./utils";

// User Default Profile based on the third screenshot
export const defaultUserProfile: UserProfile = {
  name: "김학생",
  grade: 2,
  classNum: 3,
  number: 15,
  avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuC7_IIdg0mwy_Bxbw2-jEMwo5xpeBKzE-6hNuKAPNER-8zjHO6dzjK0zGspo_qZiu1KgFUOXdQNLNTQ4t8OqVe4ZuYHu9nNt6_GYsrJRJ3o2n0xl5XF848lncEFmaxx9LwtIZsTqZI-6F_mj7Eg6ncmQgmCou2rVZr2gvHeaTbrOtM4wfhRj-5z6YEmYd5wwY4dWON69PyUVgDmlOyNICCuoyQ4A_J4Bn80nqKcVIHZNqca_r0PrDTPVDOVOMWn-HiPaHzBGDRjoU-z",
  allergies: ["우유", "땅콩"],
  allergyAlertEnabled: true,
  dailyMenuAlertEnabled: true,
};

// Available Allergies in Korea School Food System
export const ALL_ALLERGENS = [
  "난류", "우유", "메밀", "땅콩", "대두", "밀",
  "고등어", "게", "새우", "돼지고기", "토마토",
  "아황산류", "호두", "닭고기", "쇠고기", "오징어", "조개류"
];

// Meal templates for weekday rotation (Monday through Friday)
const templateMeals = [
  // Day 0: 월요일
  {
    recommended: {
      title: "수제 떡갈비 정식",
      imageUrl: "https://images.unsplash.com/photo-1547928576-a4a33237bea2?auto=format&fit=crop&q=80&w=600",
      calories: 820,
      description: "국산 돈육을 다져서 수제로 빚어내어 참숯에 그윽하게 구워냈습니다."
    },
    lunch: {
      items: ["뿌리채소영양밥", "순두부찌개", "수제떡갈비", "숙주미나리초무침", "깍두기"],
      allergens: ["대두", "밀", "돼지고기", "쇠고기"],
      calories: 820,
      proteinRate: 80,
      nutrition: { protein: 32, carbs: 110, fat: 25, proteinRate: 80 }
    },
    dinner: {
      items: ["해물볶음밥", "감자옹심이국", "멘보샤", "단무지무침", "요구르트"],
      allergens: ["새우", "대두", "밀", "우유"],
      calories: 730,
      proteinRate: 65,
      nutrition: { protein: 26, carbs: 98, fat: 21, proteinRate: 65 }
    }
  },
  // Day 1: 화요일
  {
    recommended: {
      title: "갈치무조림 정식",
      imageUrl: "https://images.unsplash.com/photo-1547928576-a4a33237bea2?auto=format&fit=crop&q=80&w=600",
      calories: 840,
      description: "제주산 은갈치에 무와 매콤한 비법 양념을 자작하게 졸여 따스함을 선사합니다."
    },
    lunch: {
      items: ["흑미밥", "사골떡만둣국", "갈치무조림", "해파리냉채", "배추김치"],
      allergens: ["난류", "대두", "밀", "쇠고기"],
      calories: 840,
      proteinRate: 90,
      nutrition: { protein: 36, carbs: 105, fat: 22, proteinRate: 90 }
    },
    dinner: {
      items: ["김치치즈볶음밥", "조랭이떡국", "수제새우튀김", "깍두기", "오렌지주스"],
      allergens: ["새우", "밀", "우유", "대두"],
      calories: 750,
      proteinRate: 70,
      nutrition: { protein: 28, carbs: 112, fat: 18, proteinRate: 70 }
    }
  },
  // Day 2: 수요일
  {
    recommended: {
      title: "안동찜닭 정식",
      imageUrl: "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&q=80&w=600",
      calories: 810,
      description: "국산 생닭고기에 달콤짭조름한 비법 간장 소스를 스며들게 졸였습니다."
    },
    lunch: {
      items: ["보리밥", "얼큰소고기국", "닭안심바비큐구이", "풋고추양념무침", "알타리김치"],
      allergens: ["대두", "밀", "닭고기", "쇠고기"],
      calories: 810,
      proteinRate: 75,
      nutrition: { protein: 30, carbs: 115, fat: 20, proteinRate: 75 }
    },
    dinner: {
      items: ["마파두부덮밥", "달걀게맛살국", "샤오롱바오", "짜사이무침", "아이스슈"],
      allergens: ["난류", "게", "대두", "밀", "우유"],
      calories: 760,
      proteinRate: 62,
      nutrition: { protein: 25, carbs: 118, fat: 19, proteinRate: 62 }
    }
  },
  // Day 3: 목요일
  {
    recommended: {
      title: "치즈돈까스 정식",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCunvVMzdqUCEyms6IsCVWJydGc38NMcIRYphxQVXdL0CreKZJK7AWSqOSvVVyXFMoGpJ0reZ7BCiGyDg9DUXLfjClu9P1VraPJkk-ly_NITegZgf-Xil4CbsSA2cweNrIWLK48OdZbojAamVo2FXm26USLfz_C-UsmDCIkvEUTHm-TNaF9_C4QQM0ovG6-Qxb5nL2E1g8Wu9zcHYUpuC3h5T0vGU1394cwgW_rStiBXNn6wjupvsY46Mq0BoZZrH7f9qLzBlTJC9-Y",
      calories: 845,
      description: "바삭하고 고소한 치즈돈까스에 상큼한 키위 소스 샐러드가 곁들여진 시그니처 메뉴!"
    },
    lunch: {
      items: ["친환경현미밥", "쇠고기미역국", "매콤돈육강정", "숙주미나리무침", "배추김치"],
      allergens: ["대두", "밀", "쇠고기", "돼지고기"],
      calories: 845,
      proteinRate: 85,
      nutrition: { protein: 32, carbs: 110, fat: 25, proteinRate: 85 }
    },
    dinner: {
      items: ["참치마요덮밥", "유부장국", "매콤떡볶이", "깍두기", "요구르트"],
      allergens: ["난류", "우유", "대두", "밀"],
      calories: 720,
      proteinRate: 60,
      nutrition: { protein: 24, carbs: 102, fat: 20, proteinRate: 60 }
    }
  },
  // Day 4: 금요일
  {
    recommended: {
      title: "수제 등뼈감자탕",
      imageUrl: "https://images.unsplash.com/photo-1547928576-a4a33237bea2?auto=format&fit=crop&q=80&w=600",
      calories: 825,
      description: "살코기가 듬뿍 붙은 국산 등뼈를 얼큰하고 깊고 진하게 우려냈습니다."
    },
    lunch: {
      items: ["기장밥", "등뼈감자탕", "생선까스*타르타르", "감자채볶음", "석박지"],
      allergens: ["난류", "대두", "밀", "돼지고기"],
      calories: 825,
      proteinRate: 80,
      nutrition: { protein: 34, carbs: 108, fat: 23, proteinRate: 80 }
    },
    dinner: {
      items: ["꼬치어묵우동", "스팸김치볶음밥", "오징어핫바", "배추겉절이", "망고푸딩"],
      allergens: ["밀", "돼지고기", "오징어"],
      calories: 710,
      proteinRate: 55,
      nutrition: { protein: 22, carbs: 100, fat: 18, proteinRate: 55 }
    }
  }
];

// Weekend templates for dormitory meals (Saturday and Sunday)
const weekendMeals = [
  // 토요일 (Day 5)
  {
    recommended: {
      title: "바비큐 회오리치킨",
      imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=600",
      calories: 860,
      description: "바삭바삭한 식감의 순살 치킨 버스터에 회오리감자가 합체된 주말 급식!"
    },
    lunch: {
      items: ["치킨마요덮밥", "계란파국", "회오리감자", "나박김치", "무농약 감귤주스"],
      allergens: ["난류", "대두", "밀", "닭고기"],
      calories: 860,
      proteinRate: 70,
      nutrition: { protein: 28, carbs: 115, fat: 22, proteinRate: 70 }
    },
    dinner: {
      items: ["소보로빵", "우유", "콘플레이크", "야채샐러드", "바나나"],
      allergens: ["난류", "우유", "밀"],
      calories: 690,
      proteinRate: 50,
      nutrition: { protein: 18, carbs: 90, fat: 15, proteinRate: 50 }
    }
  },
  // 일요일 (Day 6)
  {
    recommended: {
      title: "인도식 치킨 카레라이스",
      imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=600",
      calories: 790,
      description: "코코넛 밀크가 더해져 향긋하고 이국적인 인도풍 수제 치킨 카레입니다."
    },
    lunch: {
      items: ["카레라이스", "가쓰오우동장국", "갈비만두구이", "치커리유자무침", "깍두기"],
      allergens: ["대두", "밀", "돼지고기"],
      calories: 790,
      proteinRate: 65,
      nutrition: { protein: 22, carbs: 104, fat: 18, proteinRate: 65 }
    },
    dinner: {
      items: ["불고기버거", "해쉬브라운", "탄산음료", "메추리알양송이 장조림", "배추김치"],
      allergens: ["난류", "대두", "밀", "쇠고기"],
      calories: 730,
      proteinRate: 58,
      nutrition: { protein: 20, carbs: 95, fat: 16, proteinRate: 58 }
    }
  }
];

// Generate exact 7-day dynamic mockup data based on any base KST date
export function generateWeeklyData(baseDate: Date): DayMenu[] {
  const weekdayDates = getWeekDates(baseDate);
  
  // Create Saturday and Sunday dates
  const satDate = new Date(weekdayDates[4]);
  satDate.setDate(weekdayDates[4].getDate() + 1);
  const sunDate = new Date(weekdayDates[4]);
  sunDate.setDate(weekdayDates[4].getDate() + 2);
  
  const allWeekDates = [...weekdayDates, satDate, sunDate];
  
  return allWeekDates.map((dateInst, index) => {
    const dayOfWeek = getKoreanDayOfWeek(dateInst);
    const dateKey = formatDateKey(dateInst);
    const fullDateStr = formatKoreanDate(dateInst);
    const dateNum = dateInst.getDate();
    
    const isWeekend = index >= 5;
    const mealSource = isWeekend ? weekendMeals[index - 5] : templateMeals[index];
    
    const lunchId = `LUNCH_${dateKey}`;
    const dinnerId = `DINNER_${dateKey}`;
    
    // Injecting customized fields matching Request 5
    const lunchDetails = {
      calories: mealSource.lunch.calories,
      proteinRate: mealSource.lunch.proteinRate,
      items: mealSource.lunch.items,
      allergens: mealSource.lunch.allergens,
      
      id: lunchId,
      schoolName: "씨마스고등학교",
      date: fullDateStr,
      dateKey: dateKey,
      dayOfWeek: dayOfWeek,
      mealType: "중식",
      title: `${mealSource.recommended.title} (중식)`,
      dishes: mealSource.lunch.items,
      totalCalories: mealSource.lunch.calories,
      nutrition: mealSource.lunch.nutrition
    };
    
    const dinnerDetails = {
      calories: mealSource.dinner.calories,
      proteinRate: mealSource.dinner.proteinRate,
      items: mealSource.dinner.items,
      allergens: mealSource.dinner.allergens,
      
      id: dinnerId,
      schoolName: "씨마스고등학교",
      date: fullDateStr,
      dateKey: dateKey,
      dayOfWeek: dayOfWeek,
      mealType: "석식",
      title: `${mealSource.recommended.title} (석식)`,
      dishes: mealSource.dinner.items,
      totalCalories: mealSource.dinner.calories,
      nutrition: mealSource.dinner.nutrition
    };
    
    return {
      dayName: dayOfWeek,
      dateNumber: dateNum,
      fullDateString: fullDateStr,
      dateKey: dateKey,
      meals: {
        lunch: lunchDetails,
        dinner: dinnerDetails
      },
      recommended: {
        title: mealSource.recommended.title,
        imageUrl: mealSource.recommended.imageUrl,
        calories: mealSource.recommended.calories,
        description: mealSource.recommended.description
      }
    };
  });
}

// Automatically bind week4HomeData & week3MenuData dynamically under getTodayKST()
export const week4HomeData: DayMenu[] = generateWeeklyData(getTodayKST());
export const week3MenuData: DayMenu[] = generateWeeklyData(getTodayKST());

// Interactive items for the Nutrition Calculator
export const calculatorFoodDatabase: CalculatorFoodItem[] = [
  // 밥류 (Rice)
  { id: "rice1", name: "현미밥", category: "밥류", calories: 300, protein: 7, carbs: 65, fat: 1.5, allergens: ["밀"] },
  { id: "rice2", name: "혼합잡곡밥", category: "밥류", calories: 310, protein: 8, carbs: 64, fat: 1.2 },
  { id: "rice3", name: "친환경 쌀밥", category: "밥류", calories: 320, protein: 6, carbs: 70, fat: 0.5 },
  { id: "rice4", name: "참치마요덮밥", category: "밥류", calories: 512, protein: 12, carbs: 75, fat: 16.5, allergens: ["난류", "우유", "대두"] },
  { id: "rice5", name: "스팸김치볶음밥", category: "밥류", calories: 450, protein: 11, carbs: 63, fat: 14.0, allergens: ["돼지고기", "대두"] },

  // 국/찌개 (Soup/Stew)
  { id: "soup1", name: "돼지고기 김치찌개", category: "국/찌개", calories: 250, protein: 15, carbs: 12, fat: 14.5, allergens: ["돼지고기", "대두"] },
  { id: "soup2", name: "쇠고기 미역국", category: "국/찌개", calories: 120, protein: 10, carbs: 4, fat: 6.0, allergens: ["쇠고기", "대두"] },
  { id: "soup3", name: "순두부찌개", category: "국/찌개", calories: 180, protein: 11, carbs: 10, fat: 9.5, allergens: ["대두"] },
  { id: "soup4", name: "미니우동", category: "국/찌개", calories: 150, protein: 4, carbs: 28, fat: 1.5, allergens: ["밀", "대두"] },
  { id: "soup5", name: "들깨수제비국", category: "국/찌개", calories: 195, protein: 5, carbs: 32, fat: 4.0, allergens: ["밀"] },

  // 반찬 (Side Dishes)
  { id: "side1", name: "시금치 나물", category: "반찬", calories: 45, protein: 2, carbs: 6, fat: 1.8 },
  { id: "side2", name: "계란말이", category: "반찬", calories: 120, protein: 8, carbs: 2, fat: 9.0, allergens: ["난류"] },
  { id: "side3", name: "수제함박스테이크", category: "반찬", calories: 340, protein: 22, carbs: 14, fat: 21.0, allergens: ["돼지고기", "대두"] },
  { id: "side4", name: "매콤돈육강정", category: "반찬", calories: 285, protein: 16, carbs: 24, fat: 12.0, allergens: ["돼지고기", "대두", "밀"] },
  { id: "side5", name: "숙주미나리무침", category: "반찬", calories: 35, protein: 1.5, carbs: 5, fat: 1.0 },
  { id: "side6", name: "배추김치", category: "반찬", calories: 15, protein: 1, carbs: 3, fat: 0.1 },
  { id: "side7", name: "깍두기", category: "반찬", calories: 18, protein: 0.8, carbs: 3.5, fat: 0.1 },

  // 디저트 (Dessert)
  { id: "dessert1", name: "요구르트", category: "디저트", calories: 65, protein: 1.2, carbs: 15, fat: 0.1, allergens: ["우유"] },
  { id: "dessert2", name: "사과 푸딩", category: "디저트", calories: 85, protein: 0.5, carbs: 21, fat: 0 },
  { id: "dessert3", name: "초코 칩 쿠키", category: "디저트", calories: 150, protein: 2, carbs: 22, fat: 7.0, allergens: ["밀", "우유", "대두"] },
  { id: "dessert4", name: "콘드레싱 샐러드", category: "디저트", calories: 95, protein: 1, carbs: 11, fat: 5.5, allergens: ["난류"] }
];
