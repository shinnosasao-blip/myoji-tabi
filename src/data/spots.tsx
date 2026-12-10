// スポット1件分のデータ型定義（TypeScriptのルール）
export interface Spot {
  id: number | string;
  name: string; // スポット名・地名
  prefecture: string; // 都道府県
  keyword: string; // 関連する名字（検索用）
  description: string; // 一言メモ・豆知識
  lat: number;
  lng: number;
}
