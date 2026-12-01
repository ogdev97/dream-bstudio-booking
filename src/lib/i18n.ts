import { enGB, zhCN } from "date-fns/locale";
import { formatStudio, studioNoon, type StudioDate } from "./dates";

/** Languages the app speaks. Chinese is Simplified, as used in Malaysia. */
export const LOCALES = ["en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "lang";

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);

/** Pick a locale from an Accept-Language header: Chinese if it is preferred, else English. */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale {
  const first = header?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("zh") ? "zh" : DEFAULT_LOCALE;
}

const en = {
  lang: { switchTo: "中文", switchLabel: "切换到中文" },
  visit: {
    title: "Studio visit",
    duration: "1 hour",
    openDaily: (from: string, to: string) => `Open daily ${from} to ${to}`,
    timezone: "Malaysia time (GMT+8)",
  },
  calendar: {
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    prevMonth: "Previous month",
    nextMonth: "Next month",
    hasOpenTimes: "has open times",
  },
  home: {
    heading: "Select a date & time",
    window: "Book from tomorrow up to 30 days ahead.",
    noTimes: "No times left on this day. Please pick another.",
    fullyBooked: "We're fully booked for the next 30 days. New times open every day, so please check back soon.",
    pickDay: "Pick a highlighted day to see open times.",
  },
  book: {
    unavailableTitle: "That time isn't available",
    unavailableBody: "It may have just been booked. Please pick another time.",
    backToCalendar: "Back to calendar",
    changeTime: "‹ Change time",
    timeRange: (from: string, to: string) => `${from} to ${to}`,
    detailsHeading: "Enter your details",
  },
  form: {
    name: "Name",
    namePlaceholder: "Your name",
    phone: "Phone number",
    instagram: "Instagram username",
    submit: "Confirm booking",
    submitting: "Booking…",
    chooseAnother: "Choose another time",
  },
  formErrors: {
    nameRequired: "Please enter your name.",
    nameTooLong: "That name is too long.",
    phoneInvalid: "Enter a Malaysian phone number, e.g. 012-345 6789.",
    instagramInvalid: "Enter your Instagram username, e.g. @dreamb.studio.",
    slotUnavailable: "That time isn't available. Please pick another.",
    outsideWindow: "Bookings open from tomorrow up to 30 days ahead.",
    slotTaken: "Sorry, that time was just taken. Please pick another.",
    dayFull: "Sorry, that day is now fully booked. Please pick another day.",
    saveFailed: "Something went wrong saving your booking. Please try again.",
  },
  booking: {
    cancelled: "This booking was cancelled",
    booked: "You're booked!",
    seeYou: (studio: string, name: string) => `See you at ${studio}, ${name}.`,
    date: "Date",
    time: "Time",
    timeValue: (from: string, to: string) => `${from} to ${to} (Malaysia time)`,
    name: "Name",
    phone: "Phone",
    instagram: "Instagram",
    reference: "Reference",
    addToCalendar: "Add to calendar",
    changeNote: (studio: string) => `Need to change or cancel? Message ${studio} on Instagram with your reference.`,
    another: "Make another booking",
  },
  notFound: {
    title: "We couldn't find that page",
    body: "The link may be mistyped, or the booking may no longer exist.",
    cta: "Book a visit",
  },
  login: {
    eyebrow: "Admin",
    heading: "Sign in with your user key",
    key: "User key",
    submit: "Sign in",
    submitting: "Signing in…",
    tooMany: "Too many wrong keys. Please wait 10 minutes and try again.",
    notSetUp: "Admin sign-in isn't set up yet: ADMIN_KEY_HASH is missing on the server.",
    invalid: "That key isn't valid.",
  },
  adminNav: { day: "Day view", calendar: "Calendar", signOut: "Sign out" },
  day: {
    today: "Today",
    visitsBooked: (n: number, max: number) => `${n} of ${max} visits booked`,
    dayFull: "Full: the day no longer takes bookings",
    prev: "‹ Prev",
    next: "Next ›",
    goToDate: "Go to date",
    go: "Go",
    free: "Free",
    closed: "Closed",
    full: "Full",
    status: { confirmed: "Booked", arrived: "Arrived", no_show: "No-show", cancelled: "Cancelled" },
    arrived: "Arrived",
    noShow: "No-show",
    undo: "Undo",
    cancel: "Cancel",
    confirmCancel: (name: string, time: string) => `Cancel ${name}'s booking at ${time}? The hour opens up for others.`,
    cancelledHeading: "Cancelled",
    restore: "Restore",
    whatsapp: "WhatsApp",
    closeHour: "Close hour",
    reopenHour: "Reopen",
    dayClosedNote: "This whole day is closed. Reopen it from the Calendar tab.",
  },
  adminCal: {
    legendOpen: "open for booking",
    legendBookings: "has bookings",
    legendClosed: "closed or full",
    legendNotBookable: "past or beyond 30 days",
    legendSomeHours: "some hours closed",
    closed: "Closed",
    full: "Full",
    hint: "Click a day to close it or single hours. Double-click a day to open its day view.",
    bookings: (n: number) => `${n} ${n === 1 ? "booking" : "bookings"}`,
    openDayView: "open day view",
    reopenDay: "Reopen this day",
    closeDay: "Close the whole day",
    keepsBookings: "Closing a day keeps existing bookings. Cancel them in the day view.",
    confirmClose: (n: number, date: string) =>
      `${date} has ${n} ${n === 1 ? "booking" : "bookings"}. Close the day anyway? The ${n === 1 ? "booking stays" : "bookings stay"}; cancel ${n === 1 ? "it" : "them"} in the day view if needed.`,
    fullNote: (max: number) => `This day has ${max} bookings, so customers can't book it any more.`,
    hours: "Hours",
    closedReopen: "Closed · reopen",
    openClose: "Open · close",
  },
};

export type Dict = typeof en;

const zh: Dict = {
  lang: { switchTo: "English", switchLabel: "Switch to English" },
  visit: {
    title: "到店参观",
    duration: "1 小时",
    openDaily: (from, to) => `每天 ${from} 至 ${to} 营业`,
    timezone: "马来西亚时间 (GMT+8)",
  },
  calendar: {
    weekdays: ["一", "二", "三", "四", "五", "六", "日"],
    prevMonth: "上个月",
    nextMonth: "下个月",
    hasOpenTimes: "可预约",
  },
  home: {
    heading: "选择日期和时间",
    window: "可预约明天起 30 天内的时间。",
    noTimes: "这天已没有空档，请选择其他日期。",
    fullyBooked: "未来 30 天已全部约满。每天都会开放新的时段，请稍后再来看看。",
    pickDay: "请选择一个蓝色日期查看可预约时间。",
  },
  book: {
    unavailableTitle: "这个时间无法预约",
    unavailableBody: "可能刚被别人预约了，请选择其他时间。",
    backToCalendar: "返回日历",
    changeTime: "‹ 更改时间",
    timeRange: (from, to) => `${from} 至 ${to}`,
    detailsHeading: "填写您的资料",
  },
  form: {
    name: "姓名",
    namePlaceholder: "您的姓名",
    phone: "电话号码",
    instagram: "Instagram 用户名",
    submit: "确认预约",
    submitting: "正在预约…",
    chooseAnother: "选择其他时间",
  },
  formErrors: {
    nameRequired: "请输入您的姓名。",
    nameTooLong: "姓名太长了。",
    phoneInvalid: "请输入马来西亚电话号码，例如 012-345 6789。",
    instagramInvalid: "请输入您的 Instagram 用户名，例如 @dreamb.studio。",
    slotUnavailable: "这个时间无法预约，请选择其他时间。",
    outsideWindow: "只能预约明天起 30 天内的时间。",
    slotTaken: "抱歉，这个时间刚被预约了，请选择其他时间。",
    dayFull: "抱歉，这天已经约满，请选择其他日期。",
    saveFailed: "保存预约时出错，请再试一次。",
  },
  booking: {
    cancelled: "此预约已取消",
    booked: "预约成功！",
    seeYou: (studio, name) => `${name}，${studio} 期待您的光临。`,
    date: "日期",
    time: "时间",
    timeValue: (from, to) => `${from} 至 ${to}（马来西亚时间）`,
    name: "姓名",
    phone: "电话",
    instagram: "Instagram",
    reference: "预约编号",
    addToCalendar: "加入日历",
    changeNote: (studio) => `需要更改或取消？请在 Instagram 私信 ${studio}，并附上预约编号。`,
    another: "再预约一次",
  },
  notFound: {
    title: "找不到这个页面",
    body: "链接可能有误，或该预约已不存在。",
    cta: "预约参观",
  },
  login: {
    eyebrow: "管理后台",
    heading: "使用用户密钥登录",
    key: "用户密钥",
    submit: "登录",
    submitting: "正在登录…",
    tooMany: "密钥错误次数太多，请等 10 分钟后再试。",
    notSetUp: "管理后台尚未设置：服务器缺少 ADMIN_KEY_HASH。",
    invalid: "密钥无效。",
  },
  adminNav: { day: "每日视图", calendar: "日历", signOut: "退出登录" },
  day: {
    today: "今天",
    visitsBooked: (n, max) => `已预约 ${n}/${max} 位`,
    dayFull: "已满：这天不再接受预约",
    prev: "‹ 前一天",
    next: "后一天 ›",
    goToDate: "跳转到日期",
    go: "前往",
    free: "空闲",
    closed: "已关闭",
    full: "已满",
    status: { confirmed: "已预约", arrived: "已到店", no_show: "未到店", cancelled: "已取消" },
    arrived: "已到店",
    noShow: "未到店",
    undo: "撤销",
    cancel: "取消预约",
    confirmCancel: (name, time) => `确定取消 ${name} 在 ${time} 的预约吗？该时段将重新开放给其他人。`,
    cancelledHeading: "已取消",
    restore: "恢复",
    whatsapp: "WhatsApp",
    closeHour: "关闭时段",
    reopenHour: "重新开放",
    dayClosedNote: "这天已全天关闭，请到“日历”页面重新开放。",
  },
  adminCal: {
    legendOpen: "可预约",
    legendBookings: "已有预约",
    legendClosed: "已关闭或已满",
    legendNotBookable: "已过或超过 30 天",
    legendSomeHours: "部分时段关闭",
    closed: "关闭",
    full: "已满",
    hint: "单击日期可关闭整天或单个时段。双击日期可打开当天的每日视图。",
    bookings: (n) => `${n} 个预约`,
    openDayView: "打开每日视图",
    reopenDay: "重新开放这天",
    closeDay: "关闭整天",
    keepsBookings: "关闭这天不会删除已有预约，如需取消请到每日视图操作。",
    confirmClose: (n, date) => `${date} 已有 ${n} 个预约。仍要关闭这天吗？已有预约会保留，如需取消请到每日视图操作。`,
    fullNote: (max) => `这天已有 ${max} 个预约，顾客无法再预约。`,
    hours: "时段",
    closedReopen: "已关闭 · 重新开放",
    openClose: "开放 · 关闭",
  },
};

export const dictionaries: Record<Locale, Dict> = { en, zh };
export const getDictionary = (locale: Locale): Dict => dictionaries[locale];

const PATTERNS = {
  long: { en: "EEEE, d MMMM yyyy", zh: "yyyy年M月d日 EEEE" },
  dayMonth: { en: "EEEE, d MMMM", zh: "M月d日 EEEE" },
  short: { en: "d MMM", zh: "M月d日" },
  month: { en: "MMMM yyyy", zh: "yyyy年M月" },
} as const;

export type DateStyle = keyof typeof PATTERNS;

/** Format a UTC instant in Malaysia time in the given language. */
export function formatInstant(locale: Locale, d: Date, style: DateStyle): string {
  return formatStudio(d, PATTERNS[style][locale], { locale: locale === "zh" ? zhCN : enGB });
}

/** Format a studio date ("YYYY-MM-DD") in the given language. */
export function formatDay(locale: Locale, date: StudioDate, style: DateStyle): string {
  return formatInstant(locale, studioNoon(date), style);
}
