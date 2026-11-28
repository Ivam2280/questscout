import { Link } from "react-router-dom";
import { FaUsers, FaClock, FaChild } from "react-icons/fa";

const EscapeRoomCard = ({ room }) => {
  const ageValue = room.ageGroup || "16+";

  return (
    <Link
      to={`/booking/${room.id}`}
      className="group block bg-[#0c0c0e] border border-[#222227] rounded-md overflow-hidden transition-all duration-300 hover:border-[#c0392b]/70 hover:shadow-[0_0_30px_rgba(192,57,43,0.1)] h-full w-full"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
        <img
          src={room.image_url}
          alt={room.theme}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-1000 ease-out opacity-80 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-transparent to-transparent opacity-100" />
      </div>

      <div className="flex flex-col gap-2 p-3 sm:gap-3 sm:p-5">
        {room.genre && (
          <div className="flex items-center">
            <span className="font-['Barlow',sans-serif] text-[0.68rem] font-extrabold uppercase tracking-[0.1em] text-[#e74c3c] sm:text-[0.8rem] sm:tracking-[0.12em]">
              {room.genre}
            </span>
          </div>
        )}

        <h3 className="font-['Barlow',sans-serif] text-[1.15rem] font-black uppercase tracking-[0.01em] text-white group-hover:text-[#e74c3c] transition-colors duration-200 leading-none line-clamp-2 sm:text-[1.9rem]">
          {room.theme}
        </h3>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#1c1c21] pt-1 font-['DM_Sans',sans-serif] text-[0.68rem] font-semibold uppercase tracking-[0.02em] text-[#b0b0ba] sm:gap-4 sm:text-[0.85rem] sm:tracking-[0.04em]">
          <span className="flex items-center gap-2">
            <FaUsers className="text-xs text-[#c0392b] sm:text-[16.94px]" />
            {room.playersMin}-{room.playersMax}
          </span>
          <span className="flex items-center gap-2">
            <FaChild className="text-xs text-[#c0392b] sm:text-[16.94px]" />
            {ageValue}
          </span>
          <span className="flex items-center gap-2">
            <FaClock className="text-xs text-[#c0392b] sm:text-[16.94px]" />
            {room.duration} MIN
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EscapeRoomCard;
