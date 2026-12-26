import type {
  ILineUpScopeProps,
  ILineUpScopeView
} from "@/features/raid/components/LineUpScope/LineUpScope.types";

export function useLineUpScope({ later }: ILineUpScopeProps): ILineUpScopeView {
  return { thisOn: !later, laterOn: later };
}
