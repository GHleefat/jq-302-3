import { useState, useEffect } from "react";
import { Smartphone, Clock, Users, TrendingUp, ChevronDown, ChevronUp, X } from "lucide-react";
import { useGameStore } from "../store/gameStore";
import { onlinePlatforms, getPlatformById } from "../data/onlinePlatforms";
import { formatMoney } from "../utils/format";
import { cn } from "../lib/utils";
import type { Item } from "../types";

interface PostingCardProps {
  platformId: string;
  item: Item;
  onPost: () => void;
  isPosted: boolean;
  canAfford: boolean;
}

const PostingCard = ({ platformId, item, onPost, isPosted, canAfford }: PostingCardProps) => {
  const platform = getPlatformById(platformId);
  if (!platform) return null;

  return (
    <button
      onClick={onPost}
      disabled={isPosted || !canAfford}
      className={cn(
        "p-3 rounded-xl border-2 transition-all text-left w-full",
        isPosted
          ? "bg-green-50 border-green-300 cursor-not-allowed"
          : canAfford
            ? "bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50"
            : "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed",
      )}
    >
      <div className="flex items-center gap-3">
        <span className="text-3xl">{platform.emoji}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-gray-800">{platform.name}</h4>
            {isPosted && (
              <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
              已发布
            </span>
            )}
          </div>
          <p className="text-xs text-gray-500">{platform.description}</p>
          <div className="flex gap-3 mt-1 text-xs">
            <span className="text-blue-600 flex items-center gap-1">
              <Users className="w-3 h-3" />
              客流+{Math.round(platform.customerRateBonus * 100)}%
            </span>
            <span className="text-green-600 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              售价+{Math.round(platform.priceBonus * 100)}%
            </span>
            <span className="text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {platform.durationHours}分
            </span>
          </div>
        </div>
        {!isPosted && (
          <div
            className={cn(
              "text-sm font-bold",
              canAfford ? "text-blue-600" : "text-gray-400",
            )}
          >
            {platform.postingFee === 0 ? "免费" : formatMoney(platform.postingFee)}
          </div>
        )}
      </div>
    </button>
  );
};

const ActivePostingBadge = ({
  posting,
  onRemove,
}: {
  posting: { id: string; platformId: string; itemName: string; endTime: number };
  onRemove: () => void;
}) => {
  const platform = getPlatformById(posting.platformId);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingMs = Math.max(0, posting.endTime - now);
  const remainingMins = Math.floor(remainingMs / (60 * 1000));
  const remainingSecs = Math.floor((remainingMs % (60 * 1000)) / 1000);

  if (!platform) return null;

  return (
    <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg text-sm">
      <div className="flex items-center gap-2">
        <span className="text-xl">{platform.emoji}</span>
        <div>
          <span className="font-medium text-gray-800">{posting.itemName}</span>
          <span className="text-gray-500 text-xs ml-2">{platform.name}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-blue-600 text-xs">
          {remainingMins}分{remainingSecs}秒
        </span>
        <button
          onClick={onRemove}
          className="text-gray-400 hover:text-red-500 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const OnlinePosting = () => {
  const {
    money,
    items,
    activePostings,
    postItemOnline,
    removeExpiredPostings,
  } = useGameStore();

  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const availableItems = items.filter((item) => !item.isSold);
  const validPostings = activePostings.filter((p) => p.endTime > Date.now());

  const toggleItem = (itemId: string) => {
    setExpandedItem(expandedItem === itemId ? null : itemId);
  };

  const isItemPosted = (itemId: string, platformId: string) => {
    return activePostings.some(
      (p) => p.itemId === itemId && p.platformId === platformId && p.endTime > Date.now(),
    );
  };

  const handlePost = (platformId: string, itemId: string) => {
    postItemOnline(platformId, itemId);
  };

  const handleRemoveExpired = () => {
    removeExpiredPostings();
  };

  const totalPostingBonus = validPostings.reduce(
    (acc, p) => {
      const platform = getPlatformById(p.platformId);
      if (platform) {
        acc.customerRate += platform.customerRateBonus;
        acc.price += platform.priceBonus;
      }
      return acc;
    },
    { customerRate: 0, price: 0 },
  );

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Smartphone className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-800">线上发布</h2>
        </div>
        {activePostings.some((p) => p.endTime <= Date.now()) && (
          <button
            onClick={handleRemoveExpired}
            className="text-xs text-gray-500 hover:text-red-500 transition-colors"
          >
            清除过期
          </button>
        )}
      </div>

      {validPostings.length > 0 && (
        <div className="mb-4 p-3 bg-blue-50 rounded-xl">
          <p className="text-sm text-blue-700">
            <TrendingUp className="w-4 h-4 inline mr-1" />
            线上发布加成：客流+{Math.round(totalPostingBonus.customerRate * 100)}%，
            售价+{Math.round(totalPostingBonus.price * 100)}%
          </p>
        </div>
      )}

      {validPostings.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">进行中的发布</h3>
            <div className="space-y-2">
              {validPostings.map((posting) => (
                <ActivePostingBadge
                  key={posting.id}
                  posting={posting}
                  onRemove={handleRemoveExpired}
                />
              ))}
            </div>
          </div>
        )}

      <div>
        <h3 className="text-sm font-semibold text-gray-600 mb-2">选择商品发布</h3>
        {availableItems.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">
            所有商品已售罄
          </p>
        ) : (
          <div className="space-y-2">
            {availableItems.map((item) => {
              const isExpanded = expandedItem === item.id;
              const hasActivePosting = activePostings.some(
                (p) => p.itemId === item.id && p.endTime > Date.now(),
              );

              return (
                <div key={item.id} className="border border-gray-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => toggleItem(item.id)}
                    className="w-full p-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.emoji}</span>
                      <div className="text-left">
                        <div className="font-medium text-gray-800">
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          标价 {formatMoney(item.listPrice)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {hasActivePosting && (
                        <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                          已发布
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="p-3 pt-0 space-y-2 border-t border-gray-100">
                      {onlinePlatforms.map((platform) => (
                        <PostingCard
                          key={platform.id}
                          platformId={platform.id}
                          item={item}
                          onPost={() => handlePost(platform.id, item.id)}
                          isPosted={isItemPosted(item.id, platform.id)}
                          canAfford={money >= platform.postingFee}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
