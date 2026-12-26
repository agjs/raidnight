// The makers of an item by name, in their class colours. The count of the rest is a button that shows them all.
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/Button/index";

import { useCraftMakers } from "@/features/lead/components/CraftMakers/CraftMakers.hooks";
import type {
  ICraftMakerLinksProps,
  ICraftMakersProps,
  ICraftMakersViewProps
} from "@/features/lead/components/CraftMakers/CraftMakers.types";

function CraftMakerLinks({ links }: ICraftMakerLinksProps) {
  return links.map((link) => (
    <Link key={link.key} to={link.to} style={{ color: link.colour }}>
      {link.name}
    </Link>
  ));
}

export function CraftMakersView({ view }: ICraftMakersViewProps) {
  return (
    <span className={view.className}>
      <CraftMakerLinks links={view.links} />
      {view.hasMore && (
        <Button
          variant='subtle'
          aria-expanded={view.isExpanded}
          onClick={view.onToggle}
        >
          {view.toggleLabel}
        </Button>
      )}
    </span>
  );
}

export function CraftMakers(props: ICraftMakersProps) {
  const view = useCraftMakers(props);

  return <CraftMakersView view={view} />;
}

export default CraftMakers;
