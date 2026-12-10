import { useState } from "react";
import { type Spot } from "../data/spots";

interface GsiFeature {
  geometry: {
    coordinates: [number, number]; //lng, lat
  };
  properties: {
    title: string;
  };
}

export const Body = () => {
  const [surname, setSurname] = useState<string>("");
  const [results, setResults] = useState<Spot[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [succeedId, setSucceedId] = useState<(number | string)[]>([]);
  const [photos, setPhotos] = useState<Record<string | number, string>>({});
  //例：{ "大阪府岸和田市-0": "blob:http://localhost:5173/..." } のように保存される

  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);

  const handleSelectedSpot = (spot: Spot) => {
    setSelectedSpot(spot);
  };

  const handlePhotoChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    spotId: string | number,
  ) => {
    //選ばれた１枚目のファイルを取り出す
    const file = e.target.files?.[0];
    if (!file) return;

    // 画像ファイルをブラウザ上で表示できる一時URLに変換する
    const imageUrl = URL.createObjectURL(file);

    //既存の photos をコピーしつつ、今回の spotId だけ上書き保存
    setPhotos((prev) => ({
      ...prev,
      [spotId]: imageUrl,
    }));
  };

  const calcVisited = (results: Spot[], succeedId: (number | string)[]) => {
    let count: number = 0;
    for (const result of results) {
      for (const id of succeedId) {
        if (result.id === id) {
          count++;
        }
      }
    }
    return count;
  };

  const calcDistanceKm = (
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
  ): number => {
    const R = 6371; // 地球の半径 (km)
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!surname.trim()) return;
    const query = surname.trim();
    if (!query) return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      const url = `https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(query)}`;
      const reponse = await fetch(url);
      const data: GsiFeature[] = await reponse.json();

      const formattedSpots: Spot[] = data.slice(0, 10).map((item, index) => {
        const title = item.properties.title;
        const prefMatch = title.match(/^(.+?[都道府県])/);
        const prefecture = prefMatch ? prefMatch[1] : "日本";
        const [lng, lat] = item.geometry.coordinates;

        return {
          id: `${title}-${index}`,
          name: title,
          prefecture,
          keyword: query,
          description: `緯度: ${lat.toFixed(4)} / 経度: ${lng.toFixed(4)}`,
          lat,
          lng,
        };
      });

      setResults(formattedSpots);
    } catch (error) {
      console.error("検索エラー:", error);
      alert("通信エラーが発生しました。時間を置いて再度お試しください。");
    } finally {
      // 成功してもエラーでも、最後にローディングを解除
      setIsLoading(false);
    }
  };

  const handleCheckIn = (targetSpot: Spot) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // ① GPSで取得した「現在地」
        const myLat = position.coords.latitude;
        const myLng = position.coords.longitude;

        const distance = calcDistanceKm(
          myLat,
          myLng,
          targetSpot.lat,
          targetSpot.lng,
        );

        if (distance <= 5) {
          alert(
            `${targetSpot.name} にチェックイン成功！（距離: ${distance.toFixed(2)}km）`,
          );
          setSucceedId([...succeedId, targetSpot.id]);
        } else {
          alert(`まだあと ${distance.toFixed(1)}km 遠いです！`);
        }
      },
      (error) => {
        console.error(error);
        alert("位置情報を取得できませんでした。");
      },
    );
  };
  return (
    <>
      <main className="flex-1 w-full px-6 py-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-2">
            あなたの名字を、旅しよう。
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            自分の名字を入力すると、同じ漢字や読みを含むスポットを探せます。
          </p>

          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label
                htmlFor="surname"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                名字を入力
              </label>
              <input
                id="surname"
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="例：佐藤、田中、笹尾"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-lg transition duration-200 cursor-pointer"
            >
              {isLoading ? "全国の地名を検索中..." : "ゆかりの地を探す"}
            </button>
          </form>
        </div>

        {hasSearched && !isLoading && (
          <section className="space-y-4 border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-300">
              <h3 className="text-sm font-bold text-gray-700">
                見つかったスポット
              </h3>
              <span className="text-xs text-stone-500">
                訪問済み:{calcVisited(results, succeedId)}/{results.length}件
              </span>
            </div>

            {results.length === 0 ? (
              <div className="bg-white p-6 rounded-xl text-center text-sm text-gray-500 border border-gray-500">
                一致するスポットが見つかりませんでした。別の名字でも試してみてください！
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((spot) => (
                  <div
                    key={spot.id}
                    className="flex gap-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-2"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#228b22] bg-green-50 py-0.5 rounded-full">
                          {spot.prefecture}
                        </span>
                        {succeedId.includes(spot.id) ? (
                          <span className="p-1 bg-amber-300 text-red-600 rounded-full shrink-0">
                            済
                          </span>
                        ) : (
                          <div></div>
                        )}
                      </div>
                      <span className="text-[11px] text-stone-400 font-antique">
                        関連:{spot.keyword}
                      </span>
                      <h4 className="text-base font-bold text-gray-800">
                        {spot.name}
                      </h4>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {spot.description}
                      </p>
                      {photos[spot.id] && (
                        <img
                          src={photos[spot.id]} // JavaScript / TypeScript では、配列の順番（0, 1, 2）を指定するときも、オブジェクトのキー名（文字列）を指定するときも、同じ角カッコ [ ] を使います。
                          alt={`${spot.name}の記念写真`}
                          className="mt-3 w-full h-48 object-cover rounded-xl border border-stone-200"
                          onClick={() => handleSelectedSpot(spot)}
                        />
                      )}
                    </div>

                    <div className="flex justify-center items-center flex-1">
                      {succeedId.includes(spot.id) ? (
                        <label
                          className="text-white bg-amber-500  p-6
                                      hover:-translate-y-1 hover:shadow-md duration-200
                                border-2 border-amber-50 rounded-2xl "
                        >
                          記念写真を残す
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(e) => handlePhotoChange(e, spot.id)}
                          />
                        </label>
                      ) : (
                        <button
                          className="text-green-700 bg-amber-50 p-6
                              hover:text-amber-50 hover:bg-green-700 duration-200 hover:-translate-y-1
                                border-2 border-amber-50 rounded-2xl hover:shadow-md"
                          onClick={() => handleCheckIn(spot)}
                        >
                          チェックイン
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
      {selectedSpot ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="w-70 h-100 bg-white flex flex-col justify-between items-center">
            <h2 className="text-[#3BB949] text-sm mt-4">
              {surname}ゆかりの地 達成!
            </h2>
            <h1 className="text-[#050505] text-xl font-bold">
              {selectedSpot.name}
            </h1>
            <h3 className="text-[#666262] text-xs ">2026年12月6日</h3>
            <button
              className="text-white text-sm bg-[#3BB949] hover:bg-green-700 p-6 rounded-lg mb-4 w-46 h-16"
              onClick={() => setSelectedSpot(null)}
            >
              閉じる
            </button>
          </div>
        </div>
      ) : (
        <></>
      )}
    </>
  );
};
