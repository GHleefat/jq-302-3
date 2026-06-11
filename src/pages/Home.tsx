import { useEffect, useState } from "react";
import { Sparkles, Palette, Smartphone } from "lucide-react";
import { Header } from "@/components/Header";
import { ItemList } from "@/components/ItemList";
import { CustomerDialog } from "@/components/CustomerDialog";
import { TradeHistory } from "@/components/TradeHistory";
import { StallUpgrade } from "@/components/StallUpgrade";
import { StallDecoration } from "@/components/StallDecoration";
import { OnlinePosting } from "@/components/OnlinePosting";
import { NotificationToast } from "@/components/NotificationToast";
import { useGameStore } from "@/store/gameStore";
import { getStallByLevel } from "@/data/stalls";
import {
  getCustomerSpawnInterval,
  getDecorationBonus,
  getOnlinePostingBonus,
} from "@/utils/gameLogic";
import { cn } from "@/lib/utils";

type TabType = "upgrade" | "decoration" | "online";

const tabs: { id: TabType; name: string; icon: typeof Sparkles }[] = [
  { id: "upgrade", name: "摊位升级", icon: Sparkles },
  { id: "decoration", name: "摊位装饰", icon: Palette },
  { id: "online", name: "线上发布", icon: Smartphone },
];

export default function Home() {
  const {
    stallLevel,
    isNegotiating,
    spawnCustomer,
    items,
    ownedDecorations,
    activePostings,
    collectRent,
    removeExpiredPostings,
  } = useGameStore();
  const [activeTab, setActiveTab] = useState<TabType>("upgrade");
  const stall = getStallByLevel(stallLevel);
  const availableItems = items.filter((item) => !item.isSold);

  useEffect(() => {
    if (isNegotiating || availableItems.length === 0) return;

    const decoBonus = getDecorationBonus(ownedDecorations);
    const postingBonus = getOnlinePostingBonus(activePostings);
    const interval = getCustomerSpawnInterval(
      stall.customerRateBonus,
      decoBonus.customerRateBonus,
      postingBonus.customerRateBonus,
    );
    const timer = setTimeout(
      () => {
        spawnCustomer();
      },
      interval * (0.7 + Math.random() * 0.6),
    );

    return () => clearTimeout(timer);
  }, [
    isNegotiating,
    stall.customerRateBonus,
    spawnCustomer,
    availableItems.length,
    ownedDecorations,
    activePostings,
  ]);

  useEffect(() => {
    const rentTimer = setInterval(() => {
      collectRent();
    }, 5000);

    return () => clearInterval(rentTimer);
  }, [collectRent]);

  useEffect(() => {
    const postingTimer = setInterval(() => {
      removeExpiredPostings();
    }, 10000);

    return () => clearInterval(postingTimer);
  }, [removeExpiredPostings]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100">
      <NotificationToast />
      <Header />

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <ItemList />
          </div>

          <div className="space-y-6">
            <CustomerDialog />
            <TradeHistory />

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="flex border-b border-gray-200">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex-1 px-3 py-3 text-sm font-medium transition-all flex items-center justify-center gap-1",
                        isActive
                          ? "text-orange-600 border-b-2 border-orange-500 bg-orange-50"
                          : "text-gray-500 hover:text-gray-700 hover:bg-gray-50",
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{tab.name}</span>
                    </button>
                  );
                })}
              </div>
              <div className="p-1">
                {activeTab === "upgrade" && <StallUpgrade />}
                {activeTab === "decoration" && <StallDecoration />}
                {activeTab === "online" && <OnlinePosting />}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-amber-700/60 text-sm">
        <p>🎪 跳蚤市场摆摊模拟器 · 祝你生意兴隆！</p>
      </footer>
    </div>
  );
}
