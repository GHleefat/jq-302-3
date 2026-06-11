import type { OnlinePlatform } from "../types";

export const onlinePlatforms: OnlinePlatform[] = [
  {
    id: "platform-1",
    name: "闲鱼",
    emoji: "🐟",
    postingFee: 0,
    durationHours: 5,
    customerRateBonus: 0.3,
    priceBonus: 0.05,
    description: "国内最大的二手交易平台，流量巨大",
    audience: "全年龄段，普通消费者",
  },
  {
    id: "platform-2",
    name: "转转",
    emoji: "🔄",
    postingFee: 5,
    durationHours: 5,
    customerRateBonus: 0.25,
    priceBonus: 0.08,
    description: "3C数码和图书为主的二手平台",
    audience: "年轻人，数码爱好者",
  },
  {
    id: "platform-3",
    name: "小红书",
    emoji: "📕",
    postingFee: 10,
    durationHours: 8,
    customerRateBonus: 0.4,
    priceBonus: 0.15,
    description: "种草社区，女性用户居多，溢价能力强",
    audience: "年轻女性，时尚达人",
  },
  {
    id: "platform-4",
    name: "抖音",
    emoji: "🎵",
    postingFee: 20,
    durationHours: 3,
    customerRateBonus: 0.5,
    priceBonus: 0.1,
    description: "短视频平台，曝光速度快但时效性短",
    audience: "全年龄段，短视频用户",
  },
  {
    id: "platform-5",
    name: "豆瓣小组",
    emoji: "🌰",
    postingFee: 0,
    durationHours: 10,
    customerRateBonus: 0.15,
    priceBonus: 0.12,
    description: "兴趣小组，精准受众，成交率高",
    audience: "特定兴趣爱好者",
  },
  {
    id: "platform-6",
    name: "孔夫子旧书网",
    emoji: "📖",
    postingFee: 2,
    durationHours: 15,
    customerRateBonus: 0.2,
    priceBonus: 0.2,
    description: "古旧书籍和收藏品专业平台",
    audience: "藏书爱好者，收藏家",
  },
];

export const getPlatformById = (id: string): OnlinePlatform | undefined => {
  return onlinePlatforms.find((p) => p.id === id);
};
