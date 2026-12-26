/**
 * A search box (the old `.lsearch`): `Search` is the label round an icon and a `SearchInput`.
 * Pass the same `compact` to both. The parent places the box.
 */
import { searchInputVariants, searchVariants } from "./Search.constants";
import type { ISearchInputProps, ISearchProps } from "./Search.types";

export function Search({ compact, ...rest }: ISearchProps) {
  return <label className={searchVariants({ compact })} {...rest} />;
}

export function SearchInput({ compact, ...rest }: ISearchInputProps) {
  return <input className={searchInputVariants({ compact })} {...rest} />;
}

export default Search;
