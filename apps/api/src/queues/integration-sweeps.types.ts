import { type IBlizzardApi } from "../clients/blizzard/blizzard-client.types";
import { type IWclApi } from "../clients/wcl/wcl-client.types";

// Optional clients let tests run the same code against fakes.
export interface IIntegrationDeps {
  blizzard?: IBlizzardApi | null;
  wcl?: IWclApi | null;
  now?: () => number;
}
