import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Icon } from "@/components/ui/Icon/index";
import { Row, RowLink } from "@/components/ui/Row/index";

import { Menu } from "./Menu";

function MenuRows() {
  return (
    <>
      <Row variant='menu'>
        <Icon name='edit' />
        <span>
          <b>Change the time</b>
          <small>Everyone signed up is told</small>
        </span>
        <Icon name='chevron' />
      </Row>
      <Row variant='menu' on>
        <Icon name='users' />
        <span>
          <b>Edit the line-up</b>
          <small>18 of 20 placed</small>
        </span>
        <Icon name='chevron' />
      </Row>
      <RowLink variant='menu' to='/raids/onyxias-lair/loot'>
        <Icon name='loot' />
        <span>
          <b>Loot rules</b>
          <small>Regulars first</small>
        </span>
        <Icon name='chevron' />
      </RowLink>
    </>
  );
}

const meta = {
  title: "UI/Menu",
  component: Menu,
  args: { children: <MenuRows /> },
  decorators: [
    (Story) => (
      <div className='max-w-[340px]'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof Menu>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** A menu in the page, one that floats over it, and a floating popup of compact rows. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='in the page' wide>
        <Menu>
          <MenuRows />
        </Menu>
      </Specimen>
      <Specimen label='floating' wide>
        <Menu floating>
          <MenuRows />
        </Menu>
      </Specimen>
      <Specimen label='floating, as nav, compact rows' wide>
        <Menu as='nav' floating aria-label='Your account'>
          <Row variant='menu' compact>
            <Icon name='settings' />
            <span>
              <b>Settings</b>
            </span>
          </Row>
          <Row variant='menu' compact>
            <Icon name='signout' />
            <span>
              <b>Sign out</b>
            </span>
          </Row>
        </Menu>
      </Specimen>
    </Specimens>
  )
};
