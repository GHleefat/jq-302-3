import { Palette, Sparkles, Lamp, LayoutGrid, Megaphone, Cloud, Check } from "lucide-react";
import { useGameStore } from "../store/gameStore";
import { decorations, getDecorationsByCategory } from "../data/decorations";
import { formatMoney } from "../utils/format";
import { cn } from "../lib/utils";
import type { Decoration } from "../types";

const categoryConfig: Record<Decoration["category"], { name: string; icon: typeof Lamp }> = {
  lighting: { name: "灯光", icon: Lamp },
  display: { name: "陈列", icon: LayoutGrid },
  sign: { name: "招牌", icon: Megaphone },
  atmosphere: { name: "氛围", icon: Cloud },
};

export const StallDecoration = () => {
  const { money, ownedDecorations, buyDecoration } = useGameStore();

  const totalDecoBonus = ownedDecorations.reduce(
    (acc, id) => {
      const deco = decorations.find((d) => d.id === id);
      if (deco) {
        acc.customerRate += deco.customerRateBonus;
        acc.price += deco.priceBonus;
      }
      return acc;
    },
    { customerRate: 0, price: 0 },
  );

  return (
    <div className="p-5">
      <div className="flex items-center gap-2 mb-4">
        <Palette className="w-6 h-6 text-purple-600" />
        <h2 className="text-xl font-bold text-gray-800">摊位装饰</h2>
      </div>

      {ownedDecorations.length > 0 && (
        <div className="mb-4 p-3 bg-purple-50 rounded-xl">
          <p className="text-sm text-purple-700">
            <Sparkles className="w-4 h-4 inline mr-1" />
            当前装饰加成：客流+{Math.round(totalDecoBonus.customerRate * 100)}%，
            售价+{Math.round(totalDecoBonus.price * 100)}%
          </p>
        </div>
      )}

      <div className="space-y-4">
        {(Object.keys(categoryConfig) as Decoration["category"][]).map((category) => {
          const categoryDecos = getDecorationsByCategory(category);
          const config = categoryConfig[category];
          const Icon = config.icon;

          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4 text-gray-500" />
                <h3 className="font-semibold text-gray-700">{config.name}</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {categoryDecos.map((decoration) => {
                  const isOwned = ownedDecorations.includes(decoration.id);
                  const canBuy = !isOwned && money >= decoration.cost;

                  return (
                    <button
                      key={decoration.id}
                      onClick={() => buyDecoration(decoration.id)}
                      disabled={isOwned || !canBuy}
                      className={cn(
                        "relative p-3 rounded-xl border-2 transition-all text-left",
                        isOwned
                          ? "bg-green-50 border-green-300"
                          : canBuy
                            ? "bg-white border-gray-200 hover:border-purple-300 hover:bg-purple-50"
                            : "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed",
                      )}
                    >
                      {isOwned && (
                        <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full p-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                      <div className="text-2xl mb-1">{decoration.emoji}</div>
                      <div className="font-medium text-sm text-gray-800">
                        {decoration.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {decoration.description}
                      </div>
                      <div className="flex justify-between items-center mt-2 text-xs">
                        <span className="text-blue-600">
                          客流+{Math.round(decoration.customerRateBonus * 100)}%
                        </span>
                        <span className="text-green-600">
                          售价+{Math.round(decoration.priceBonus * 100)}%
                        </span>
                      </div>
                      {!isOwned && (
                        <div
                          className={cn(
                            "mt-2 text-sm font-bold",
                            canBuy ? "text-purple-600" : "text-gray-400",
                          )}
                        >
                          {formatMoney(decoration.cost)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
