import type { Decoration } from "../types";

export const decorations: Decoration[] = [
  {
    id: "deco-1",
    name: "彩色串灯",
    emoji: "✨",
    cost: 100,
    customerRateBonus: 0.1,
    priceBonus: 0.02,
    description: "温暖的灯光吸引更多顾客驻足",
    category: "lighting",
  },
  {
    id: "deco-2",
    name: "霓虹招牌",
    emoji: "💡",
    cost: 300,
    customerRateBonus: 0.15,
    priceBonus: 0.03,
    description: "醒目的霓虹灯让你的摊位脱颖而出",
    category: "lighting",
  },
  {
    id: "deco-3",
    name: "展示货架",
    emoji: "🗄️",
    cost: 200,
    customerRateBonus: 0.05,
    priceBonus: 0.08,
    description: "整洁的陈列让商品看起来更有价值",
    category: "display",
  },
  {
    id: "deco-4",
    name: "玻璃展柜",
    emoji: "🪟",
    cost: 500,
    customerRateBonus: 0.08,
    priceBonus: 0.15,
    description: "高端展柜提升商品档次，顾客愿意出更高价",
    category: "display",
  },
  {
    id: "deco-5",
    name: "手写价格牌",
    emoji: "🪧",
    cost: 50,
    customerRateBonus: 0.05,
    priceBonus: 0.01,
    description: "亲切的手写风格让顾客感到温暖",
    category: "sign",
  },
  {
    id: "deco-6",
    name: "LED电子屏",
    emoji: "📺",
    cost: 600,
    customerRateBonus: 0.2,
    priceBonus: 0.05,
    description: "滚动播放特价信息，吸引路过的顾客",
    category: "sign",
  },
  {
    id: "deco-7",
    name: "背景音乐",
    emoji: "🎵",
    cost: 150,
    customerRateBonus: 0.08,
    priceBonus: 0.03,
    description: "轻松的音乐营造舒适的购物氛围",
    category: "atmosphere",
  },
  {
    id: "deco-8",
    name: "香薰装置",
    emoji: "🕯️",
    cost: 250,
    customerRateBonus: 0.12,
    priceBonus: 0.04,
    description: "宜人的香气让顾客愿意停留更久",
    category: "atmosphere",
  },
  {
    id: "deco-9",
    name: "绿植装饰",
    emoji: "🪴",
    cost: 120,
    customerRateBonus: 0.06,
    priceBonus: 0.02,
    description: "清新的植物为摊位增添生机",
    category: "atmosphere",
  },
  {
    id: "deco-10",
    name: "复古地毯",
    emoji: "🟫",
    cost: 400,
    customerRateBonus: 0.1,
    priceBonus: 0.1,
    description: "独特的地毯打造个性摊位风格",
    category: "atmosphere",
  },
];

export const getDecorationById = (id: string): Decoration | undefined => {
  return decorations.find((d) => d.id === id);
};

export const getDecorationsByCategory = (
  category: Decoration["category"],
): Decoration[] => {
  return decorations.filter((d) => d.category === category);
};
