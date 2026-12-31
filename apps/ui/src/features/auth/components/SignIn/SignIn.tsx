/* The sign-in step: the development users to pick from when dev sign-in is on, otherwise Discord. */
import { AUTH_COPY } from "@/lib/auth/Auth.constants";

import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Menu } from "@/components/ui/Menu/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import {
  SIGN_IN_COPY,
  SIGN_IN_ICONS
} from "@/features/auth/components/SignIn/SignIn.constants";
import { useSignInPage } from "@/features/auth/components/SignIn/SignIn.hooks";
import type { IDevUserSignInView } from "@/features/auth/components/SignIn/SignIn.types";

function DevUserSignIn({ view }: { view: IDevUserSignInView }) {
  const userRows = view.users.map((user) => (
    <Row
      key={user.id}
      variant='menu'
      disabled={view.isPicking}
      onClick={user.onPick}
    >
      <Icon name={SIGN_IN_ICONS.player} />
      <RowText>
        <RowName>{user.name}</RowName>
        <RowMeta>{user.role}</RowMeta>
      </RowText>
      <Icon name={SIGN_IN_ICONS.next} />
    </Row>
  ));

  return (
    <div className='mx-auto mt-[4vh] mb-0 max-w-[480px] text-center [&_.title]:mb-3.5 [&_.title]:border-0 [&_.title]:p-0 [&_.title_h1]:text-[32px]'>
      <div className='mb-3.5 flex flex-col justify-center gap-2 [&_h1]:m-0 [&_h1]:text-[32px] [&_h1]:leading-[1.05] [&_h1]:tracking-[-.045em] [&_h1]:[overflow-wrap:anywhere]'>
        <h1>{SIGN_IN_COPY.title}</h1>
      </div>
      {view.hasDiscord && (
        <>
          <Cluster justify='center'>
            <LinkButton href={view.discordUrl}>
              <Icon name={SIGN_IN_ICONS.discord} />
              {SIGN_IN_COPY.signInWithDiscord}
            </LinkButton>
          </Cluster>
          <p className='mt-3 text-[13.5px] text-dim'>
            {SIGN_IN_COPY.verifyFirst}
          </p>
          {view.joinsServer && (
            <p className='mt-1 text-[13.5px] text-dim'>
              {AUTH_COPY.joinsServer}
            </p>
          )}
          <p className='mt-[22px] text-dim'>{SIGN_IN_COPY.orPickUser}</p>
        </>
      )}
      {!view.hasDiscord && <p className='text-dim'>{SIGN_IN_COPY.pickUser}</p>}
      <div className='mt-5 mb-4 text-left'>
        <Menu as='nav'>{userRows}</Menu>
      </div>
      <LinkButton to='/' variant='steel'>
        <Icon name={SIGN_IN_ICONS.cancel} />
        {SIGN_IN_COPY.cancel}
      </LinkButton>
    </div>
  );
}

function SignIn() {
  const view = useSignInPage();

  if (view === null) {
    return null;
  }

  return <DevUserSignIn view={view} />;
}

export default SignIn;
