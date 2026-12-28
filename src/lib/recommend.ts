export interface RecommendableModel {
  id: string;
  name: string;
  area: number;
  throw: number;
  watts: number;
  dark: boolean;
}

export interface RoomRecommendation<T extends RecommendableModel = RecommendableModel> {
  areaSqFt: number;
  model: T;
  count: number;
  totalWatts: number;
  coversLength: boolean;
}

export function recommendCooler<T extends RecommendableModel>(
  models: readonly T[],
  lengthFt: number,
  widthFt: number,
): RoomRecommendation<T> | null {
  if (models.length === 0) return null;
  const safeLength = Math.max(0, lengthFt);
  const safeWidth = Math.max(0, widthFt);
  const areaSqFt = safeLength * safeWidth;
  const sorted = [...models].sort((a, b) => (a.area || 1) - (b.area || 1));
  const fallback = sorted[sorted.length - 1];
  if (!fallback) return null;
  const picked = sorted.find((m) => areaSqFt <= (m.area || 1)) ?? fallback;
  const safeArea = picked.area || 1;
  const count = Math.max(1, Math.ceil(areaSqFt / safeArea));

  return {
    areaSqFt,
    model: picked,
    count,
    totalWatts: picked.watts * count,
    coversLength: safeLength <= picked.throw,
  };
}
