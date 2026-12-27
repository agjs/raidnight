import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { SectionCount, SectionTitle } from "@/components/ui/SectionTitle/index";
import { Sub } from "@/components/ui/Sub/index";

import { Cluster, Toolbar, ToolbarTools } from "./Toolbar";

function Tools() {
  return (
    <ToolbarTools>
      <Button variant='quiet' size='small'>
        <Icon name='copy' />
        Copy invite
      </Button>
      <Button size='small'>
        <Icon name='add' />
        Start a raid
      </Button>
    </ToolbarTools>
  );
}

const meta = {
  title: "UI/Toolbar",
  component: Toolbar,
  args: {
    children: (
      <>
        <SectionTitle flush>
          Raids <SectionCount>3</SectionCount>
        </SectionTitle>
        <Tools />
      </>
    )
  },
  argTypes: {
    align: { control: "inline-radio", options: ["center", "end"] },
    gap: { control: "inline-radio", options: ["none", "md", "lg"] }
  }
} satisfies Meta<typeof Toolbar>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Each `align` and `gap`, the `sticky` toolbar, and `Cluster`, the plain row of buttons. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='align center, gap md' wide>
        <Toolbar>
          <SectionTitle flush>Raids</SectionTitle>
          <Tools />
        </Toolbar>
        <Sub place='flow'>The content after gap md.</Sub>
      </Specimen>
      <Specimen label='align end, gap lg' wide>
        <Toolbar align='end' gap='lg'>
          <div>
            <SectionTitle flush>The Late Shift</SectionTitle>
            <Sub place='under'>A heading of two lines: the tools sit low.</Sub>
          </div>
          <Tools />
        </Toolbar>
        <Sub place='flow'>The content after gap lg.</Sub>
      </Specimen>
      <Specimen label='gap none' wide>
        <Toolbar gap='none'>
          <SectionTitle flush>Players</SectionTitle>
          <Tools />
        </Toolbar>
        <Sub place='flow'>The content right after.</Sub>
      </Specimen>
      <Specimen label='sticky: it stays at the top of a page that scrolls' wide>
        <Toolbar sticky>
          <SectionTitle flush>Line-up</SectionTitle>
          <Tools />
        </Toolbar>
      </Specimen>
      <Specimen label='cluster: start, gap md' wide>
        <Cluster>
          <Button>Save</Button>
          <Button variant='steel'>Cancel</Button>
          <Button variant='danger'>Remove the raid</Button>
        </Cluster>
      </Specimen>
      <Specimen label='cluster: center, gap sm' wide>
        <Cluster justify='center' gap='sm'>
          <Button variant='steel' size='small'>
            Wed
          </Button>
          <Button variant='steel' size='small'>
            Thu
          </Button>
          <Button variant='steel' size='small'>
            Sun
          </Button>
        </Cluster>
      </Specimen>
    </Specimens>
  )
};
