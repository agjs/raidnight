import type {
  IOrganizeActionsProps,
  IOrganizeActionsView
} from "@/features/lead/components/OrganizeActions/OrganizeActions.types";

export function useOrganizeActions({
  actions
}: IOrganizeActionsProps): IOrganizeActionsView {
  return { actions };
}
