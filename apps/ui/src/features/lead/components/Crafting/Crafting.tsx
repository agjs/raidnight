/**
 * Crafting: who in the community can make what you need. First the things a raider of the viewer's own class
 * and spec is usually told to bring, each row ending in who makes it here. The list down the left switches to
 * everything one profession makes here; the search finds any recipe by name.
 */
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { ProfessionIcon } from "@/components/core/ProfessionIcon/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row } from "@/components/ui/Row/index";
import { Search, SearchInput } from "@/components/ui/Search/index";

import { CraftCart } from "@/features/lead/components/CraftCart/index";
import { CraftGroup } from "@/features/lead/components/CraftGroup/index";
import { CraftRecipe } from "@/features/lead/components/CraftRecipe/index";
import {
  COPY,
  PICK_ICON_SIZE
} from "@/features/lead/components/Crafting/Crafting.constants";
import { useCraftingView } from "@/features/lead/components/Crafting/Crafting.hooks";
import type {
  ICraftingGroupListProps,
  ICraftingGroupsProps,
  ICraftingPicksProps,
  ICraftingProfessionsProps,
  ICraftingRecipeListProps,
  ICraftingRecipesProps,
  ICraftingViewProps
} from "@/features/lead/components/Crafting/Crafting.types";

function CraftingPicks({ picks }: ICraftingPicksProps) {
  return picks.map((pick) => (
    <Row
      key={pick.key}
      variant='pick'
      on={pick.isOn}
      aria-pressed={pick.isOn}
      onClick={pick.onSelect}
    >
      {pick.cls !== undefined && (
        <ClassIcon cls={pick.cls} size={PICK_ICON_SIZE} />
      )}
      <span>
        <b>{pick.title}</b>
      </span>
    </Row>
  ));
}

function CraftingProfessions({ professions }: ICraftingProfessionsProps) {
  return professions.map((profession) => (
    <Row
      key={profession.key}
      variant='pick'
      on={profession.isOn}
      aria-pressed={profession.isOn}
      onClick={profession.onSelect}
    >
      <ProfessionIcon name={profession.name} size={PICK_ICON_SIZE} />
      <span>
        <b>{profession.name}</b>
        <small>{profession.detail}</small>
      </span>
    </Row>
  ));
}

function CraftingRecipeList({ entries }: ICraftingRecipeListProps) {
  return entries.map((entry) => (
    <CraftRecipe key={entry.key} recipe={entry.recipe} craft={entry.craft} />
  ));
}

function CraftingGroupList({ groups }: ICraftingGroupListProps) {
  return groups.map((group) => <CraftGroup key={group.key} group={group} />);
}

function CraftingRecipes({ content }: ICraftingRecipesProps) {
  return (
    <section className={GROUP}>
      <header className={GROUP_HEAD}>
        <h3 className='m-0 text-[17px] font-bold text-fg'>{content.title}</h3>
        <span className={GROUP_COUNT}>{content.countText}</span>
      </header>
      {content.emptyText !== null && (
        <p className='my-4 text-[14.5px] text-muted'>{content.emptyText}</p>
      )}
      <CraftingRecipeList entries={content.recipes} />
    </section>
  );
}

function CraftingGroups({ content }: ICraftingGroupsProps) {
  return (
    <>
      {content.nobodyText !== null && (
        <p className={NOBODY}>
          <Icon name='help' />
          {content.nobodyText}
        </p>
      )}
      <CraftingGroupList groups={content.groups} />
    </>
  );
}

// .cb: the crafting guide, a side list and the recipes beside it
const CB =
  "flex items-start gap-14 max-[860px]:flex-col max-[860px]:gap-[22px]";
const CB_SIDE =
  "flex-none w-60 flex flex-col gap-0.5 max-[860px]:w-full max-[860px]:flex-row max-[860px]:flex-wrap max-[860px]:gap-1.5 max-[860px]:overflow-visible max-[860px]:pb-1.5 max-[640px]:grid max-[640px]:grid-cols-2 max-[640px]:gap-x-3 max-[640px]:gap-y-0";
const CB_MAIN = "flex-1 min-w-0 w-full max-w-[820px]";
const CB_FIND =
  "w-full m-0 mb-3.5 max-[860px]:flex-[0_0_100%] max-[860px]:mb-1 max-[640px]:col-span-full";
const CB_CAP = "max-[860px]:hidden";
// .cg-group, .cg-head, .cg-count and .cg-nobody (the same as in CraftGroup)
const GROUP = "mb-[30px]";
const GROUP_HEAD = "flex items-center gap-3 pb-2.5 border-b border-rule";
const GROUP_COUNT = "ml-auto text-[13px] text-muted";
const NOBODY =
  "flex items-center gap-2.5 mt-[-8px] mb-[22px] text-[14px] text-muted [&_.ico]:flex-none [&_.ico]:text-brass";

export function CraftingView({ view }: ICraftingViewProps) {
  return (
    <div className={CB}>
      <nav className={CB_SIDE} aria-label={COPY.lists}>
        <div className={CB_FIND}>
          <Search>
            <Icon name='search' />
            <SearchInput
              type='search'
              value={view.find}
              placeholder={COPY.findPlaceholder}
              aria-label={COPY.findLabel}
              onChange={view.onFindChange}
            />
          </Search>
        </div>
        <CraftingPicks picks={view.picks} />
        <div className={CB_CAP}>
          <Cap gap='xs' lead='sm'>
            {COPY.everythingHere}
          </Cap>
        </div>
        <CraftingProfessions professions={view.professions} />
      </nav>
      <div className={CB_MAIN}>
        {view.content.kind === "recipes" ? (
          <CraftingRecipes content={view.content} />
        ) : (
          <CraftingGroups content={view.content} />
        )}
      </div>
    </div>
  );
}

export function Crafting() {
  const view = useCraftingView();

  if (view === undefined) {
    return null;
  }

  return (
    <CraftCart guide={view.guide}>
      <CraftingView view={view} />
    </CraftCart>
  );
}

export default Crafting;
