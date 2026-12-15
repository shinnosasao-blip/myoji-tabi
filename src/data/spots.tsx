// スポット1件分のデータ型定義（TypeScriptのルール）
export interface Spot {
  id: number | string;
  name: string; // スポット名・地名
  lat: number;
  lng: number;
  isVisited: boolean;
  isFavorited: boolean;
}
