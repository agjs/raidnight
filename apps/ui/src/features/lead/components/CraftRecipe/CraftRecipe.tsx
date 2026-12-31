// One recipe known here: its picture when we have one, its name with the tooltip, and who makes it.
import { CraftName } from "@/components/core/CraftName/index";

import { AddToCart } from "@/features/lead/components/CraftCart/index";
import { CraftItemIcon } from "@/features/lead/components/CraftItemIcon/index";
import { CraftMakers } from "@/features/lead/components/CraftMakers/index";
import { useCraftRecipe } from "@/features/lead/components/CraftRecipe/CraftRecipe.hooks";
import type {
  ICraftRecipeProps,
  ICraftRecipeViewProps
} from "@/features/lead/components/CraftRecipe/CraftRecipe.types";

const RECIPE_ICON_SIZE = 28;

// .cb-recipe: one recipe row. The makers (last child) and the name (CraftName's class) take their rules here.
const CB_RECIPE =
  "flex min-w-0 flex-1 items-start gap-3 py-[9px] max-[640px]:flex-wrap max-[640px]:gap-y-1 max-[640px]:[&>span:last-child:has(a)]:basis-full max-[640px]:[&>span:last-child:has(a)]:max-w-none max-[640px]:[&>span:last-child:has(a)]:justify-start max-[640px]:[&>span:last-child:has(a)]:pl-10 [&_b]:text-[15px] [&_b]:font-semibold [&_b]:text-fg [&_.craftname]:min-w-0 [&_.craftname]:flex-1 [&_.craftname]:text-[15px] [&_.craftname]:font-semibold [&>span:last-child:has(a)]:ml-auto [&>span:last-child:has(a)]:max-w-[60%] [&>span:last-child:has(a)]:flex-none [&>span:last-child:has(a)]:pt-0.5 [&>span:last-child:has(a)]:text-[13.5px]";

export function CraftRecipeView({ view }: ICraftRecipeViewProps) {
  return (
    <div className='group/recipe flex items-center gap-2 border-b border-hairline last:border-b-0'>
      <div className={CB_RECIPE}>
        <CraftItemIcon
          icon={view.icon}
          craft={view.craft}
          size={RECIPE_ICON_SIZE}
        />
        <span className='min-w-0 flex-1'>
          <CraftName item={view.tip} />
          <small className='mt-px block overflow-hidden text-[13px] text-ellipsis whitespace-nowrap text-muted'>
            {view.summary}
          </small>
        </span>
        <CraftMakers makers={view.makers} />
      </div>
      <AddToCart name={view.tip.name} craft={view.craft} />
    </div>
  );
}

export function CraftRecipe(props: ICraftRecipeProps) {
  const view = useCraftRecipe(props);

  return <CraftRecipeView view={view} />;
}

export default CraftRecipe;
