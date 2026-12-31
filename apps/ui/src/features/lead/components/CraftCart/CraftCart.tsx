import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot, DrawerHead } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import {
  SelectMenu,
  SelectOption,
  SelectTrigger
} from "@/components/ui/Select/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import { CraftItemIcon } from "@/features/lead/components/CraftItemIcon/index";

import { COPY } from "./CraftCart.constants";
import { CartContext } from "./CraftCart.context";
import {
  useAddToCart,
  useCart,
  useCartLine,
  useCartScope
} from "./CraftCart.hooks";
import type {
  ICartItemProps,
  ICartProps,
  ICartScope,
  ILineProps,
  IMaterialsProps
} from "./CraftCart.types";

const BAR =
  "fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-page/95 px-8 py-3 backdrop-blur-md max-[800px]:bottom-[calc(55px+max(10px,env(safe-area-inset-bottom)))] max-[800px]:px-4";
const HOVER =
  "min-[801px]:[@media(hover:hover)]:opacity-0 group-hover/recipe:opacity-100 group-focus-within/recipe:opacity-100";

export function AddToCart(props: ICartItemProps) {
  const view = useAddToCart(props);

  if (!view) {
    return null;
  }

  return (
    <span className={cn("relative flex-none", view.count === 0 && HOVER)}>
      <Button
        variant='ghost'
        size='icon'
        aria-label={view.label}
        title={view.hint}
        onClick={view.add}
        disabled={view.disabled}
      >
        <Icon name='cart' size={18} />
      </Button>
      {view.count > 0 && (
        <span className='pointer-events-none absolute -top-1 -right-1 min-w-4 rounded-full bg-brass px-1 text-center text-[11px] leading-4 font-bold text-ink'>
          {view.count}
        </span>
      )}
    </span>
  );
}

export function Materials({ title, materials, incomplete }: IMaterialsProps) {
  const parts = materials.map((part) => (
    <li key={part.name} className='flex gap-3'>
      <b className='min-w-9 text-right text-fg tabular-nums'>{part.count}</b>
      {part.name}
    </li>
  ));

  if (materials.length === 0) {
    return <span className='text-[13px] text-muted'>{COPY.unknown}</span>;
  }

  return (
    <details className='group/mats text-[14px]'>
      <summary className='flex cursor-pointer list-none items-center gap-1.5 font-semibold text-brass hover:text-fg'>
        <span className='group-open/mats:rotate-90'>
          <Icon name='chevron' size={14} />
        </span>
        {title}
      </summary>
      <ul className='m-0 mt-2 grid list-none gap-1 p-0 text-fg-soft'>
        {parts}
      </ul>
      {incomplete && <p className='text-muted'>{COPY.partial}</p>}
    </details>
  );
}

export function CartLine(props: ILineProps) {
  const view = useCartLine(props);

  const choices = view.options.map((option) => (
    <SelectOption key={option.key} on={option.selected} onClick={option.choose}>
      <span className='truncate'>{option.name}</span>
    </SelectOption>
  ));
  const { item, quantity, materials } = props.line;

  return (
    <section className='grid gap-3 border-b border-hairline py-5'>
      <div className='flex items-center gap-3'>
        <CraftItemIcon icon={item.recipe.icon} craft={item.craft} size={32} />
        <div className='min-w-0 flex-1'>
          <h3 className='m-0 text-base font-bold'>{item.recipe.name}</h3>
          <span className='text-[13px] text-muted'>{item.craft}</span>
        </div>
        <Button
          variant='ghost'
          size='icon'
          aria-label={view.removeLabel}
          title={COPY.remove}
          onClick={view.remove}
        >
          <Icon name='trash' />
        </Button>
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        <div className='flex items-center rounded-app border border-rule'>
          <Button
            variant='ghost'
            size='icon'
            aria-label={view.fewer}
            disabled={quantity === 1}
            onClick={view.decrease}
          >
            <Icon name='minus' />
          </Button>
          <span className='min-w-8 text-center font-bold tabular-nums'>
            {quantity}
          </span>
          <Button
            variant='ghost'
            size='icon'
            aria-label={view.more}
            disabled={view.atLimit}
            onClick={view.increase}
          >
            <Icon name='add' />
          </Button>
        </div>
        <span className='text-[13px] text-muted'>{view.batches}</span>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <span className='text-sm text-muted'>{COPY.crafter}</span>
        <span ref={view.box} className='relative min-w-0'>
          <SelectTrigger
            wide
            open={view.open}
            aria-label={view.label}
            onClick={view.toggle}
          >
            <span className='truncate'>{view.selected}</span>
            <Icon name='chevron' turn='down' />
          </SelectTrigger>
          {view.open && (
            <SelectMenu end wide aria-label={view.label}>
              {choices}
            </SelectMenu>
          )}
        </span>
      </div>
      <Materials
        title={COPY.materials}
        materials={materials}
        incomplete={false}
      />
    </section>
  );
}

function ScopedCart(props: ICartProps & ICartScope) {
  const view = useCart(props);
  const items = view.lines.map((line) => (
    <CartLine key={line.key} line={line} change={view.change} />
  ));

  return (
    <CartContext.Provider value={view.actionFor}>
      {props.children}
      <div className='h-16 max-[360px]:h-28'>
        <div className={BAR}>
          <div className='mx-auto max-w-[1280px]'>
            <Toolbar gap='none'>
              <span
                className='flex items-center gap-2 text-sm'
                aria-live='polite'
              >
                <Icon name='cart' tone='brass' size={18} />
                <b className='max-[460px]:hidden'>{COPY.title}</b>
                <span className='text-muted'>{view.count}</span>
              </span>
              <ToolbarTools>
                <Button
                  size='small'
                  variant='quiet'
                  onClick={view.orders.incoming}
                >
                  {view.orders.label}
                </Button>
                <Button size='small' onClick={view.review}>
                  {COPY.review}
                </Button>
              </ToolbarTools>
            </Toolbar>
          </div>
        </div>
      </div>
      {view.orders.tab !== null && <Orders orders={view.orders} />}
      {view.open && (
        <Dialog labelledBy='cart-title' onClose={view.close}>
          <DrawerHead>
            <h2 id='cart-title'>{COPY.title}</h2>
            <span className='text-muted'>{view.count}</span>
          </DrawerHead>
          <div className='mb-5 border-t border-hairline'>
            {items}
            {view.lines.length === 0 && <p>{COPY.empty}</p>}
            {view.lines.length > 1 && (
              <div className='pt-4'>
                <Materials
                  title={COPY.combined}
                  materials={view.materials}
                  incomplete={view.incomplete}
                />
              </div>
            )}
          </div>
          <DrawerFoot>
            <span className='flex-1 text-[13px] text-muted'>
              {view.orders.failed ? COPY.failure : view.note}
              {view.missing && <b className='block text-fg'>{COPY.missing}</b>}
            </span>
            {view.lines.length === 0 ? (
              <Button size='small' onClick={view.close}>
                {COPY.back}
              </Button>
            ) : (
              <Button size='small' disabled={view.missing} onClick={view.place}>
                {COPY.place}
              </Button>
            )}
          </DrawerFoot>
        </Dialog>
      )}
    </CartContext.Provider>
  );
}

export default function CraftCart(props: ICartProps) {
  const scope = useCartScope();

  if (scope === null) {
    return props.children;
  }

  return <ScopedCart key={scope.scope} {...scope} {...props} />;
}

function Orders({ orders }: { orders: ReturnType<typeof useCart>["orders"] }) {
  const rows = orders.rows.map((row) => (
    <section key={row.id} className='grid gap-3 border-t border-hairline py-5'>
      <div className='flex items-center gap-3'>
        {row.line && (
          <CraftItemIcon
            icon={row.line.item.recipe.icon}
            craft={row.line.item.craft}
            size={32}
          />
        )}
        <div className='min-w-0 flex-1'>
          <h3 className='m-0 text-base font-bold'>{row.title}</h3>
          <span className='text-sm text-muted'>{row.detail}</span>
        </div>
        <span className='text-sm font-semibold text-brass'>{row.status}</span>
      </div>
      <Materials
        title={COPY.materials}
        materials={row.line?.materials ?? []}
        incomplete={false}
      />
      {row.pending && (
        <div className='flex justify-end gap-2'>
          <Button size='small' variant='quiet' onClick={row.decline}>
            {COPY.decline}
          </Button>
          <Button size='small' disabled={!row.available} onClick={row.accept}>
            {COPY.accept}
          </Button>
        </div>
      )}
      {row.accepted && (
        <div className='flex justify-end'>
          <Button size='small' onClick={row.complete}>
            {COPY.complete}
          </Button>
        </div>
      )}
    </section>
  ));

  return (
    <Dialog labelledBy='orders-title' onClose={orders.close}>
      <DrawerHead>
        <h2 id='orders-title'>{COPY.heading}</h2>
      </DrawerHead>
      <div className='mb-4 flex gap-2'>
        <Button
          size='small'
          variant='quiet'
          on={orders.tab === "incoming"}
          onClick={orders.incoming}
        >
          {COPY.incoming}
        </Button>
        <Button
          size='small'
          variant='quiet'
          on={orders.tab === "outgoing"}
          onClick={orders.outgoing}
        >
          {COPY.outgoing}
        </Button>
      </div>
      {rows.length === 0 && (
        <p>{orders.tab === "incoming" ? COPY.noneIn : COPY.noneOut}</p>
      )}
      {rows}
      <DrawerFoot>
        <span className='flex-1 text-[13px] text-muted'>
          {orders.failed ? COPY.failure : COPY.demo}
        </span>
        <Button size='small' onClick={orders.close}>
          {COPY.back}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}
