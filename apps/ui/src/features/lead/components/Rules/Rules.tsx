// The community's rules: every member reads them here, an admin writes them in place.
import { Suspense, lazy } from "react";

import { RichTextView } from "@/components/core/RichTextView/index";
import { Button } from "@/components/ui/Button/index";
import { Empty } from "@/components/ui/Empty/index";
import { Icon } from "@/components/ui/Icon/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import {
  COPY,
  RULES_MAX_LENGTH
} from "@/features/lead/components/Rules/Rules.constants";
import { useRulesView } from "@/features/lead/components/Rules/Rules.hooks";
import type {
  IRulesEditorActionsProps,
  IRulesViewProps,
  IRulesWriteButtonProps
} from "@/features/lead/components/Rules/Rules.types";

const RichTextEditor = lazy(
  () => import("@/components/core/RichTextEditor/RichTextEditor")
);

// the date of the last change; the page heading above already says "Rules"
const RULES_WHEN = "text-[13px] font-medium text-dim";

function RulesEditorActions({
  isSaveDisabled,
  onCancel,
  onSave
}: IRulesEditorActionsProps) {
  return (
    <>
      <Button variant='quiet' size='small' onClick={onCancel}>
        <Icon name='close' />
        {COPY.cancel}
      </Button>
      <Button size='small' disabled={isSaveDisabled} onClick={onSave}>
        <Icon name='tick' />
        {COPY.save}
      </Button>
    </>
  );
}

function RulesWriteButton({ onStart }: IRulesWriteButtonProps) {
  return (
    <Button onClick={onStart}>
      <Icon name='edit' />
      {COPY.write}
    </Button>
  );
}

function RulesBody({ view }: IRulesViewProps) {
  if (view.isEditing) {
    return (
      <Suspense fallback={null}>
        <RichTextEditor
          initial={view.rules}
          label={COPY.label}
          placeholder={COPY.placeholder}
          maxLength={RULES_MAX_LENGTH}
          size='page'
          onChange={view.onDraftChange}
          actions={
            <RulesEditorActions
              isSaveDisabled={view.isSaveDisabled}
              onCancel={view.onCancel}
              onSave={view.onSave}
            />
          }
        />
      </Suspense>
    );
  }

  if (view.rules !== null) {
    return <RichTextView doc={view.rules} />;
  }

  return (
    <Empty
      icon='record'
      title={COPY.emptyTitle}
      actions={
        view.canWrite ? <RulesWriteButton onStart={view.onStart} /> : undefined
      }
    >
      {view.emptyLine}
    </Empty>
  );
}

export function RulesPageView({ view }: IRulesViewProps) {
  return (
    <>
      <Toolbar>
        {view.changedText !== null && (
          <small className={RULES_WHEN}>{view.changedText}</small>
        )}
        {view.isAdmin && (
          <ToolbarTools>
            {view.showEdit && (
              <Button variant='steel' size='small' onClick={view.onStart}>
                <Icon name='edit' />
                {COPY.edit}
              </Button>
            )}
          </ToolbarTools>
        )}
      </Toolbar>
      <RulesBody view={view} />
    </>
  );
}

export function Rules() {
  const view = useRulesView();

  if (view === undefined) {
    return null;
  }

  return <RulesPageView view={view} />;
}

export default Rules;
