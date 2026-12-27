import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Icon } from "@/components/ui/Icon/index";

import { Search, SearchInput } from "./Search";

const meta = {
  title: "UI/Search",
  component: Search,
  args: {
    children: (
      <>
        <Icon name='search' />
        <SearchInput type='search' placeholder='Find a player' />
      </>
    )
  }
} satisfies Meta<typeof Search>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** The full box and the `compact` one for a toolbar, empty and with words typed. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked narrow>
      <Specimen label='full' wide>
        <div className='flex'>
          <Search>
            <Icon name='search' />
            <SearchInput type='search' placeholder='Find a community' />
          </Search>
        </div>
      </Specimen>
      <Specimen label='full, with words' wide>
        <div className='flex'>
          <Search>
            <Icon name='search' />
            <SearchInput type='search' defaultValue='The Late Shift' />
          </Search>
        </div>
      </Specimen>
      <Specimen label='compact' wide>
        <div className='flex'>
          <Search compact>
            <Icon name='search' />
            <SearchInput compact type='search' placeholder='Find a player' />
          </Search>
        </div>
      </Specimen>
      <Specimen label='compact, with words' wide>
        <div className='flex'>
          <Search compact>
            <Icon name='search' />
            <SearchInput compact type='search' defaultValue='Mendra' />
          </Search>
        </div>
      </Specimen>
    </Specimens>
  )
};
