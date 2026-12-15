import { X } from "lucide-react";
import { type Spot } from "../data/spots";

type ModalProps = {
  photo: string;
  spot: Spot;
  onclose: () => void;
};

export const Modal = (modalProps: ModalProps) => {
  return (
    <div
      className="flex flex-col bg-washi relative"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex py-7 px-18 flex-col items-center gap-2.5 border-t-4 border-t-green2">
        <h2 className="text-green1 font-title text-4xl">訪問 達成！</h2>
      </div>
      <div className="bg-white flex justify-center">
        <img
          src={modalProps.photo}
          className="h-42 border-2 border-red1 object-cover"
        />
      </div>
      <div className="flex p-2.5 flex-col justify-center items-center gap-2.5">
        <span className="text-black font-title text-lg">
          {modalProps.spot.name}
        </span>
      </div>
      <div className="flex p-2.5 flex-col justify-center items-center bg-green2">
        <span className="text-white text-xs font-title">名字旅</span>
      </div>
      <button
        className="absolute right-0 top-1 flex p-6 justify-center items-center"
        onClick={() => {
          modalProps.onclose();
        }}
      >
        <X />
      </button>
    </div>
  );
};
