import { MapPin, Heart } from "lucide-react";
import { useRef, useState } from "react";

type SpotCardProps = {
  name: string;
  isVisited: boolean;
  isFavorited: boolean;
  isLoading: boolean;
  onCheckIn: () => void;
  onIsFavorited: () => void;
  onOpenModal: (photoURL: string | null) => void;
};

export const SpotCard = ({
  name,
  isVisited,
  isFavorited,
  isLoading,
  onCheckIn,
  onIsFavorited,
  onOpenModal,
}: SpotCardProps) => {
  const [photoURL, setPhotoURL] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (photoURL) {
      URL.revokeObjectURL(photoURL);
    }
    const objectURL = URL.createObjectURL(file);
    setPhotoURL(objectURL);
  };

  const handleButtonClick = () => {
    console.log("ボタンが押された");
    if (isVisited) {
      fileInputRef.current?.click();
    } else {
      onCheckIn();
    }
  };

  return (
    // 地名カード
    <div className="relative flex flex-col justify-center items-center w-full bg-card px-7 py-3.5 shadow-md gap-2.5 rounded-lg">
      {/* nameIconTake */}
      <div className="flex items-center w-full justify-between">
        {/* 地名+アイコン */}
        <div className="flex justify-between gap-2.5 flex-1 pr-3">
          {/* 名前(ex.笹尾山) */}
          <h3 className="text-xl font-normal text-black ">{name}</h3>
          {/* アイコンズ */}
          <div className="flex gap-2 items-center">
            <MapPin className="text-green3 w-6 h-6" />
            <Heart
              className="text-red2 w-6 h-6"
              fill={isFavorited ? "currentColor" : "none"}
              onClick={onIsFavorited}
            />
          </div>
        </div>
        {/* チェックインボタン */}
        <button
          className="flex justify-center items-center bg-red2 rounded-sm px-1 py-2 w-[35%]
                     hover:bg-red1"
          onClick={handleButtonClick}
        >
          <span className="text-white text-center font-title text-base whitespace-nowrap">
            {isLoading
              ? "・・・"
              : isVisited
                ? photoURL
                  ? "写真を撮り直す"
                  : "写真を撮る"
                : "チェックイン"}
          </span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      {/* ここからはisVisited === true */}
      {isVisited && (
        <>
          {photoURL && (
            <div className="mt-3">
              <img
                src={photoURL}
                alt={`${name}の記念写真`}
                className="h-48 w-full rounded-md object-cover"
                onClick={() => onOpenModal(photoURL)}
              />
            </div>
          )}
          {/* 済スタンプ */}
          <p
            className="absolute -top-4 -left-4 -rotate-15 flex flex-col justify-center items-center
                          px-2 py-0.5 w-9 h-9 text-red1 border rounded-full bg-red4 font-title"
          >
            済
          </p>
        </>
      )}
    </div>
  );
};
