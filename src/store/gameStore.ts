import { create } from "zustand";
import type {
  GameState,
  Item,
  TradeRecord,
  Notification,
  NotificationType,
  ActivePosting,
} from "../types";
import { initialItems } from "../data/items";
import { getStallByLevel, stallLevels } from "../data/stalls";
import { getDecorationById } from "../data/decorations";
import { getPlatformById } from "../data/onlinePlatforms";
import {
  generateCustomer,
  calculateInitialOffer,
  generateCustomerMessage,
  generateCounterOffer,
  pickRandomItem,
  getDecorationBonus,
  getOnlinePostingBonus,
} from "../utils/gameLogic";

interface GameActions {
  acceptOffer: () => void;
  rejectOffer: () => void;
  makeCounterOffer: (price: number) => void;
  upgradeStall: () => void;
  spawnCustomer: () => void;
  resetGame: () => void;
  setCounterOfferPrice: (price: number) => void;
  toggleCounterOffer: () => void;
  updateItemPrice: (itemId: string, newPrice: number) => void;
  addNotification: (
    type: NotificationType,
    title: string,
    message: string,
  ) => void;
  removeNotification: (id: string) => void;
  buyDecoration: (decorationId: string) => void;
  postItemOnline: (platformId: string, itemId: string) => void;
  removeExpiredPostings: () => void;
  collectRent: () => void;
}

type GameStore = GameState & GameActions;

const initialState: GameState = {
  money: 200,
  stallLevel: 1,
  items: [...initialItems],
  tradeHistory: [],
  currentCustomer: null,
  currentItem: null,
  currentOffer: 0,
  bargainingRound: 0,
  isNegotiating: false,
  customerMessage: "",
  showCounterOffer: false,
  counterOfferPrice: 0,
  notifications: [],
  ownedDecorations: [],
  activePostings: [],
  totalTrades: 0,
  lastRentCollection: Date.now(),
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  addNotification: (type: NotificationType, title: string, message: string) => {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const notification: Notification = { id, type, title, message };
    set((state) => ({
      notifications: [...state.notifications, notification],
    }));

    setTimeout(() => {
      get().removeNotification(id);
    }, 3500);
  },

  removeNotification: (id: string) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  updateItemPrice: (itemId: string, newPrice: number) => {
    if (newPrice <= 0) return;

    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId ? { ...item, listPrice: newPrice } : item,
      ),
    }));

    const item = get().items.find((i) => i.id === itemId);
    if (item) {
      get().addNotification(
        "success",
        "标价已更新",
        `${item.name} 的新标价为 ¥${newPrice}`,
      );
    }
  },

  spawnCustomer: () => {
    const state = get();
    if (state.isNegotiating) return;

    const item = pickRandomItem(state.items);
    if (!item) return;

    const stall = getStallByLevel(state.stallLevel);
    const decoBonus = getDecorationBonus(state.ownedDecorations);
    const postingBonus = getOnlinePostingBonus(state.activePostings, item.id);
    const totalPriceBonus =
      stall.priceBonus + decoBonus.priceBonus + postingBonus.priceBonus;

    const customer = generateCustomer(item.listPrice, totalPriceBonus);
    const initialOffer = calculateInitialOffer(customer, item);
    const message = generateCustomerMessage(
      customer,
      item,
      initialOffer,
      1,
      true,
    );
    const priceMessage = generateCustomerMessage(
      customer,
      item,
      initialOffer,
      1,
      false,
    );

    set({
      currentCustomer: customer,
      currentItem: item,
      currentOffer: initialOffer,
      bargainingRound: 1,
      isNegotiating: true,
      customerMessage: `${message} ${priceMessage}`,
      showCounterOffer: false,
      counterOfferPrice: item.listPrice,
    });
  },

  acceptOffer: () => {
    const state = get();
    if (!state.currentCustomer || !state.currentItem) return;

    const profit = state.currentOffer - state.currentItem.costPrice;
    const soldItemId = state.currentItem.id;

    const record: TradeRecord = {
      id: `trade-${Date.now()}`,
      itemId: soldItemId,
      itemName: state.currentItem.name,
      salePrice: state.currentOffer,
      profit,
      customerName: state.currentCustomer.name,
      customerEmoji: state.currentCustomer.emoji,
      timestamp: Date.now(),
    };

    set((state) => ({
      money: state.money + state.currentOffer,
      items: state.items.map((item) =>
        item.id === soldItemId ? { ...item, isSold: true } : item,
      ),
      tradeHistory: [record, ...state.tradeHistory],
      currentCustomer: null,
      currentItem: null,
      currentOffer: 0,
      bargainingRound: 0,
      isNegotiating: false,
      customerMessage: "",
      showCounterOffer: false,
      totalTrades: state.totalTrades + 1,
      activePostings: state.activePostings.filter(
        (p) => p.itemId !== soldItemId,
      ),
    }));

    get().addNotification(
      "success",
      "🎉 交易成功！",
      `${state.currentItem.name} 以 ¥${state.currentOffer} 售出，利润 ¥${profit}${profit >= 0 ? " (+)" : " (-"}${Math.round((profit / state.currentItem.costPrice) * 100)}%)`,
    );
  },

  rejectOffer: () => {
    const state = get();
    const itemName = state.currentItem?.name;
    const customerName = state.currentCustomer?.name;

    set({
      currentCustomer: null,
      currentItem: null,
      currentOffer: 0,
      bargainingRound: 0,
      isNegotiating: false,
      customerMessage: "",
      showCounterOffer: false,
    });

    if (itemName && customerName) {
      get().addNotification(
        "info",
        "生意没谈成",
        `${customerName}没有买下${itemName}，再等等其他顾客吧`,
      );
    }
  },

  makeCounterOffer: (price: number) => {
    const state = get();
    if (!state.currentCustomer || !state.currentItem) return;

    const result = generateCounterOffer(
      state.currentCustomer,
      state.currentItem,
      price,
      state.currentOffer,
      state.bargainingRound + 1,
    );

    if (result.accepted) {
      const profit = price - state.currentItem.costPrice;
      const soldItemId = state.currentItem.id;
      const record: TradeRecord = {
        id: `trade-${Date.now()}`,
        itemId: soldItemId,
        itemName: state.currentItem.name,
        salePrice: price,
        profit,
        customerName: state.currentCustomer.name,
        customerEmoji: state.currentCustomer.emoji,
        timestamp: Date.now(),
      };

      set((state) => ({
        money: state.money + price,
        items: state.items.map((item) =>
          item.id === soldItemId ? { ...item, isSold: true } : item,
        ),
        tradeHistory: [record, ...state.tradeHistory],
        currentCustomer: null,
        currentItem: null,
        currentOffer: 0,
        bargainingRound: 0,
        isNegotiating: false,
        customerMessage: "成交！",
        showCounterOffer: false,
        totalTrades: state.totalTrades + 1,
        activePostings: state.activePostings.filter(
          (p) => p.itemId !== soldItemId,
        ),
      }));

      get().addNotification(
        "success",
        "🎉 交易成功！",
        `${state.currentItem.name} 以 ¥${price} 售出，利润 ¥${profit}${profit >= 0 ? " (+)" : " (-"}${Math.round((profit / state.currentItem.costPrice) * 100)}%)`,
      );
    } else if (result.left) {
      const itemName = state.currentItem.name;
      const customerName = state.currentCustomer.name;

      set((state) => ({
        currentCustomer: null,
        currentItem: null,
        currentOffer: 0,
        bargainingRound: 0,
        isNegotiating: false,
        customerMessage: "顾客摇了摇头，走了...",
        showCounterOffer: false,
      }));

      get().addNotification(
        "warning",
        "顾客走了 😔",
        `${customerName}觉得价格不合适，没有买下${itemName}`,
      );

      setTimeout(() => {
        set({ customerMessage: "" });
      }, 2000);
    } else {
      const newRound = state.bargainingRound + 1;
      const message = generateCustomerMessage(
        state.currentCustomer,
        state.currentItem,
        result.newOffer,
        newRound,
        false,
      );

      set({
        currentOffer: result.newOffer,
        bargainingRound: newRound,
        customerMessage: message,
        showCounterOffer: false,
        counterOfferPrice: state.currentItem.listPrice,
      });
    }
  },

  upgradeStall: () => {
    const state = get();
    const nextLevel = state.stallLevel + 1;
    const nextStall = stallLevels.find((s) => s.level === nextLevel);

    if (!nextStall) {
      get().addNotification(
        "info",
        "已达最高级",
        "你的摊位已经是VIP专属区啦！",
      );
      return;
    }

    if (state.money < nextStall.cost) {
      get().addNotification(
        "error",
        "资金不足",
        `还差 ¥${nextStall.cost - state.money} 才能升级到${nextStall.name}`,
      );
      return;
    }

    set((state) => ({
      money: state.money - nextStall.cost,
      stallLevel: nextLevel,
    }));

    get().addNotification(
      "success",
      "🎊 摊位升级成功！",
      `恭喜升级到${nextStall.name}！客流+${Math.round(nextStall.customerRateBonus * 100)}%，售价+${Math.round(nextStall.priceBonus * 100)}%`,
    );
  },

  resetGame: () => {
    set({ ...initialState, items: [...initialItems] });
  },

  setCounterOfferPrice: (price: number) => {
    set({ counterOfferPrice: price });
  },

  toggleCounterOffer: () => {
    set((state) => ({ showCounterOffer: !state.showCounterOffer }));
  },

  buyDecoration: (decorationId: string) => {
    const state = get();
    const decoration = getDecorationById(decorationId);

    if (!decoration) return;

    if (state.ownedDecorations.includes(decorationId)) {
      get().addNotification("info", "已拥有", `你已经购买了${decoration.name}`);
      return;
    }

    if (state.money < decoration.cost) {
      get().addNotification(
        "error",
        "资金不足",
        `还差 ¥${decoration.cost - state.money} 才能购买${decoration.name}`,
      );
      return;
    }

    set((state) => ({
      money: state.money - decoration.cost,
      ownedDecorations: [...state.ownedDecorations, decorationId],
    }));

    get().addNotification(
      "success",
      "🎨 装饰购买成功！",
      `${decoration.name}已安装！客流+${Math.round(decoration.customerRateBonus * 100)}%，售价+${Math.round(decoration.priceBonus * 100)}%`,
    );
  },

  postItemOnline: (platformId: string, itemId: string) => {
    const state = get();
    const platform = getPlatformById(platformId);
    const item = state.items.find((i) => i.id === itemId);

    if (!platform || !item || item.isSold) return;

    const existingPosting = state.activePostings.find(
      (p) => p.platformId === platformId && p.itemId === itemId,
    );

    if (existingPosting) {
      get().addNotification(
        "info",
        "已发布",
        `${item.name}已经在${platform.name}上发布过了`,
      );
      return;
    }

    if (state.money < platform.postingFee) {
      get().addNotification(
        "error",
        "资金不足",
        `还差 ¥${platform.postingFee - state.money} 才能在${platform.name}发布`,
      );
      return;
    }

    const now = Date.now();
    const durationMs = platform.durationHours * 60 * 1000;
    const posting: ActivePosting = {
      id: `posting-${now}-${Math.random().toString(36).substr(2, 9)}`,
      platformId,
      itemId,
      itemName: item.name,
      startTime: now,
      endTime: now + durationMs,
    };

    set((state) => ({
      money: state.money - platform.postingFee,
      activePostings: [...state.activePostings, posting],
    }));

    get().addNotification(
      "success",
      `📱 ${platform.name}发布成功！`,
      `${item.name}已上线${platform.name}，有效期${platform.durationHours}分钟！客流+${Math.round(platform.customerRateBonus * 100)}%，售价+${Math.round(platform.priceBonus * 100)}%`,
    );
  },

  removeExpiredPostings: () => {
    const state = get();
    const now = Date.now();
    const expired = state.activePostings.filter((p) => p.endTime <= now);

    if (expired.length > 0) {
      set((state) => ({
        activePostings: state.activePostings.filter((p) => p.endTime > now),
      }));

      expired.forEach((p) => {
        const platform = getPlatformById(p.platformId);
        if (platform) {
          get().addNotification(
            "info",
            "发布已过期",
            `${p.itemName}在${platform.name}的发布已过期`,
          );
        }
      });
    }
  },

  collectRent: () => {
    const state = get();
    const stall = getStallByLevel(state.stallLevel);
    const now = Date.now();
    const rentInterval = 60 * 1000;

    if (now - state.lastRentCollection < rentInterval) return;
    if (stall.rent === 0) {
      set({ lastRentCollection: now });
      return;
    }

    if (state.money < stall.rent) {
      get().addNotification(
        "warning",
        "租金不足！",
        `你的资金不足以支付 ¥${stall.rent} 的租金，请尽快赚取更多收入！`,
      );
      set({ lastRentCollection: now });
      return;
    }

    set((state) => ({
      money: state.money - stall.rent,
      lastRentCollection: now,
    }));

    get().addNotification(
      "info",
      "🏠 租金已扣除",
      `支付了 ¥${stall.rent} 的${stall.name}租金`,
    );
  },
}));
