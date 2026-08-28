export type TaskType = "pickup" | "delivery";
export type TaskStatus = "pending" | "completed" | "awaiting-hub";

export interface Task {
  id: string;
  type: TaskType;
  product: string;
  sku: string;
  buyer: string;
  phone: string;
  address: string;
  orderId: string;
  scheduled: string;
  priority: "high" | "routine";
  status: TaskStatus;
  note?: string;
  conditionGrade?: string;
  queued?: boolean;
  completedAt?: string;
}

export interface HubItem {
  id: string;
  product: string;
  agent: string;
  suggestedGrade: string;
  finalGrade?: string;
  sealCode?: string;
  bin?: string;
  status: "incoming" | "sealed" | "flagged";
  flagReason?: string;
  photos: string[];
  arrivedAt: string;
}

export interface Bin {
  code: string;
  capacity: number;
  used: number;
  category: string;
}

export interface Alert {
  id: string;
  icon: "task" | "flag" | "payout" | "check";
  message: string;
  time: string;
  read: boolean;
}

export const initialTasks: Task[] = [
  {
    id: "t1",
    type: "pickup",
    product: "Boat Airdopes 141 (Black)",
    sku: "BT-141-BLK",
    buyer: "Sarah Jenkins",
    phone: "+91 98765 43210",
    address: "42 Highland View, Andheri West, Mumbai 400058",
    orderId: "OD-88XJ-22",
    scheduled: "09:30",
    priority: "high",
    status: "pending",
    note: "Buyer reported: box damaged",
  },
  {
    id: "t2",
    type: "delivery",
    product: "Mi Smart Band 6",
    sku: "MI-SB6-BLK",
    buyer: "Rahul Mehra",
    phone: "+91 91234 56789",
    address: "12-A Palm Grove, Bandra East, Mumbai 400051",
    orderId: "OD-12TR-99",
    scheduled: "10:15",
    priority: "routine",
    status: "pending",
  },
  {
    id: "t3",
    type: "pickup",
    product: "Levi's 511 Slim Jeans (32)",
    sku: "LV-511-32",
    buyer: "Priya Shah",
    phone: "+91 90000 11122",
    address: "8/2 Sun Residency, Vile Parle West, Mumbai 400056",
    orderId: "OD-44QP-08",
    scheduled: "11:00",
    priority: "routine",
    status: "pending",
  },
  {
    id: "t4",
    type: "delivery",
    product: "Sony WH-CH520 Headphones",
    sku: "SN-CH520",
    buyer: "Arjun Kapoor",
    phone: "+91 98111 22233",
    address: "Flat 302, Sea Breeze, Juhu, Mumbai 400049",
    orderId: "OD-77LM-14",
    scheduled: "12:30",
    priority: "high",
    status: "pending",
  },
  {
    id: "t5",
    type: "pickup",
    product: "Prestige Iris Mixer Grinder",
    sku: "PR-IRIS-750",
    buyer: "Neha Iyer",
    phone: "+91 90876 54321",
    address: "204 Green Acres, Powai, Mumbai 400076",
    orderId: "OD-33ZK-51",
    scheduled: "14:00",
    priority: "routine",
    status: "pending",
    queued: true,
  },
  {
    id: "t6",
    type: "delivery",
    product: "Puma Softride Sneakers (9)",
    sku: "PM-SR-9",
    buyer: "Vikram Rao",
    phone: "+91 99887 66554",
    address: "17 Rose Villa, Chembur, Mumbai 400071",
    orderId: "OD-55YB-77",
    scheduled: "15:45",
    priority: "routine",
    status: "pending",
  },
];

const stockPhotos = [
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400",
  "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=400",
  "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400",
];

export const initialHubItems: HubItem[] = [
  {
    id: "h1",
    product: "OnePlus Bullets Wireless Z2",
    agent: "Ravi K.",
    suggestedGrade: "Used–Good",
    status: "incoming",
    photos: stockPhotos,
    arrivedAt: "8m ago",
  },
  {
    id: "h2",
    product: "Kindle Paperwhite (11th Gen)",
    agent: "Meera S.",
    suggestedGrade: "Like New",
    status: "incoming",
    photos: stockPhotos,
    arrivedAt: "22m ago",
  },
  {
    id: "h3",
    product: "Fastrack Reflex 3.0",
    agent: "Amit D.",
    suggestedGrade: "Sealed/Unused",
    status: "incoming",
    photos: stockPhotos,
    arrivedAt: "1h ago",
  },
  {
    id: "h4",
    product: "Philips Trimmer BT3102",
    agent: "Ravi K.",
    suggestedGrade: "Used–Damaged",
    status: "flagged",
    flagReason: "Serial number does not match order record.",
    photos: stockPhotos,
    arrivedAt: "3h ago",
  },
];

export const initialBins: Bin[] = [
  { code: "A-01", capacity: 20, used: 15, category: "Electronics" },
  { code: "A-02", capacity: 20, used: 8, category: "Electronics" },
  { code: "A-03", capacity: 20, used: 20, category: "Electronics" },
  { code: "B-01", capacity: 30, used: 12, category: "Apparel" },
  { code: "B-02", capacity: 30, used: 4, category: "Apparel" },
  { code: "C-01", capacity: 15, used: 6, category: "Home" },
  { code: "C-02", capacity: 15, used: 0, category: "Home" },
  { code: "D-01", capacity: 10, used: 3, category: "Flagged" },
];

export const initialAlerts: Alert[] = [
  {
    id: "a1",
    icon: "task",
    message: "New pickup assigned: OD-88XJ-22",
    time: "12m ago",
    read: false,
  },
  {
    id: "a2",
    icon: "flag",
    message: "Item flagged at North-West Hub",
    time: "34m ago",
    read: false,
  },
  {
    id: "a3",
    icon: "check",
    message: "Buyer confirmed receipt of OD-77LM-14",
    time: "1h ago",
    read: false,
  },
  {
    id: "a4",
    icon: "payout",
    message: "Weekly payout of ₹4,200 processed",
    time: "3h ago",
    read: true,
  },
  { id: "a5", icon: "task", message: "6 tasks scheduled for today", time: "6h ago", read: true },
  {
    id: "a6",
    icon: "check",
    message: "Hub verified 4 items overnight",
    time: "12h ago",
    read: true,
  },
];

export const conditionGrades = [
  "Sealed/Unused",
  "Like New",
  "Used–Good",
  "Used–Damaged",
  "Wrong Item",
  "Missing Accessories",
];

export const evidenceSteps = [
  { key: "front", label: "Front of product" },
  { key: "back", label: "Back of product" },
  { key: "serial", label: "Serial / label close-up" },
  { key: "packaging", label: "Packaging / box" },
  { key: "video", label: "Video walkthrough" },
] as const;

export function generateSealCode(): string {
  const rand = (n: number) =>
    Math.floor(Math.random() * n)
      .toString()
      .padStart(2, "0");
  return `SEAL-${rand(90)}-${rand(90)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;
}
