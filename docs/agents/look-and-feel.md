# Look and feel

The rules every screen follows: colours, type, art and layout.

- Warm charcoal page, ivory buttons, brass details, one sans-serif (Manrope).
- One painted illustration as the heading of each main page (`PageHero`). It sits on the right, fades
  into the page on every side, and the heading sits over its dark left side. Never a boxed picture.
  Build it with the tool in [tools](../maintainers/tools.md).
- No other images in the interface.
- Styling is Tailwind 4 classes. Controls come from `apps/ui/src/components/ui`: pick a variant or a size, never pass
  a primitive a `className` or `style`, and never write a raw `button`, `input` or `select` outside that folder. A new
  look is a new variant, added there.
- Few boxes. Navigation and view switches are underlined text with icons. Only real actions look like buttons.
- Never three content columns. A narrow list of bosses or filters down the left side is fine on wide screens.
- Must work on a phone.
- The live app is the reference for every screen. The product is described in [docs/product/design.md](../product/design.md).
- Check any screen change in a real browser before calling it done.
- Where the actions of an area sit, see [the actions toolbar](toolbar.md).
