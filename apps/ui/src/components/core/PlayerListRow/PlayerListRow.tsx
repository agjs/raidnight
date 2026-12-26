/**
 * One player in the list: their picture, name, subtitle and the professions they craft.
 */
import { Link } from "react-router-dom";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { usePlayerListRowNameStyle } from "@/components/core/PlayerListRow/PlayerListRow.hooks";
import type { IPlayerListRowProps } from "@/components/core/PlayerListRow/PlayerListRow.types";
import { ProfessionIcon } from "@/components/core/ProfessionIcon/index";
import { Verified } from "@/components/core/Verified/index";

export function PlayerListRow({ row }: IPlayerListRowProps) {
  const nameStyle = usePlayerListRowNameStyle(row);
  const professions = row.professions.map((profession) => (
    <span key={profession.name} title={profession.name}>
      <ProfessionIcon name={profession.name} size={24} />
    </span>
  ));

  return (
    <Link
      className='group flex items-center gap-3.5 border-t border-hairline px-0 py-2.5 text-inherit no-underline hover:text-fg'
      to={row.to}
    >
      {row.avatarUrl !== null ? (
        <img
          className='rounded-lg'
          src={row.avatarUrl}
          alt=''
          width={40}
          height={40}
          loading='lazy'
        />
      ) : (
        <ClassIcon cls={row.cls} size={40} />
      )}
      <span className='min-w-0 flex-1'>
        <b className='flex items-center gap-1.5 text-[16px] whitespace-nowrap text-fg underline-offset-[3px] group-hover:underline'>
          <span style={nameStyle}>{row.name}</span> {row.surname}
          {row.verified && <Verified />}
        </b>
        <small className='mt-px block truncate text-[13px] text-dim'>
          {row.subtitle}
        </small>
      </span>
      <span className='flex gap-1.5 opacity-85'>{professions}</span>
    </Link>
  );
}

export default PlayerListRow;
