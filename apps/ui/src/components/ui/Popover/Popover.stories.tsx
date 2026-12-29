import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Icon } from "@/components/ui/Icon/index";
import { Menu } from "@/components/ui/Menu/index";
import { Row } from "@/components/ui/Row/index";

import { Popover } from "./Popover";

const meta = { title: "UI/Popover", component: Popover } satisfies Meta<
  typeof Popover
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const BesideItsAnchor: Story = {
  render: () => (
    <Specimens>
      <Specimen label='opens under its anchor, and stays inside the window'>
        <div className='relative inline-block'>
          <b>Sprig</b>
          <Popover>
            <Menu floating>
              <Row variant='menu'>
                <Icon name='users' />
                <span>
                  <b>Swap places with…</b>
                  <small>Then pick the other player</small>
                </span>
              </Row>
            </Menu>
          </Popover>
        </div>
      </Specimen>
    </Specimens>
  )
};
