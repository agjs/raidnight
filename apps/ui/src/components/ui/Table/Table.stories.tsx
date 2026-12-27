import type { Meta, StoryObj } from "@storybook/react-vite";

import { SAMPLE_PLAYERS, SAMPLE_RAIDS } from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Icon } from "@/components/ui/Icon/index";
import { Who, WhoName } from "@/components/ui/Who/index";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableNote,
  TableRow
} from "./Table";

function RaidRows() {
  return SAMPLE_RAIDS.map((raid) => (
    <TableRow key={raid.name}>
      <TableCell>
        {raid.name}
        <TableNote>{raid.size} players</TableNote>
      </TableCell>
      <TableCell wide>{raid.when}</TableCell>
      <TableCell num>
        {raid.signed} / {raid.size}
      </TableCell>
    </TableRow>
  ));
}

function PlainTable() {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Raid</TableHeaderCell>
          <TableHeaderCell wide>When</TableHeaderCell>
          <TableHeaderCell num>Signed up</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <RaidRows />
      </TableBody>
    </Table>
  );
}

function PlayerRows() {
  return SAMPLE_PLAYERS.map((player, index) => (
    <TableRow key={player.name} link tabIndex={0}>
      <TableCell>
        <Who inTable picture={<ClassIcon cls={player.cls} size={28} />}>
          <WhoName>{player.name}</WhoName>
        </Who>
      </TableCell>
      <TableCell wide>
        {player.spec} {player.cls}
      </TableCell>
      <TableCell num>{96 - index * 7}%</TableCell>
      <TableCell go>
        <Icon name='chevron' />
      </TableCell>
    </TableRow>
  ));
}

const meta = {
  title: "UI/Table",
  component: Table,
  args: {
    children: (
      <>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Raid</TableHeaderCell>
            <TableHeaderCell wide>When</TableHeaderCell>
            <TableHeaderCell num>Signed up</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <RaidRows />
        </TableBody>
      </>
    )
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["plain", "roster"] },
    size: { control: "inline-radio", options: ["md", "lead"] }
  }
} satisfies Meta<typeof Table>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/**
 * `plain` with a note, a number column and a `wide` column (a phone drops it); `roster`, whose rows open, with the
 * `go` arrow; and the `lead` size of a table that is nearly empty.
 */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='plain' wide>
        <PlainTable />
      </Specimen>
      <Specimen label='roster: rows that open (hover one)' wide>
        <Table variant='roster'>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Player</TableHeaderCell>
              <TableHeaderCell wide>Plays</TableHeaderCell>
              <TableHeaderCell num>Attendance</TableHeaderCell>
              <TableHeaderCell go aria-label='Open' />
            </TableRow>
          </TableHead>
          <TableBody>
            <PlayerRows />
          </TableBody>
        </Table>
      </Specimen>
      <Specimen label='size lead' wide>
        <Table size='lead'>
          <TableBody>
            <TableRow>
              <TableCell>Raids held</TableCell>
              <TableCell num>0</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Players who came</TableCell>
              <TableCell num>0</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Specimen>
    </Specimens>
  )
};
