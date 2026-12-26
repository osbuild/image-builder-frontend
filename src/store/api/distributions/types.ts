import { ImageTypes } from '@/store/api/backend';

export type CustomizationType =
  | 'packages'
  | 'repositories'
  | 'filesystem'
  | 'kernel'
  | 'timezone'
  | 'locale'
  | 'firewall'
  | 'services'
  | 'hostname'
  | 'firstboot'
  | 'openscap'
  | 'registration'
  | 'users'
  | 'fips'
  | 'aap'
  | 'installer';

export type CustomizationRestrictions = Partial<
  Record<ImageTypes, CustomizationType[]>
>;

export type Restrictions = Record<CustomizationType, RestrictionStrategy>;

export type RestrictionStrategy = {
  shouldHide: boolean;
};
