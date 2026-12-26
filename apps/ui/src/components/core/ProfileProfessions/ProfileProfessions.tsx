/**
 * The professions section: what each profession makes, and the recipes the player brings from it.
 */
import { Link } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";

import { ProfessionIcon } from "@/components/core/ProfessionIcon/index";
import {
  COPY,
  PROFILE_CLASS,
  SEPARATOR
} from "@/components/core/ProfilePage/ProfilePage.constants";
import { useProfessionRows } from "@/components/core/ProfileProfessions/ProfileProfessions.hooks";
import type { IProfileProfessionsProps } from "@/components/core/ProfileProfessions/ProfileProfessions.types";
import { Cap } from "@/components/ui/Cap/index";

const CRAFT_LINE = "mt-0.5 block truncate text-[13px] text-dim";

export function ProfileProfessions({
  profile,
  own = false,
  game,
  onPage = false
}: IProfileProfessionsProps) {
  const rows = useProfessionRows(profile.professions, game);
  const rowItems = rows.map((row) => (
    <div
      className={cn(
        "flex items-center gap-3.5 border-t border-hairline py-3",
        onPage && "items-start"
      )}
      key={row.name}
    >
      <ProfessionIcon
        name={row.name}
        size={40}
        className={cn(onPage && "mt-0.5")}
      />
      <span>
        <b className='flex items-baseline gap-2.5 text-[16px] text-fg'>
          {row.name}
          {row.skill !== null && (
            <i className='text-[12.5px] font-semibold text-dim not-italic'>
              {row.skill}
            </i>
          )}
        </b>
        {row.brings.length === 0 ? (
          <small className={CRAFT_LINE}>{row.makes}</small>
        ) : (
          row.brings.map((bring) => (
            <small key={bring.key} title={bring.title} className={CRAFT_LINE}>
              <em className='text-brass not-italic'>{bring.label}</em>
              {SEPARATOR}
              {bring.count} {bring.word}
            </small>
          ))
        )}
      </span>
    </div>
  ));

  return (
    <section>
      <Cap as='h3' gap='md' lead='always'>
        {COPY.professions}
      </Cap>
      {rows.length === 0 ? (
        <p className='mt-0 mb-1 text-dim'>
          {own ? (
            <>
              {COPY.noProfessionsYet} <Link to='/me/edit'>{COPY.addCraft}</Link>
              .
            </>
          ) : (
            COPY.noProfessionsAdded
          )}
        </p>
      ) : (
        <div
          className={cn(
            PROFILE_CLASS.grid,
            "grid-cols-[1fr] gap-x-8 gap-y-0",
            onPage && "gap-x-0"
          )}
        >
          {rowItems}
        </div>
      )}
    </section>
  );
}

export default ProfileProfessions;
