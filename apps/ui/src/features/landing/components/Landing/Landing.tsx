// The signed-out landing page: what the planner is for, and how to start.
import { Link } from "react-router-dom";

import { ADDON_URL } from "@/lib/addon/Addon.constants";
import { AUTH_COPY } from "@/lib/auth/Auth.constants";

import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { LANDING_COPY } from "@/features/landing/components/Landing/Landing.constants";
import { useLandingPage } from "@/features/landing/components/Landing/Landing.hooks";
import type {
  ICreedItemView,
  ILandingStepView,
  ILandingView
} from "@/features/landing/components/Landing/Landing.types";

/*
 * The sign-in plaque: live text over a painted picture, clipped to the plaque's own shape, with a soft glow round it.
 * The raven at its left end fades in when the plaque is hovered or focused.
 */
const PLAQUE =
  "group @container relative -ml-2.5 max-[900px]:ml-0 inline-flex aspect-[1416/360] w-[372px] max-w-full items-center justify-center p-0 text-[18px] font-extrabold tracking-[-.01em] text-[#2a2114] no-underline [transition:transform_.12s,filter_.12s] before:absolute before:inset-0 before:bg-[url(/cta-plaque.jpg)] before:bg-[length:100%_100%] before:bg-center before:bg-no-repeat before:[clip-path:inset(11.5%_2.4%_11.5%_2.5%_round_999px)] before:[transition:filter_.15s] before:content-[''] after:pointer-events-none after:absolute after:inset-[11.5%_2.4%_11.5%_2.5%] after:rounded-[999px] after:shadow-[0_0_22px_rgba(224,168,74,.22)] after:[transition:box-shadow_.15s] after:content-[''] hover:before:[filter:brightness(1.06)] hover:after:shadow-[0_0_30px_rgba(224,168,74,.42)] focus-visible:rounded-[999px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass active:[transform:translateY(1px)]";
const PLAQUE_RAVEN =
  "absolute top-[16.7%] left-[2.97%] z-[1] h-[66.6%] w-[16.95%] [transform:scale(.97)] rounded-full bg-[url(/cta-raven-hover.jpg)] bg-cover bg-center opacity-0 [transition:opacity_.16s,transform_.16s] group-hover:[transform:scale(1)] group-hover:opacity-100 group-focus-visible:[transform:scale(1)] group-focus-visible:opacity-100";
const PLAQUE_TEXT =
  "absolute top-1/2 right-[3%] left-[21.4%] [transform:translateY(-50%)] text-center text-[5.65cqw] leading-none tracking-[-.015em] whitespace-nowrap";

// the second picture: long soft fades on all four sides, so no edge or corner reads as a box
const CREED_ART =
  "aspect-[4/3] w-full [transform:scale(1.22)] max-[900px]:[transform:none] object-cover mix-blend-lighten [mask-image:linear-gradient(to_right,transparent_4%,#000_30%,#000_70%,transparent_96%),linear-gradient(to_bottom,transparent_4%,#000_30%,#000_70%,transparent_96%)] [mask-composite:intersect] [-webkit-mask-composite:source-in] max-[900px]:-order-1";

function SignInPlaque({ view }: { view: ILandingView }) {
  if (view.directSignIn) {
    return (
      <a className={PLAQUE} href={view.discordUrl}>
        <i className={PLAQUE_RAVEN} aria-hidden='true' />
        <span className={PLAQUE_TEXT}>{LANDING_COPY.signInWithDiscord}</span>
      </a>
    );
  }

  return (
    <Link className={PLAQUE} to={view.signInPath}>
      <i className={PLAQUE_RAVEN} aria-hidden='true' />
      <span className={PLAQUE_TEXT}>{LANDING_COPY.signInWithDiscord}</span>
    </Link>
  );
}

function StepCard({ step }: { step: ILandingStepView }) {
  return (
    <div className='leading-[1.5] text-muted max-[900px]:text-center'>
      <img
        className='mt-0 mb-1.5 -ml-[18px] block aspect-[512/600] w-[168px] object-cover mix-blend-lighten max-[900px]:mx-auto max-[900px]:w-[148px]'
        src={step.art}
        alt=''
      />
      <div className='mb-2 text-[11px] leading-none font-extrabold tracking-[.14em] text-brass uppercase'>
        {step.label}
      </div>
      <h3 className='mt-0 mb-1 text-[19px] tracking-[-.02em]'>{step.title}</h3>
      <p className='mx-auto mt-1 mb-0 max-w-[320px] text-muted min-[901px]:max-w-none'>
        {step.text}
      </p>
    </div>
  );
}

function CreedItem({ item }: { item: ICreedItemView }) {
  return (
    <li className='flex gap-3.5'>
      <span className='mt-[3px] flex flex-none'>
        <Icon name={item.icon} size={20} tone='brass' />
      </span>
      <div>
        <b className='text-[16.5px] text-fg'>{item.title}</b>
        <p className='mx-0 mt-1 mb-0 text-[15px] leading-[1.5] text-muted'>
          {item.text}
        </p>
      </div>
    </li>
  );
}

function Landing() {
  const view = useLandingPage();
  const stepCards = view.steps.map((step) => (
    <StepCard key={step.key} step={step} />
  ));
  const creedItems = view.creed.map((item) => (
    <CreedItem key={item.key} item={item} />
  ));

  return (
    <>
      <section className='grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-7 pt-[5vh] pb-14 max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:gap-4 max-[900px]:pt-2 max-[900px]:pb-10'>
        <div className='max-[900px]:text-center'>
          <div className='mb-3.5 text-[11px] font-extrabold tracking-[.18em] text-brass uppercase'>
            {LANDING_COPY.eyebrow}
          </div>
          <h1 className='mt-0 mb-[22px] text-[50px] leading-[1.02] tracking-[-.05em] max-[900px]:text-[38px]'>
            {LANDING_COPY.headlineFirst}
            <br />
            <span className='whitespace-nowrap text-brass max-[1100px]:whitespace-normal'>
              {LANDING_COPY.headlineSecond}
            </span>
          </h1>
          <p className='mt-0 mb-7 max-w-[560px] text-[17px] leading-[1.6] text-muted max-[900px]:mx-auto max-[900px]:mb-6 max-[900px]:text-[16px]'>
            {LANDING_COPY.lead}
          </p>
          <div className='flex flex-col items-start gap-1 max-[900px]:items-center'>
            <SignInPlaque view={view} />
            <p className='my-0 text-[13.5px] text-dim'>
              {LANDING_COPY.noAccount}
            </p>
            <p className='my-0 text-[13.5px] text-dim'>
              {LANDING_COPY.verifyFirst}
            </p>
            {view.joinsServer && (
              <p className='my-0 text-[13.5px] text-dim'>
                {AUTH_COPY.joinsServer}
              </p>
            )}
          </div>
        </div>
        <img
          className='aspect-[4/3] w-full [mask-image:radial-gradient(ellipse_72%_72%_at_50%_50%,#000_58%,transparent_100%)] object-cover mix-blend-lighten max-[900px]:-order-1'
          src='/landing-raiders.jpg'
          alt=''
        />
      </section>
      <section className='mt-2 grid grid-cols-3 items-start gap-4 max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:gap-9'>
        {stepCards}
      </section>
      <section className='my-[72px] grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-6 border-t border-hairline pt-14 max-[900px]:mt-12 max-[900px]:mb-8 max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:gap-3 max-[900px]:pt-8'>
        <img className={CREED_ART} src='/landing-lan.jpg' alt='' />
        <div>
          <div className='mb-3.5 text-[11px] font-extrabold tracking-[.18em] text-brass uppercase max-[900px]:text-center'>
            {LANDING_COPY.creedEyebrow}
          </div>
          <h2 className='mt-0 mb-[26px] text-[44px] leading-[1.05] tracking-[-.04em] max-[900px]:text-center max-[900px]:text-[32px]'>
            {LANDING_COPY.creedHeadlineFirst}
            <br />
            <span className='text-brass'>
              {LANDING_COPY.creedHeadlineSecond}
            </span>
          </h2>
          <ul className='m-0 grid max-w-[520px] list-none gap-5 p-0 max-[900px]:mx-auto'>
            {creedItems}
          </ul>
          <p className='mx-0 mt-7 mb-0 flex flex-wrap gap-x-7 gap-y-2 text-[15.5px] max-[900px]:justify-center'>
            <LinkButton variant='link' to={LANDING_COPY.howPath}>
              {LANDING_COPY.howLink}
              <Icon name='open' size={14} />
            </LinkButton>
            <LinkButton
              variant='link'
              href={ADDON_URL}
              target='_blank'
              rel='noreferrer'
            >
              {LANDING_COPY.addonLink}
              <Icon name='open' size={14} />
            </LinkButton>
          </p>
        </div>
      </section>
    </>
  );
}

export default Landing;
