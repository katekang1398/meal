import React, { useState, useMemo, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Utensils, 
  Bell, 
  Calendar as CalendarIcon, 
  Flame, 
  Calculator, 
  User, 
  Heart, 
  Star, 
  Edit, 
  ChevronRight, 
  LogOut, 
  Check, 
  Plus, 
  X, 
  Info, 
  Settings,
  ShieldAlert,
  Moon,
  Sun,
  Maximize2
} from "lucide-react";
import { 
  defaultUserProfile, 
  ALL_ALLERGENS, 
  week4HomeData, 
  week3MenuData, 
  calculatorFoodDatabase 
} from "./data";
import { UserProfile, DayMenu, CalculatorFoodItem } from "./types";
import {
  getTodayKST,
  formatKoreanDate,
  formatDateKey,
  getWeekDates,
  getWeekOfMonth,
  getDefaultSelectedDate,
  getKoreanDayOfWeek
} from "./utils";

export default function App() {
  // Navigation State: 'home' | 'menu' | 'calc' | 'profile'
  const [activeTab, setActiveTab] = useState<"home" | "menu" | "calc" | "profile">("home");

  // Global User State initialized from LocalStorage or default
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("cmas_cafeteria_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return defaultUserProfile;
      }
    }
    return defaultUserProfile;
  });

  // Save User profile to localStorage on change
  useEffect(() => {
    localStorage.setItem("cmas_cafeteria_user", JSON.stringify(user));
  }, [user]);

  // Compute dynamic initial selected indices based on today KST
  const todayKST = useMemo(() => getTodayKST(), []);
  const todayDayOfWeek = todayKST.getDay(); // 0: 일, 1: 월, 2: 화...

  const initialHomeIdx = useMemo(() => {
    // 토(6) 또는 일(0)인 경우 방식 B에 따라 인덱스 0(다음 월요일) 식단 노출
    if (todayDayOfWeek === 0 || todayDayOfWeek === 6) {
      return 0; // Monday
    }
    return todayDayOfWeek - 1; // 0-based for Mon(0) to Fri(4)
  }, [todayDayOfWeek]);

  const initialMenuIdx = useMemo(() => {
    if (todayDayOfWeek === 0 || todayDayOfWeek === 6) {
      return 0; // Monday
    }
    return todayDayOfWeek - 1;
  }, [todayDayOfWeek]);

  // Home Screen: Selected Day State
  const [selectedHomeDayIdx, setSelectedHomeDayIdx] = useState<number>(initialHomeIdx);

  // Menu Detail Screen: Selected Day State
  const [selectedMenuDayIdx, setSelectedMenuDayIdx] = useState<number>(initialMenuIdx);

  // Nutrition Calculator State
  const [activeCalcFilter, setActiveCalcFilter] = useState<string>("전체");
  
  // Dynamic checked food IDs populated from today's lunch items
  const [checkedFoodIds, setCheckedFoodIds] = useState<string[]>([]);
  const [customFoodName, setCustomFoodName] = useState("");
  const [customFoodCal, setCustomFoodCal] = useState("");
  const [customFoodCategory, setCustomFoodCategory] = useState<"밥류" | "국/찌개" | "반찬" | "디저트">("반찬");
  const [showAddCustomModal, setShowAddCustomModal] = useState(false);
  const [calculatorList, setCalculatorList] = useState<CalculatorFoodItem[]>(() => {
    const saved = localStorage.getItem("cmas_cafeteria_foods");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return calculatorFoodDatabase; }
    }
    return calculatorFoodDatabase;
  });

  // Get today's lunch items for default selection in the calculator
  const todayMealItems = useMemo(() => {
    const targetDate = getDefaultSelectedDate(todayKST);
    const dayOfWeek = targetDate.getDay();
    const dayIdx = (dayOfWeek === 0 || dayOfWeek === 6) ? 0 : dayOfWeek - 1;
    const lunchMeal = week4HomeData[dayIdx]?.meals.lunch;
    return lunchMeal ? lunchMeal.items : [];
  }, [todayKST]);

  // Inject today's KST lunch menus to the calculator as defaults
  useEffect(() => {
    if (todayMealItems.length > 0) {
      const newCheckedIds: string[] = [];
      const updatedList = [...calculatorList];

      todayMealItems.forEach((itemName, index) => {
        let existing = updatedList.find(
          f => f.name.includes(itemName) || itemName.includes(f.name)
        );

        if (!existing) {
          let category: "밥류" | "국/찌개" | "반찬" | "디저트" = "반찬";
          if (index === 0) category = "밥류";
          else if (index === 1) category = "국/찌개";
          else if (itemName.includes("무침") || itemName.includes("김치") || itemName.includes("강정") || itemName.includes("까스") || itemName.includes("조림") || itemName.includes("갈비") || itemName.includes("떡갈비") || itemName.includes("찜닭")) {
            category = "반찬";
          } else {
            category = "디저트";
          }

          const generatedFood = {
            id: `today_meal_item_${index}`,
            name: itemName,
            category,
            calories: Math.round(150 + Math.random() * 200),
            protein: Math.round(5 + Math.random() * 15),
            carbs: Math.round(15 + Math.random() * 40),
            fat: Math.round(2 + Math.random() * 10)
          };
          updatedList.push(generatedFood);
          existing = generatedFood;
        }

        newCheckedIds.push(existing.id);
      });

      setCalculatorList(updatedList);
      setCheckedFoodIds(newCheckedIds);
    }
  }, [todayMealItems]);

  // Save calculator custom list to localStorage
  useEffect(() => {
    localStorage.setItem("cmas_cafeteria_foods", JSON.stringify(calculatorList));
  }, [calculatorList]);

  // Hearts/Favorites State (liked menus)
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("cmas_cafeteria_favorites");
    return saved ? JSON.parse(saved) : ["치즈돈까스 정식"];
  });

  useEffect(() => {
    localStorage.setItem("cmas_cafeteria_favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Profile Form Edit Modal State
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editGrade, setEditGrade] = useState(user.grade);
  const [editClass, setEditClass] = useState(user.classNum);
  const [editNum, setEditNum] = useState(user.number);

  // New allergy input state
  const [allergySearch, setAllergySearch] = useState("");
  const [showAllergySelector, setShowAllergySelector] = useState(false);

  // Detail Modal for Food Item Click
  const [selectedFoodDetail, setSelectedFoodDetail] = useState<{
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    allergens?: string[];
  } | null>(null);

  // Simple Notification/Toast State
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "warn" } | null>(null);

  const showToast = (message: string, type: "success" | "info" | "warn" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 2500);
  };

  // Helper: toggle user allergy list
  const toggleAllergy = (allergen: string) => {
    const isAdded = user.allergies.includes(allergen);
    let updated: string[];
    if (isAdded) {
      updated = user.allergies.filter(a => a !== allergen);
      showToast(`${allergen} 알레르기가 제외되었습니다.`, "info");
    } else {
      updated = [...user.allergies, allergen];
      showToast(`${allergen} 알레르기가 등록되었습니다.`, "success");
    }
    setUser({ ...user, allergies: updated });
  };

  // Helper toggle meal favorites
  const toggleFavorite = (mealTitle: string) => {
    const isFav = favorites.includes(mealTitle);
    if (isFav) {
      setFavorites(favorites.filter(f => f !== mealTitle));
      showToast(`${mealTitle} 선호 메뉴가 취소되었습니다.`, "info");
    } else {
      setFavorites([...favorites, mealTitle]);
      showToast(`${mealTitle} (을)를 선호 메뉴로 등록했습니다! ❤️`, "success");
    }
  };

  // Calculate calories and macronutrient sum based on checked calculator list
  const calcNutrientSummary = useMemo(() => {
    let kcalSum = 0;
    let proteinSum = 0;
    let carbsSum = 0;
    let fatSum = 0;

    checkedFoodIds.forEach(id => {
      const food = calculatorList.find(f => f.id === id);
      if (food) {
        kcalSum += food.calories;
        proteinSum += food.protein;
        carbsSum += food.carbs;
        fatSum += food.fat;
      }
    });

    return {
      calories: kcalSum,
      protein: proteinSum,
      carbs: carbsSum,
      fat: fatSum
    };
  }, [checkedFoodIds, calculatorList]);

  // Filtering calculator foods
  const filteredCalculatorFoods = useMemo(() => {
    if (activeCalcFilter === "전체") return calculatorList;
    return calculatorList.filter(f => f.category === activeCalcFilter);
  }, [activeCalcFilter, calculatorList]);

  // Handle Add Custom Food
  const handleAddCustomFood = (e: FormEvent) => {
    e.preventDefault();
    if (!customFoodName.trim()) {
      showToast("음식 이름을 입력해 주세요.", "warn");
      return;
    }
    const calVal = parseInt(customFoodCal) || 0;
    const newItem: CalculatorFoodItem = {
      id: "custom_" + Date.now(),
      name: customFoodName,
      category: customFoodCategory,
      calories: calVal,
      protein: Math.round(calVal * 0.03), // simple estimate
      carbs: Math.round(calVal * 0.12),
      fat: Math.round(calVal * 0.03),
      allergens: []
    };

    setCalculatorList([newItem, ...calculatorList]);
    setCheckedFoodIds([...checkedFoodIds, newItem.id]);
    setCustomFoodName("");
    setCustomFoodCal("");
    setShowAddCustomModal(false);
    showToast(`${newItem.name}이(가) 추가 및 선택되었습니다.`, "success");
  };

  // Handle user profile edit submit
  const handleEditProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      showToast("이름을 입력해 주세요.", "warn");
      return;
    }
    setUser({
      ...user,
      name: editName,
      grade: Number(editGrade) || 1,
      classNum: Number(editClass) || 1,
      number: Number(editNum) || 1
    });
    setShowEditProfileModal(false);
    showToast("학생 정보가 수정되었습니다.", "success");
  };

  // Reset user data back to default
  const resetUserData = () => {
    setUser(defaultUserProfile);
    setFavorites(["치즈돈까스 정식"]);
    setCheckedFoodIds(["rice1", "soup1", "side1"]);
    setCalculatorList(calculatorFoodDatabase);
    showToast("학생 데이터가 초기화되었습니다.", "info");
  };

  // Check if food contains any of the user's active allergies
  const checkAllergyWarning = (allergensList: string[] = []) => {
    if (!user.allergyAlertEnabled) return false;
    return allergensList.some(item => user.allergies.includes(item));
  };

  // Helper check single allergen warning
  const isUserAllergicTo = ( allergen: string ) => {
    return user.allergyAlertEnabled && user.allergies.includes(allergen);
  };

  return (
    <div className="min-h-screen bg-[#faf7ef] flex justify-center items-stretch font-sans text-on-background select-none">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 16, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 z-50 px-5 py-3.5 rounded-full shadow-lg font-semibold text-sm max-w-xs flex items-center justify-center gap-2 border text-[#1a1c15] ${
              toast.type === "success" 
                ? "bg-[#c9f17c] border-[#9bc052]" 
                : toast.type === "warn"
                ? "bg-[#ffdad6] border-[#ea9d97]"
                : "bg-surface-container border-outline-variant"
            }`}
          >
            {toast.type === "success" && <span className="bg-[#141f00] text-white p-0.5 rounded-full text-xs">✓</span>}
            {toast.type === "warn" && <span className="bg-[#93000a] text-white px-1.5 py-0.5 rounded-full text-xs font-bold font-mono">!</span>}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container mimicking standard smartphone size on desktops, but fully fluid space */}
      <div id="cmas-mobile-view" className="w-full max-w-[390px] min-h-screen bg-[#faf7ef] shadow-2xl relative flex flex-col justify-between border-x border-[#eeefe2]/60 pb-24">
        
        {/* TOP APP BAR - COMMON */}
        <header className="sticky top-0 z-40 bg-[#faf7ef]/90 backdrop-blur-md px-5 h-16 flex justify-between items-center border-b border-[#eeefe2] shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Utensils className="w-5 h-5" />
            </div>
            <h1 className="font-extrabold text-lg tracking-tight text-primary">
              씨마스고등학교 급식
            </h1>
          </div>
          <button 
            onClick={() => showToast("🔔 알림 함: 현재 새로운 알림은 없습니다.", "info")}
            className="w-9 h-9 bg-white hover:bg-surface-container rounded-full flex items-center justify-center text-on-surface-variant shadow-sm border border-[#eeefe2] relative transition-transform active:scale-95"
          >
            <Bell className="w-4 h-4" />
            {user.dailyMenuAlertEnabled && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#ffb4a2] rounded-full animate-ping"></span>
            )}
          </button>
        </header>

        {/* CONTAINER SCROLL AREA */}
        <main className="flex-1 overflow-x-hidden py-4 px-5">
          <AnimatePresence mode="wait">
            
            {/* 1. HOME TAB */}
            {activeTab === "home" && (
              <motion.div
                key="home-view"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* Home Horizontal Date Picker */}
                <section className="space-y-3">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-xs font-bold text-outline tracking-wider uppercase">주간 식단추천</span>
                      <h2 className="text-2xl font-extrabold text-on-background mt-0.5">{getWeekOfMonth(getTodayKST())}</h2>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-primary/80 bg-primary/5 px-2.5 py-1.5 rounded-full">
                      <CalendarIcon className="w-3.5 h-3.5 text-primary" />
                      <span>이번 주</span>
                    </div>
                  </div>

                  {/* Horizontal Date Slider (Mon to Sun) */}
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
                    {week4HomeData.map((d, index) => {
                      const isSelected = selectedHomeDayIdx === index;
                      const hasWarning = checkAllergyWarning(d.meals.lunch.allergens) || checkAllergyWarning(d.meals.dinner.allergens);
                      const isRealToday = d.dateKey === formatDateKey(getTodayKST());
                      
                      return (
                        <button
                           key={d.dayName}
                          onClick={() => setSelectedHomeDayIdx(index)}
                          className={`flex-1 min-w-[58px] h-18 rounded-2xl flex flex-col items-center justify-center transition-all relative ${
                            isSelected 
                              ? "bg-primary text-white shadow-md shadow-primary/20 scale-105" 
                              : "bg-white hover:bg-[#e8e9dc]/40 text-on-surface-variant border border-[#eeefe2]"
                          }`}
                        >
                          <span className={`text-[11px] font-bold ${isSelected ? "text-white/80" : "text-outline"}`}>
                            {d.dayName}
                          </span>
                          <span className="text-base font-extrabold mt-0.5">
                            {d.dateNumber}
                          </span>
                          
                          {/* Alert Dots */}
                          {isRealToday ? (
                            <span className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-primary"}`} title="오늘" />
                          ) : hasWarning && user.allergyAlertEnabled ? (
                            <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#ba1a1a]" title="알레르기 보유 성분 발견!" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Hero Card: Today's Recommended Dish */}
                {week4HomeData[selectedHomeDayIdx]?.recommended && (
                  <section className="space-y-2">
                    <div className="relative w-full h-[210px] rounded-3xl overflow-hidden shadow-md border border-[#eeefe2]/80 bg-white group">
                      
                      {/* Background Image with slight transform on hover */}
                      <img 
                        src={week4HomeData[selectedHomeDayIdx].recommended!.imageUrl}
                        alt="오늘의 추천 급식" 
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {/* Dark overlay with organic gradient */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent h-4/5 flex flex-col justify-end p-5" />
                      
                      {/* Interactive Buttons on Top of Hero */}
                      <div className="absolute top-4 inset-x-4 flex justify-between items-start z-10">
                        <div className="flex flex-col gap-1.5 items-start">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/95 text-white text-xs font-bold shadow-md border border-primary/20">
                            <Star className="w-3 h-3 text-on-primary-container fill-on-primary-container" />
                            <span>오늘의 추천 급식</span>
                          </span>
                          {(getTodayKST().getDay() === 0 || getTodayKST().getDay() === 6) && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ba1a1a] text-white text-[10px] font-extrabold shadow-md transform scale-95 origin-left">
                              ★ 다음 급식일 식단
                            </span>
                          )}
                        </div>
                        
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(week4HomeData[selectedHomeDayIdx].recommended!.title);
                          }}
                          className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#ba1a1a] shadow-md hover:scale-110 active:scale-90 transition-transform"
                        >
                          <Heart 
                            className={`w-5 h-5 ${favorites.includes(week4HomeData[selectedHomeDayIdx].recommended!.title) ? "fill-current" : ""}`} 
                          />
                        </button>
                      </div>

                      {/* Title, Kcal, and description info inside Hero */}
                      <div className="absolute bottom-4 left-5 right-5 z-10 space-y-1">
                        <p className="text-white/80 text-[11px] font-bold tracking-wide">
                          {week4HomeData[selectedHomeDayIdx].fullDateString}
                        </p>
                        <h3 className="text-white font-extrabold text-xl leading-tight">
                          {week4HomeData[selectedHomeDayIdx].recommended!.title}
                        </h3>
                        <div className="flex gap-2 items-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-heavy text-white bg-white/20 px-2 py-0.5 rounded-md backdrop-blur-xs font-mono">
                            <Flame className="w-3.5 h-3.5 text-[#ffe7dd] inline fill-current" />
                            {week4HomeData[selectedHomeDayIdx].recommended!.calories} kcal
                          </span>
                          {favorites.includes(week4HomeData[selectedHomeDayIdx].recommended!.title) && (
                            <span className="text-[10px] font-bold bg-[#c9f17c] text-[#141f00] px-1.5 py-0.5 rounded">
                              ★ 선호 메뉴
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Primary Daily Meals Stack (Lunch, Dinner) */}
                <section className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-extrabold text-primary pl-1 border-l-4 border-primary">
                      식단 메뉴판
                    </h3>
                    {(getTodayKST().getDay() === 0 || getTodayKST().getDay() === 6) && (
                      <span className="text-[10px] font-bold text-[#ba1a1a] bg-[#ffdad6] px-2 py-1 rounded">
                        다음 급식일 (월) 식단
                      </span>
                    )}
                  </div>

                  {(getTodayKST().getDay() === 0 || getTodayKST().getDay() === 6) && (
                    <div className="bg-[#ba1a1a]/5 border border-[#ba1a1a]/20 rounded-2xl p-3.5 text-xs text-on-surface-variant leading-relaxed">
                      📢 <strong className="text-[#ba1a1a]">오늘은 주말이라 급식 정보가 없습니다.</strong> 가장 가까운 급식일인 월요일 식단을 보여드립니다.
                    </div>
                  )}

                  {/* LUNCH CARD */}
                  <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#eeefe2] transition-all hover:shadow-md relative overflow-hidden group">
                    {checkAllergyWarning(week4HomeData[selectedHomeDayIdx].meals.lunch.allergens) && (
                      <div className="absolute right-0 top-0 bg-[#ffdad6] text-[#93000a] text-[10px] font-extrabold px-3 py-1 rounded-bl-xl flex items-center gap-1 border-l border-b border-[#ea9d97]">
                        <ShieldAlert className="w-3.5 h-3.5 inline text-[#ba1a1a]" />
                        알레르기 경고!
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-[#eeefe2] flex items-center justify-center text-[#ff8a00]">
                          <Sun className="w-4 h-4 fill-current" />
                        </div>
                        <h4 className="font-extrabold text-lg text-primary">중식</h4>
                      </div>
                      <span className="text-xs font-mono font-bold bg-surface-container text-[#414b23] px-2.5 py-1.5 rounded-full">
                        🔥 {week4HomeData[selectedHomeDayIdx].meals.lunch.calories} kcal
                      </span>
                    </div>

                    <ul className="space-y-2 mb-4 pl-1">
                      {week4HomeData[selectedHomeDayIdx].meals.lunch.items.map((item, idx) => {
                        // Highlight main menu differently
                        const isMain = idx === 2 || idx === 1; 
                        return (
                          <li 
                            key={idx} 
                            onClick={() => {
                              setSelectedFoodDetail({
                                name: item,
                                calories: Math.round(week4HomeData[selectedHomeDayIdx].meals.lunch.calories / 5),
                                protein: 8,
                                carbs: 22,
                                fat: 4,
                                allergens: week4HomeData[selectedHomeDayIdx].meals.lunch.allergens
                              });
                            }}
                            className="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors text-sm"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                            <span className={`${isMain ? "font-bold text-on-surface" : "text-on-surface-variant font-medium"}`}>
                              {item}
                            </span>
                            <Info className="w-3.5 h-3.5 text-outline opacity-0 group-hover:opacity-60 hover:opacity-100 ml-auto transition-opacity" />
                          </li>
                        )
                      })}
                    </ul>

                    {/* Allergies tag for this meals component */}
                    <div className="border-t border-[#eeefe2] pt-3 mt-3">
                      <p className="text-[10px] font-bold text-outline mb-1.5">알레르기 정보 및 주의항목</p>
                      <div className="flex flex-wrap gap-1.5">
                        {week4HomeData[selectedHomeDayIdx].meals.lunch.allergens.map((allergen, i) => {
                          const isAllergic = isUserAllergicTo(allergen);
                          return (
                            <span 
                              key={i} 
                              onClick={() => toggleAllergy(allergen)}
                              className={`text-[10px] font-bold px-2 py-1 rounded-md cursor-pointer transition-all ${
                                isAllergic 
                                  ? "bg-[#ffdad6] text-[#93000a] ring-1 ring-[#ba1a1a]/30" 
                                  : "bg-[#e3e3d7]/60 text-outline-dark hover:bg-[#e3e3d7]"
                              }`}
                            >
                              {allergen}
                              {isAllergic && " ⚠️"}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* DINNER CARD */}
                  <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#eeefe2] transition-all hover:shadow-md relative overflow-hidden group">
                    {checkAllergyWarning(week4HomeData[selectedHomeDayIdx].meals.dinner.allergens) && (
                      <div className="absolute right-0 top-0 bg-[#ffdad6] text-[#93000a] text-[10px] font-extrabold px-3 py-1 rounded-bl-xl flex items-center gap-1 border-l border-b border-[#ea9d97]">
                        <ShieldAlert className="w-3.5 h-3.5 inline text-[#ba1a1a]" />
                        알레르기 경고!
                      </div>
                    )}

                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-[#eeefe2] flex items-center justify-center text-[#4a90e2]">
                          <Moon className="w-4 h-4 fill-current" />
                        </div>
                        <h4 className="font-extrabold text-lg text-primary">석식</h4>
                      </div>
                      <span className="text-xs font-mono font-bold bg-surface-container text-[#414b23] px-2.5 py-1.5 rounded-full">
                        🔥 {week4HomeData[selectedHomeDayIdx].meals.dinner.calories} kcal
                      </span>
                    </div>

                    <ul className="space-y-2 mb-4 pl-1">
                      {week4HomeData[selectedHomeDayIdx].meals.dinner.items.map((item, idx) => {
                        const isMain = idx === 0;
                        return (
                          <li 
                            key={idx}
                            onClick={() => {
                              setSelectedFoodDetail({
                                name: item,
                                calories: Math.round(week4HomeData[selectedHomeDayIdx].meals.dinner.calories / 4),
                                protein: 7,
                                carbs: 24,
                                fat: 3,
                                allergens: week4HomeData[selectedHomeDayIdx].meals.dinner.allergens
                              });
                            }}
                            className="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors text-sm"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                            <span className={`${isMain ? "font-bold text-on-surface" : "text-on-surface-variant font-medium"}`}>
                              {item}
                            </span>
                            <Info className="w-3.5 h-3.5 text-outline opacity-0 group-hover:opacity-60 hover:opacity-100 ml-auto transition-opacity" />
                          </li>
                        )
                      })}
                    </ul>

                    <div className="border-t border-[#eeefe2] pt-3 mt-3">
                      <p className="text-[10px] font-bold text-outline mb-1.5">알레르기 정보 및 주의항목</p>
                      <div className="flex flex-wrap gap-1.5">
                        {week4HomeData[selectedHomeDayIdx].meals.dinner.allergens.map((allergen, i) => {
                          const isAllergic = isUserAllergicTo(allergen);
                          return (
                            <span 
                              key={i} 
                              onClick={() => toggleAllergy(allergen)}
                              className={`text-[10px] font-bold px-2 py-1 rounded-md cursor-pointer transition-all ${
                                isAllergic 
                                  ? "bg-[#ffdad6] text-[#93000a] ring-1 ring-[#ba1a1a]/30" 
                                  : "bg-[#e3e3d7]/60 text-outline-dark hover:bg-[#e3e3d7]"
                              }`}
                            >
                              {allergen}
                              {isAllergic && " ⚠️"}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </section>
              </motion.div>
            )}

            {/* 2. MENU TAB (October Week 3 - Calendar structure menu from first HTML screenshot) */}
            {activeTab === "menu" && (
              <motion.div
                key="menu-view"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* Intro Card */}
                <section className="space-y-3">
                  <div>
                    <span className="text-xs font-bold text-outline tracking-wider uppercase">정식 전체식단표</span>
                    <h2 className="text-2xl font-extrabold text-on-background">{getWeekOfMonth(getTodayKST())} 식단표</h2>
                  </div>

                  {/* Horizontal Scroll Date Picker for Current Week */}
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
                    {week3MenuData.map((d, index) => {
                      const isSelected = selectedMenuDayIdx === index;
                      const hasWarning = checkAllergyWarning(d.meals.lunch.allergens) || checkAllergyWarning(d.meals.dinner.allergens);
                      const isRealToday = d.dateKey === formatDateKey(getTodayKST());
                      
                      return (
                        <button
                          key={d.dayName}
                          onClick={() => setSelectedMenuDayIdx(index)}
                          className={`flex-1 min-w-[58px] h-18 rounded-2xl flex flex-col items-center justify-center transition-all relative ${
                            isSelected 
                              ? "bg-primary text-white shadow-md shadow-primary/20 scale-105" 
                              : "bg-white hover:bg-[#e8e9dc]/40 text-on-surface-variant border border-[#eeefe2]"
                          }`}
                        >
                          <span className={`text-[11px] font-bold ${isSelected ? "text-white/80" : "text-outline"}`}>
                            {d.dayName}
                          </span>
                          <span className="text-base font-extrabold mt-0.5">
                            {d.dateNumber}
                          </span>
                          
                          {/* Allergen/Warning or RealToday indicator dot */}
                          {isRealToday ? (
                            <span className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-primary"}`} />
                          ) : hasWarning && user.allergyAlertEnabled ? (
                            <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#ba1a1a]" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Main Meals Stack for selected date */}
                <section className="space-y-5">
                  <div className="p-3 bg-[#eeefe2]/40 rounded-xl text-center text-xs font-semibold text-outline-dark">
                    📅 {week3MenuData[selectedMenuDayIdx].fullDateString} 급식 시간표
                  </div>

                  {/* LUNCH CARD - 3RD WEEK STYLE */}
                  <article className="bg-white rounded-3xl p-5 shadow-sm border border-[#eeefe2] relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-extrabold text-primary mb-1">중식</h3>
                        <div className="flex items-center gap-1.5 text-xs text-outline">
                          <Flame className="w-3.5 h-3.5 fill-current text-outline" />
                          <span>{week3MenuData[selectedMenuDayIdx].meals.lunch.calories} kcal</span>
                        </div>
                      </div>
                      <div className="bg-[#eeefe2] px-3 py-1.5 rounded-full border border-secondary-container flex items-center gap-1">
                        <span className="text-[11px] font-bold text-[#485229]">
                          단백질 {week3MenuData[selectedMenuDayIdx].meals.lunch.proteinRate}% 달성
                        </span>
                      </div>
                    </div>

                    {/* Menu Item Grid (Responsive Bento style as shown in first screenshot) */}
                    <div className="grid grid-cols-2 gap-2.5 mb-5">
                      <div 
                        onClick={() => {
                          setSelectedFoodDetail({
                            name: week3MenuData[selectedMenuDayIdx].meals.lunch.items[0],
                            calories: 310,
                            protein: 7,
                            carbs: 64,
                            fat: 1.5,
                            allergens: ["밀"]
                          });
                        }}
                        className="col-span-2 bg-[#f4f5e7] hover:bg-[#e8e9dc] p-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition-colors"
                      >
                        <span className="font-semibold text-on-surface text-sm">
                          {week3MenuData[selectedMenuDayIdx].meals.lunch.items[0]}
                        </span>
                        <span className="text-xs text-outline">🌾 밥류</span>
                      </div>

                      <div 
                        onClick={() => {
                          setSelectedFoodDetail({
                            name: week3MenuData[selectedMenuDayIdx].meals.lunch.items[1],
                            calories: 340,
                            protein: 20,
                            carbs: 11,
                            fat: 16,
                            allergens: week3MenuData[selectedMenuDayIdx].meals.lunch.allergens
                          });
                        }}
                        className="col-span-2 bg-[#f4f5e7] hover:bg-[#e8e9dc] p-3.5 rounded-2xl cursor-pointer transition-colors"
                      >
                        <span className="font-semibold text-on-surface text-sm block mb-1">
                          {week3MenuData[selectedMenuDayIdx].meals.lunch.items[1]}
                        </span>
                        <div className="flex gap-1.5">
                          {week3MenuData[selectedMenuDayIdx].meals.lunch.allergens.map((a, idx) => (
                            <span 
                              key={idx} 
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                isUserAllergicTo(a) ? "bg-[#ffdad6] text-[#ba1a1a]" : "bg-white/70 text-outline-dark"
                              }`}
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      {week3MenuData[selectedMenuDayIdx].meals.lunch.items.slice(2).map((item, id) => (
                        <div 
                          key={id}
                          onClick={() => {
                            setSelectedFoodDetail({
                              name: item,
                              calories: 120,
                              protein: 5,
                              carbs: 12,
                              fat: 4,
                              allergens: []
                            });
                          }}
                          className="bg-[#f4f5e7] hover:bg-[#e8e9dc] p-3.5 rounded-xl flex flex-col justify-center cursor-pointer transition-colors"
                        >
                          <span className="font-semibold text-on-surface text-xs leading-normal">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5 text-on-surface-variant font-medium">
                        <span>단백질 권장량</span>
                        <span className="font-mono text-primary font-bold">
                          {week3MenuData[selectedMenuDayIdx].meals.lunch.proteinRate}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-500" 
                          style={{ width: `${week3MenuData[selectedMenuDayIdx].meals.lunch.proteinRate}%` }} 
                        />
                      </div>
                    </div>
                  </article>

                  {/* DINNER CARD - 3RD WEEK STYLE */}
                  <article className="bg-white rounded-3xl p-5 shadow-sm border border-[#eeefe2] relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-extrabold text-primary mb-1">석식</h3>
                        <div className="flex items-center gap-1.5 text-xs text-outline">
                          <Flame className="w-3.5 h-3.5 fill-current text-outline" />
                          <span>{week3MenuData[selectedMenuDayIdx].meals.dinner.calories} kcal</span>
                        </div>
                      </div>
                      <div className="bg-[#eeefe2] px-3 py-1.5 rounded-full border border-secondary-container flex items-center gap-1">
                        <span className="text-[11px] font-bold text-[#485229]">
                          단백질 {week3MenuData[selectedMenuDayIdx].meals.dinner.proteinRate}% 달성
                        </span>
                      </div>
                    </div>

                    {/* Dinner Menu List with borders */}
                    <ul className="space-y-3.5 mb-5 pl-1">
                      {week3MenuData[selectedMenuDayIdx].meals.dinner.items.map((item, idx) => {
                        const isMain = idx === 0;
                        const hasAllergens = idx === 0 && week3MenuData[selectedMenuDayIdx].meals.dinner.allergens.length > 0;
                        return (
                          <li 
                            key={idx}
                            onClick={() => {
                              setSelectedFoodDetail({
                                name: item,
                                calories: 230,
                                protein: 8,
                                carbs: 19,
                                fat: 4,
                                allergens: idx === 0 ? week3MenuData[selectedMenuDayIdx].meals.dinner.allergens : []
                              });
                            }}
                            className="flex items-center justify-between pb-3 border-b border-[#eeefe2] cursor-pointer hover:bg-primary/5 rounded-md px-1 transition-colors"
                          >
                            <span className={`text-sm ${isMain ? "font-bold text-on-surface" : "text-on-surface-variant font-medium"}`}>
                              {item}
                            </span>
                            {hasAllergens && (
                              <div className="flex gap-1">
                                {week3MenuData[selectedMenuDayIdx].meals.dinner.allergens.map((allergen, aIdx) => (
                                  <span 
                                    key={aIdx} 
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                      isUserAllergicTo(allergen) ? "bg-[#ffdad6] text-[#ba1a1a]" : "bg-neutral-100 text-outline-dark"
                                    }`}
                                  >
                                    {allergen}
                                  </span>
                                ))}
                              </div>
                            )}
                          </li>
                        )
                      })}
                    </ul>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5 text-on-surface-variant font-medium">
                        <span>단백질 권장량</span>
                        <span className="font-mono text-primary font-bold">
                          {week3MenuData[selectedMenuDayIdx].meals.dinner.proteinRate}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#6B7F1A] rounded-full transition-all duration-500" 
                          style={{ width: `${week3MenuData[selectedMenuDayIdx].meals.dinner.proteinRate}%` }} 
                        />
                      </div>
                    </div>
                  </article>
                </section>
              </motion.div>
            )}

            {/* 3. NUTRITION CALCULATOR TAB */}
            {activeTab === "calc" && (
              <motion.div
                key="calc-view"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.15 }}
                className="space-y-5"
              >
                {/* Header Title */}
                <section className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-extrabold text-primary">영양계산기</h2>
                  </div>
                  
                  {/* Create New Item Trigger */}
                  <button 
                    onClick={() => setShowAddCustomModal(true)}
                    className="bg-primary hover:bg-[#4f6f00] text-white rounded-full p-2 hover:scale-105 active:scale-95 transition-transform shadow-sm"
                    title="나만의 식품 등록하기"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </section>

                {/* Nutrition Summary Card (matches second HTML screenshot) */}
                <section className="bg-white rounded-3xl p-5 shadow-sm border border-[#eeefe2] space-y-4">
                  <h3 className="text-xs font-bold text-outline uppercase tracking-wider">오늘의 선택 영양 요약</h3>
                  
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-primary tracking-tight">
                      {calcNutrientSummary.calories}
                    </span>
                    <span className="text-sm font-medium text-on-surface-variant font-mono">kcal</span>
                  </div>

                  <div className="space-y-3.5 pt-1">
                    {/* Protein bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1 font-medium">
                        <span className="text-on-surface">단백질</span>
                        <span className="font-bold text-primary tracking-wide font-mono font-bold">
                          {calcNutrientSummary.protein}g / 55g 권장
                        </span>
                      </div>
                      <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-[#536500] h-full rounded-full transition-all duration-300" 
                          style={{ width: `${Math.min(100, (calcNutrientSummary.protein / 55) * 100)}%` }} 
                        />
                      </div>
                    </div>

                    {/* Carbs bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1 font-medium">
                        <span className="text-on-surface">탄수화물</span>
                        <span className="font-bold text-primary tracking-wide font-mono font-bold">
                          {calcNutrientSummary.carbs}g / 324g 권장
                        </span>
                      </div>
                      <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-[#d2ea7a] h-full rounded-full transition-all duration-300" 
                          style={{ width: `${Math.min(100, (calcNutrientSummary.carbs / 324) * 100)}%` }} 
                        />
                      </div>
                    </div>

                    {/* Fat bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1 font-medium">
                        <span className="text-on-surface">지방</span>
                        <span className="font-bold text-primary tracking-wide font-mono font-bold">
                          {calcNutrientSummary.fat}g / 54g 권장
                        </span>
                      </div>
                      <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-[#606a3f] h-full rounded-full transition-all duration-300" 
                          style={{ width: `${Math.min(100, (calcNutrientSummary.fat / 54) * 100)}%` }} 
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Category Filtering Buttons */}
                <section className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                  {["전체", "밥류", "국/찌개", "반찬", "디저트"].map((filterName) => {
                    const isSelected = activeCalcFilter === filterName;
                    return (
                      <button
                        key={filterName}
                        onClick={() => setActiveCalcFilter(filterName)}
                        className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                          isSelected 
                            ? "bg-primary text-white shadow-sm" 
                            : "bg-[#eeefe2] text-[#444939] hover:bg-[#e3e3d7]"
                        }`}
                      >
                        {filterName}
                      </button>
                    )
                  })}
                </section>

                {/* Food Item Selection List */}
                <section className="space-y-3.5">
                  {filteredCalculatorFoods.map((item) => {
                    const isChecked = checkedFoodIds.includes(item.id);
                    const containsAllergen = checkAllergyWarning(item.allergens || []);
                    
                    return (
                      <label 
                        key={item.id} 
                        className={`flex items-center p-4 bg-white rounded-2xl shadow-xs border transition-all cursor-pointer hover:bg-white-bright ${
                          isChecked 
                            ? "border-primary/40 bg-primary/5" 
                            : containsAllergen && user.allergyAlertEnabled 
                            ? "border-red-200 bg-[#ffdad6]/20" 
                            : "border-[#eeefe2]"
                        }`}
                      >
                        <input 
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setCheckedFoodIds(checkedFoodIds.filter(id => id !== item.id));
                            } else {
                              setCheckedFoodIds([...checkedFoodIds, item.id]);
                            }
                          }}
                          className="rounded text-primary focus:ring-primary w-5 h-5 border-[#c4c9b4]" 
                        />
                        
                        <div className="ml-3.5 flex-grow">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-sm text-on-surface">{item.name}</h4>
                            {containsAllergen && user.allergyAlertEnabled && (
                              <span className="bg-[#ffdad6] text-[#93000a] text-[9px] font-extrabold px-1.5 py-0.5 rounded">⚠️ 알레르기 주의</span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-[#eeefe2] rounded-full text-outline-dark">
                              {item.category}
                            </span>
                            <span className="text-[10px] font-mono text-outline font-medium">
                              (단 {item.protein}g / 탄 {item.carbs}g / 지 {item.fat}g)
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="font-bold text-sm text-primary font-mono whitespace-nowrap">
                            {item.calories} kcal
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </section>

                {/* Floating save button */}
                <div className="pt-4 pb-2">
                  <button 
                    onClick={() => showToast(`계산된 총 ${calcNutrientSummary.calories} kcal 식사 일지가 캘린더에 안전하게 기록되었습니다!`, "success")}
                    className="w-full bg-primary hover:bg-[#4f6f00] text-white font-bold text-sm py-4 rounded-full shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4 text-[#c9f17c]" />
                    <span>오늘의 계산 결과 저장하기</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* 4. PROFILE TAB */}
            {activeTab === "profile" && (
              <motion.div
                key="profile-view"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* Header title */}
                <h2 className="text-xl font-extrabold text-primary pl-1 border-l-4 border-primary">
                  포토 프렌들리 프로필
                </h2>

                {/* Main Profile Card Card (matching third HTML screenshot) */}
                <section className="bg-gradient-to-br from-[#c1cc98] to-[#485229] rounded-3xl p-5 text-white shadow-md relative overflow-hidden">
                  <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse" />
                  
                  <div className="relative z-10 flex items-center gap-4">
                    <img 
                      src={user.avatarUrl} 
                      alt="Student Avatar" 
                      referrerPolicy="no-referrer"
                      className="w-[84px] h-[84px] rounded-full object-cover border-3 border-white/60 shadow-inner"
                    />
                    <div className="flex-1">
                      <h3 className="font-extrabold text-xl tracking-tight drop-shadow-sm text-white">
                        {user.name}
                      </h3>
                      <p className="text-sm text-white/90 font-medium font-mono">
                        {user.grade}학년 {user.classNum}반 {user.number}번
                      </p>
                      <span className="inline-block bg-white/25 text-[10px] text-white font-semibold px-2 py-0.5 rounded-full backdrop-blur-xs mt-1">
                        씨마스고등학교 재학생
                      </span>
                    </div>
                    
                    <button 
                      onClick={() => {
                        setEditName(user.name);
                        setEditGrade(user.grade);
                        setEditClass(user.classNum);
                        setEditNum(user.number);
                        setShowEditProfileModal(true);
                      }}
                      className="bg-white/20 hover:bg-white/30 p-2.5 rounded-full backdrop-blur-md transition-all active:scale-90 shadow-xs"
                      title="학생 정보 수정"
                    >
                      <Edit className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </section>

                {/* Sub-settings Container settings */}
                <section className="space-y-4">
                  <h3 className="text-xs font-bold text-outline pl-1 uppercase tracking-wider">알레르기 및 시스템 설정</h3>

                  <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#eeefe2] flex flex-col gap-5">
                    
                    {/* Allergy Alert toggle */}
                    <div className="flex items-start justify-between gap-4 border-b border-[#eeefe2] pb-5">
                      <div className="flex-1 space-y-1">
                        <span className="font-bold text-sm text-on-surface">알레르기 경고 알림</span>
                        <p className="text-[11px] text-outline">급식 식단에 내 알레르기 물질 감지 시 경고 표식을 띄웁니다.</p>
                        
                        {/* Interactive My Allergies Chips */}
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {user.allergies.map(allergy => (
                            <span 
                              key={allergy}
                              className="inline-flex items-center gap-1 bg-[#eeefe2] text-[#485229] pl-2.5 pr-1.5 py-1 rounded-full text-xs font-bold border border-[#outline-variant]"
                            >
                              <span>{allergy}</span>
                              <button 
                                onClick={() => toggleAllergy(allergy)}
                                className="w-3.5 h-3.5 rounded-full hover:bg-[#ba1a1a] hover:text-white flex items-center justify-center text-[10px] pb-0.5 font-bold transition-all"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                          
                          {/* Add Allergy Button */}
                          <button 
                            onClick={() => setShowAllergySelector(!showAllergySelector)}
                            className="bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full flex items-center gap-0.5 transition-all"
                          >
                            <Plus className="w-3 h-3" />
                            <span>추가</span>
                          </button>
                        </div>

                        {/* Interactive dropdown allergy selector */}
                        <AnimatePresence>
                          {showAllergySelector && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="bg-neutral-50 rounded-xl p-2.5 border border-[#outline-variant] mt-2 space-y-1.5 max-h-36 overflow-y-auto"
                            >
                              <div className="text-[10px] font-bold text-outline">알레르기 유발인자 선택등록:</div>
                              <div className="flex flex-wrap gap-1">
                                {ALL_ALLERGENS.filter(alg => !user.allergies.includes(alg)).map(allergen => (
                                  <button
                                    key={allergen}
                                    onClick={() => toggleAllergy(allergen)}
                                    className="bg-white hover:bg-[#eeefe2] border border-[#outline-variant]/60 px-2 py-0.5 rounded text-xs font-semibold text-outline-dark active:scale-95"
                                  >
                                    +{allergen}
                                  </button>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Custom styled iOS toggle slider */}
                      <label className="relative inline-flex items-center cursor-pointer select-none shrink-0 mt-0.5">
                        <input 
                          type="checkbox" 
                          checked={user.allergyAlertEnabled} 
                          onChange={() => {
                            setUser({ ...user, allergyAlertEnabled: !user.allergyAlertEnabled });
                            showToast(user.allergyAlertEnabled ? "알레르기 경고를 비활성화했습니다." : "알레르기 경고를 활성화했습니다.", "info");
                          }}
                          className="sr-only peer" 
                        />
                        <div className="w-10 h-6 bg-[#eeefe2] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[3px] after:bg-white after:border-gray-200 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                      </label>
                    </div>

                    {/* Daily Menu Alert notification */}
                    <div className="flex items-center justify-between border-b border-[#eeefe2] pb-5">
                      <div className="space-y-1 pr-6 flex-1">
                        <span className="font-bold text-sm text-on-surface">일일 식단 알림</span>
                        <p className="text-[11px] text-outline text-slate-500">매일 아침 7:30분, 오늘의 아침 급식을 푸시 메시지로 받습니다.</p>
                      </div>
                      
                      <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
                        <input 
                          type="checkbox" 
                          checked={user.dailyMenuAlertEnabled}
                          onChange={() => {
                            setUser({ ...user, dailyMenuAlertEnabled: !user.dailyMenuAlertEnabled });
                            showToast(user.dailyMenuAlertEnabled ? "일일 급식 알림을 껐습니다." : "일일 급식 알림을 켰습니다.", "info");
                          }}
                          className="sr-only peer" 
                        />
                        <div className="w-10 h-6 bg-[#eeefe2] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[3px] after:bg-white after:border-gray-200 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                      </label>
                    </div>

                    {/* Interactive Customer Service Center */}
                    <button 
                      onClick={() => {
                        setSelectedFoodDetail({
                          name: "영양 교사실 고객 센터",
                          calories: 0,
                          description: "씨마스고등학교의 맛있고 몸에 좋은 영양 급식을 설계하는 영양 교사실 안내 창구입니다. 유선 연락: 02-1234-5678 (운영: 평일 08:30 ~ 17:00)"
                        });
                      }}
                      className="flex items-center justify-between w-full border-b border-[#eeefe2] pb-5 text-left group transition-all"
                    >
                      <span className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">영양상담 및 고객센터</span>
                      <ChevronRight className="w-4 h-4 text-outline group-hover:text-primary transition-colors" />
                    </button>

                    {/* Terms & Guidance */}
                    <button 
                      onClick={() => {
                        setSelectedFoodDetail({
                          name: "급식 제공 및 알레르기 안내 약관",
                          calories: 0,
                          description: "본 고등학교에 유통되는 모든 무항생제/친환경 식재료는 교육부 급식 규정을 전면 준수하여 영양사가 최상의 비율로 엄수 및 공지합니다. 알레르기 민감 학생은 안전을 약학적으로 보장하기 위해 반드시 알레르기 자가입력 도구를 이용해 표식을 확인하고 예방하여 주시기 바랍니다."
                        });
                      }}
                      className="flex items-center justify-between w-full border-b border-[#eeefe2] pb-5 text-left group transition-all"
                    >
                      <span className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">급식안내 및 이용약관</span>
                      <ChevronRight className="w-4 h-4 text-outline group-hover:text-primary transition-colors" />
                    </button>

                    {/* Secondary Custom Actions - Storage Reset */}
                    <div className="flex items-center justify-between pt-1">
                      <button 
                        onClick={resetUserData}
                        className="flex items-center gap-1.5 text-xs text-outline font-bold hover:text-primary transition-colors"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>데이터 초기화하기</span>
                      </button>

                      <button 
                        onClick={() => {
                          showToast("씨마스 고교 급식 매니저에서 안전하게 로그아웃 되었습니다.", "info");
                        }}
                        className="flex items-center gap-1 text-red-600 font-bold hover:text-red-700 transition-colors text-xs"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>로그아웃</span>
                      </button>
                    </div>

                  </div>
                </section>

                {/* Footer copy copyright */}
                <footer className="py-2 text-center text-on-surface-variant font-mono text-[11px] space-y-0.5">
                  <p>© 2026 씨마스고등학교 영양교사실</p>
                  <p className="text-outline text-[10px]">(문의: 행정실 또는 영양과)</p>
                </footer>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* BOTTOM NAVIGATION TAB BAR */}
        <nav className="absolute bottom-0 inset-x-0 w-full z-40 bg-[#eeefe2] border-t border-[#eeefe2] h-20 shadow-[0_-4px_24px_rgba(79,111,0,0.06)] rounded-t-3xl flex justify-around items-center px-4 pb-4 pt-1.5">
          
          {/* TAB 1: HOME */}
          <button 
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center justify-center py-2 px-3.5 rounded-2xl transition-all ${
              activeTab === "home" 
                ? "bg-primary text-white scale-105 shadow-md shadow-primary/10" 
                : "text-[#444939] hover:bg-[#e8e9dc]/50"
            }`}
          >
            <Utensils className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] font-bold">홈</span>
          </button>

          {/* TAB 2: MENU TABLE */}
          <button 
            onClick={() => setActiveTab("menu")}
            className={`flex flex-col items-center justify-center py-2 px-3.5 rounded-2xl transition-all ${
              activeTab === "menu" 
                ? "bg-primary text-white scale-105 shadow-md shadow-primary/10" 
                : "text-[#444939] hover:bg-[#e8e9dc]/50"
            }`}
          >
            <CalendarIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] font-bold">식단표</span>
          </button>

          {/* TAB 3: CALC */}
          <button 
            onClick={() => setActiveTab("calc")}
            className={`flex flex-col items-center justify-center py-2 px-3.5 rounded-2xl transition-all ${
              activeTab === "calc" 
                ? "bg-primary text-white scale-105 shadow-md shadow-primary/10" 
                : "text-[#444939] hover:bg-[#e8e9dc]/50"
            }`}
          >
            <Calculator className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] font-bold">영양계산</span>
          </button>

          {/* TAB 4: PROFILE */}
          <button 
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center justify-center py-2 px-3.5 rounded-2xl transition-all ${
              activeTab === "profile" 
                ? "bg-primary text-white scale-105 shadow-md shadow-primary/10" 
                : "text-[#444939] hover:bg-[#e8e9dc]/50"
            }`}
          >
            <User className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] font-bold">프로필</span>
          </button>

        </nav>

        {/* PROFILE EDIT MODAL POPUP */}
        <AnimatePresence>
          {showEditProfileModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-5">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-xl border border-[#eeefe2]/80 space-y-4"
              >
                <div className="flex justify-between items-center pb-3 border-b border-[#eeefe2]">
                  <h3 className="font-extrabold text-lg text-primary flex items-center gap-2">
                    <User className="w-5 h-5" />
                    학생 학적정보 수정
                  </h3>
                  <button 
                    onClick={() => setShowEditProfileModal(false)}
                    className="p-1 rounded-full hover:bg-[#faf7ef]"
                  >
                    <X className="w-5 h-5 text-outline" />
                  </button>
                </div>

                <form onSubmit={handleEditProfileSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-outline">학생 이름</label>
                    <input 
                      type="text" 
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-[#faf7ef] border border-[#c4c9b4] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="김학생"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-outline">학년</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="3"
                        value={editGrade}
                        onChange={(e) => setEditGrade(Number(e.target.value))}
                        className="w-full bg-[#faf7ef] border border-[#c4c9b4] rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:border-primary text-center"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-outline">학반</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="20"
                        value={editClass}
                        onChange={(e) => setEditClass(Number(e.target.value))}
                        className="w-full bg-[#faf7ef] border border-[#c4c9b4] rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:border-primary text-center"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-outline">번호</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="50"
                        value={editNum}
                        onChange={(e) => setEditNum(Number(e.target.value))}
                        className="w-full bg-[#faf7ef] border border-[#c4c9b4] rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:border-primary text-center"
                      />
                    </div>
                  </div>

                  <div className="pt-3 flex gap-2">
                    <button 
                      type="button"
                      onClick={() => setShowEditProfileModal(false)}
                      className="flex-1 bg-[#eeefe2] text-[#444939] py-3 rounded-xl font-bold text-sm transition-transform active:scale-95"
                    >
                      취소
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-[#4f6f00] transition-transform active:scale-95 shadow-xs"
                    >
                      저장하기
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* CUSTOM FOOD ADD MODAL POPUP */}
        <AnimatePresence>
          {showAddCustomModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-5">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-xl border border-[#eeefe2]/80 space-y-4"
              >
                <div className="flex justify-between items-center pb-3 border-b border-[#eeefe2]">
                  <h3 className="font-extrabold text-lg text-primary flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    나만의 커스텀 식품 등록
                  </h3>
                  <button 
                    onClick={() => setShowAddCustomModal(false)}
                    className="p-1 rounded-full hover:bg-[#faf7ef]"
                  >
                    <X className="w-5 h-5 text-outline" />
                  </button>
                </div>

                <form onSubmit={handleAddCustomFood} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-outline">식품/음식 이름</label>
                    <input 
                      type="text" 
                      value={customFoodName}
                      onChange={(e) => setCustomFoodName(e.target.value)}
                      className="w-full bg-[#faf7ef] border border-[#c4c9b4] rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-primary"
                      placeholder="예: 닭가슴살 샐러드"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-outline">분류 선택</label>
                      <select 
                        value={customFoodCategory}
                        onChange={(e) => setCustomFoodCategory(e.target.value as any)}
                        className="w-full bg-[#faf7ef] border border-[#c4c9b4] rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-primary h-[42px]"
                      >
                        <option value="밥류">밥류</option>
                        <option value="국/찌개">국/찌개</option>
                        <option value="반찬">반찬</option>
                        <option value="디저트">디저트</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-outline">에너지 (kcal)</label>
                      <input 
                        type="number" 
                        value={customFoodCal}
                        onChange={(e) => setCustomFoodCal(e.target.value)}
                        className="w-full bg-[#faf7ef] border border-[#c4c9b4] rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none text-center"
                        placeholder="예: 180"
                      />
                    </div>
                  </div>

                  <p className="text-[10px] text-outline italic">
                    * 나만의 식품은 간편 등록 시 영양소(단백질/탄수화물/지방) 함량이 칼로리 기반 자동 추정치로 적용됩니다.
                  </p>

                  <div className="pt-2 flex gap-2">
                    <button 
                      type="button"
                      onClick={() => setShowAddCustomModal(false)}
                      className="flex-1 bg-[#eeefe2] text-[#444939] py-3 rounded-xl font-bold text-sm transition-transform active:scale-95"
                    >
                      취소
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-[#4f6f00] transition-transform active:scale-95 shadow-xs"
                    >
                      식품 추가하기
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* FOOD DETAIL POPUP DETAILS MODAL */}
        <AnimatePresence>
          {selectedFoodDetail && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-5">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-xl border border-[#eeefe2]/80 space-y-4"
              >
                <div className="flex justify-between items-center pb-2.5 border-b border-[#eeefe2]">
                  <h3 className="font-extrabold text-base text-primary flex items-center gap-1.5 leading-tight">
                    <Info className="w-4 h-4 text-primary fill-primary-container" />
                    식품성분 정보카드
                  </h3>
                  <button 
                    onClick={() => setSelectedFoodDetail(null)}
                    className="p-1 rounded-full hover:bg-[#faf7ef]"
                  >
                    <X className="w-5 h-5 text-outline" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-outline-dark uppercase bg-[#eeefe2] px-2 py-0.5 rounded-full inline-block mb-1">
                      씨마스 급식식자재
                    </span>
                    <h4 className="text-xl font-extrabold text-on-background leading-normal">
                      {selectedFoodDetail.name}
                    </h4>
                  </div>

                  {selectedFoodDetail.description ? (
                    <p className="text-xs text-on-surface-variant leading-relaxed bg-[#faf7ef] p-3.5 rounded-2xl border border-[#eeefe2]">
                      {selectedFoodDetail.description}
                    </p>
                  ) : (
                    <div className="space-y-3.5 bg-[#faf7ef] p-4 rounded-2xl border border-[#eeefe2]/60">
                      
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs font-bold text-outline">총 열량</span>
                        <span className="font-extrabold text-lg text-primary font-mono">{selectedFoodDetail.calories} kcal</span>
                      </div>

                      <div className="border-t border-[#eeefe2] pt-2.5 space-y-2">
                        <div className="flex justify-between text-xs text-on-surface">
                          <span>단백질 (Protein)</span>
                          <span className="font-bold font-mono">{selectedFoodDetail.protein ?? 6}g</span>
                        </div>
                        <div className="flex justify-between text-xs text-on-surface">
                          <span>탄수화물 (Carbs)</span>
                          <span className="font-bold font-mono">{selectedFoodDetail.carbs ?? 20}g</span>
                        </div>
                        <div className="flex justify-between text-xs text-on-surface">
                          <span>지방 (Fat)</span>
                          <span className="font-bold font-mono">{selectedFoodDetail.fat ?? 3}g</span>
                        </div>
                      </div>

                    </div>
                  )}

                  {selectedFoodDetail.allergens && selectedFoodDetail.allergens.length > 0 && (
                    <div className="pt-1.5 space-y-1.5">
                      <p className="text-[10px] font-bold text-outline">⚠️ 포함된 알레르기 물질:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedFoodDetail.allergens.map((alg) => {
                          const isWarning = isUserAllergicTo(alg);
                          return (
                            <span 
                              key={alg} 
                              className={`text-[10px] font-bold px-2 py-1 rounded-md ${
                                isWarning 
                                  ? "bg-[#ffdad6] text-[#93000a] border border-[#ba1a1a]/30 animate-pulse" 
                                  : "bg-[#e3e3d7]/60 text-[#444939]"
                              }`}
                            >
                              {alg} {isWarning && "⚠️ 내 경고"}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex gap-2">
                    <button 
                      onClick={() => setSelectedFoodDetail(null)}
                      className="w-full bg-primary text-white py-3 rounded-xl font-bold text-xs hover:bg-[#4f6f00] transition-transform active:scale-95"
                    >
                      확인 완료
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
