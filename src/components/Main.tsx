import { SpotCard } from "./SpotCard";
import { useState, useEffect } from "react";
import { type Spot } from "../data/spots";
import { calcDistanceKm } from "./CalcDistanceKm";
import { calcVisited } from "./CalcVisited";
import { Modal } from "./Modal";

type GsiFeature = {
  geometry: {
    coordinates: [number, number]; //lng, lat
  };
  properties: {
    title: string;
  };
};

export const Main = () => {
  const [surname, setSurname] = useState<string>("");
  const [results, setResults] = useState<Spot[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [succeedId, setSucceedId] = useState<(number | string)[]>(() => {
    const saved = localStorage.getItem("checkInIds");
    if (saved === null) {
      return [];
    } else {
      return JSON.parse(saved);
    }
  });
  const [favoritedIds, setFavoritedIds] = useState<(number | string)[]>(() => {
    const saved = localStorage.getItem("heartIds");
    if (saved === null) {
      return [];
    } else {
      return JSON.parse(saved);
    }
  });
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);
  const [loadingSpotId, setLoadingSpotId] = useState<Spot["id"] | null>(null);
  //   const [photos, setPhotos] = useState<Record<string | number, string>>({});
  //例：{ "大阪府岸和田市-0": "blob:http://localhost:5173/..." } のように保存される

  useEffect(() => {
    localStorage.setItem("heartIds", JSON.stringify(favoritedIds));
  }, [favoritedIds]);

  useEffect(() => {
    localStorage.setItem("checkInIds", JSON.stringify(succeedId));
  }, [succeedId]);

  const changeIsFavorited = (spotId: Spot["id"]) => {
    if (favoritedIds.includes(spotId)) {
      setFavoritedIds(favoritedIds.filter((id) => id !== spotId));
    } else {
      setFavoritedIds([...favoritedIds, spotId]);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!surname.trim()) return;
    const query = surname.trim();

    setIsLoading(true);
    setHasSearched(true);

    try {
      const url = `https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(query)}`;
      const response = await fetch(url);
      const data: GsiFeature[] = await response.json();

      const getResults: Spot[] = data.slice(0, 10).map((item, index) => {
        return {
          id: `${item.properties.title}-${index}`,
          name: item.properties.title,
          lat: item.geometry.coordinates[1],
          lng: item.geometry.coordinates[0],
          isVisited: false,
          isFavorited: false,
        };
      });
      setResults(getResults);
    } catch (error) {
      console.error("検索エラー:", error);
      alert("通信エラーが発生しました。時間を置いて再度お試しください。");
    } finally {
      setIsLoading(false);
    }
  };
  //   「チェックイン」ボタンが押されたらチェックインを試みる。計算距離を基に判定。
  const handleCheckIn = (selectedSpot: Spot) => {
    if (loadingSpotId != null) return;

    setLoadingSpotId(selectedSpot.id);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // ① GPSで取得した「現在地」
        const myLat = position.coords.latitude;
        const myLng = position.coords.longitude;

        const distance = calcDistanceKm(
          selectedSpot.lat,
          selectedSpot.lng,
          myLat,
          myLng,
        );

        if (distance <= 2) {
          alert(
            `${selectedSpot.name} にチェックイン成功！（距離: ${distance.toFixed(2)}km）`,
          );
          setSucceedId([...succeedId, selectedSpot.id]);
        } else {
          alert(`まだあと ${distance.toFixed(1)}km 遠いです！`);
        }
        setLoadingSpotId(null);
      },
      (error) => {
        console.error(error);
        alert("位置情報を取得できませんでした。");
        setLoadingSpotId(null);
      },
    );
  };

  const handleOpenModal = (selectedSpot: Spot, url: string | null) => {
    setSelectedSpot(selectedSpot);
    setSelectedPhotoUrl(url);
  };

  return (
    <>
      {selectedSpot && selectedPhotoUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedSpot(null)}
        >
          <Modal
            photo={selectedPhotoUrl}
            spot={selectedSpot}
            onclose={() => setSelectedSpot(null)}
          />
        </div>
      )}
      <main className="flex flex-col py-4 px-6 gap-2 shrink-0">
        <h1 className="text-green2 text-5xl font-antique">
          あなたの名字で旅、しよう。
        </h1>
        <h4 className="text-green3 font-normal text-xs mb-3">
          自分の名字を入力すると、同じ漢字を含むスポットを探せます。
        </h4>
        <form
          className="flex flex-col justify-center gap-2 py-1 border-3 rounded-sm border-red1 px-3"
          onSubmit={handleSearch}
        >
          <h3 className="text-green1 font-normal text-center">名字を入力</h3>
          <input
            id="surname"
            type="text"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            placeholder="例：佐藤、田中、笹尾"
            className="font-antique rounded-xl border-2 border-green1 bg-white text-center"
          />
          <button
            className="flex justify-center bg-green1 py-3 px-1 rounded-sm"
            type="submit"
            disabled={isLoading}
          >
            <h4 className="font-title text-white ">
              {isLoading ? "検索中..." : "ゆかりの地を探す"}
            </h4>
          </button>
        </form>

        {hasSearched && !isLoading && (
          <div className="flex justify-between border-b border-green1 text-green3 text-xs font-normal">
            <h4>見つかったスポット</h4>
            <h4>
              訪問済み {calcVisited(results, succeedId)}/{results.length}件
            </h4>
          </div>
        )}
        {results.length === 0 ? (
          <div className="bg-white p-6 rounded-xl text-center text-sm text-gray-500 border border-gray-500">
            一致するスポットが見つかりませんでした。別の名字でも試してみてください！
          </div>
        ) : (
          <div className="flex flex-col py-1 gap-2.5">
            {results.map((spot) => (
              <SpotCard
                key={spot.id}
                name={spot.name}
                isVisited={succeedId.includes(spot.id)}
                isFavorited={favoritedIds.includes(spot.id)}
                isLoading={loadingSpotId === spot.id}
                onCheckIn={() => handleCheckIn(spot)}
                onIsFavorited={() => changeIsFavorited(spot.id)}
                onOpenModal={(url) => handleOpenModal(spot, url)}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
};
