import {
  errorMessage,
  imageBuilderApi,
} from './hosted/enhancedImageBuilderApi';
import * as serviceQueries from './hosted/imageBuilderApi';
import * as composerQueries from './onprem/composerApi';
import { composerApi } from './onprem/enhancedComposerApi';

// NOTE: We cast to the composer query type because casting to the
// service query type breaks selectFromResult inference due to
// different API slice generics. The response shape is identical
// (composer imports GetArchitecturesApiResponse from hosted).
export const useGetArchitecturesQuery = (
  process.env.IS_ON_PREMISE
    ? composerQueries.useGetArchitecturesQuery
    : serviceQueries.useGetArchitecturesQuery
) as typeof composerQueries.useGetArchitecturesQuery;

// NOTE: same logic as above
export const useGetDistributionsQuery = (
  process.env.IS_ON_PREMISE
    ? composerQueries.useGetDistributionsQuery
    : serviceQueries.useGetDistributionsQuery
) as typeof composerQueries.useGetDistributionsQuery;

export const useGetBlueprintQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useGetBlueprintQuery
  : serviceQueries.useGetBlueprintQuery;

export const useGetBlueprintsQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useGetBlueprintsQuery
  : serviceQueries.useGetBlueprintsQuery;

export const useLazyGetBlueprintQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useLazyGetBlueprintQuery
  : serviceQueries.useLazyGetBlueprintQuery;

export const useLazyGetBlueprintsQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useLazyGetBlueprintsQuery
  : serviceQueries.useLazyGetBlueprintsQuery;

export const useCreateBlueprintMutation = process.env.IS_ON_PREMISE
  ? composerQueries.useCreateBlueprintMutation
  : serviceQueries.useCreateBlueprintMutation;

export const useUpdateBlueprintMutation = process.env.IS_ON_PREMISE
  ? composerQueries.useUpdateBlueprintMutation
  : serviceQueries.useUpdateBlueprintMutation;

export const useDeleteBlueprintMutation = process.env.IS_ON_PREMISE
  ? composerQueries.useDeleteBlueprintMutation
  : serviceQueries.useDeleteBlueprintMutation;

export const useGetOscapProfilesQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useGetOscapProfilesQuery
  : serviceQueries.useGetOscapProfilesQuery;

export const useGetOscapCustomizationsQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useGetOscapCustomizationsQuery
  : serviceQueries.useGetOscapCustomizationsQuery;

export const useLazyGetOscapCustomizationsQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useLazyGetOscapCustomizationsQuery
  : serviceQueries.useLazyGetOscapCustomizationsQuery;

export const useGetComplianceCustomizationsQuery =
  serviceQueries.useGetOscapCustomizationsForPolicyQuery;

export const useLazyGetComplianceCustomizationsQuery =
  serviceQueries.useLazyGetOscapCustomizationsForPolicyQuery;

export const useComposeBlueprintMutation = process.env.IS_ON_PREMISE
  ? composerQueries.useComposeBlueprintMutation
  : serviceQueries.useComposeBlueprintMutation;

export const useGetComposesQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useGetComposesQuery
  : serviceQueries.useGetComposesQuery;

export const useGetBlueprintComposesQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useGetBlueprintComposesQuery
  : serviceQueries.useGetBlueprintComposesQuery;

export const useGetComposeStatusQuery = process.env.IS_ON_PREMISE
  ? composerQueries.useGetComposeStatusQuery
  : serviceQueries.useGetComposeStatusQuery;

export const useBackendPrefetch = process.env.IS_ON_PREMISE
  ? composerApi.usePrefetch
  : imageBuilderApi.usePrefetch;

export const backendApi = process.env.IS_ON_PREMISE
  ? composerApi
  : imageBuilderApi;

// These aren't used by on-prem so they aren't covered by the conditional
// exports above. Let's re-export them so we can consolidate our imports
// in other parts of the project.
export {
  useComposeImageMutation,
  useExportBlueprintQuery,
  useFixupBlueprintMutation,
  useGetPackagesQuery,
  useLazyExportBlueprintQuery,
  useLazyGetPackagesQuery,
  useRecommendPackageMutation,
} from './hosted';
export {
  getHostArch,
  getHostDistro,
  useExportBlueprintCockpitQuery,
  useLazyGetImageExistsQuery,
  useGetUploadConfigQuery,
  useLazyExportBlueprintCockpitQuery,
  usePullImageMutation,
  useRegistryLoginMutation,
  useRegistryLogoutMutation,
  useUpdateUploadConfigMutation,
} from './onprem';

// On-prem only — no hosted equivalent. Needs a conditional export because
// useImagePullVerification calls it unconditionally (hooks can't be conditional)
// and the hosted store doesn't include composerApi middleware.
export const useGetImageExistsQuery = (
  process.env.IS_ON_PREMISE
    ? composerQueries.useGetImageExistsQuery
    : () => ({
        data: undefined,
        isLoading: false,
        isError: false,
        isFetching: false,
      })
) as typeof composerQueries.useGetImageExistsQuery;

// Same conditional export, for the same caller.
export const useGetRegistryAuthStatusQuery = (
  process.env.IS_ON_PREMISE
    ? composerQueries.useGetRegistryAuthStatusQuery
    : () => ({
        data: undefined,
        isLoading: false,
        isError: false,
        isFetching: false,
      })
) as typeof composerQueries.useGetRegistryAuthStatusQuery;

export { composerApi, errorMessage, imageBuilderApi };

// Re-export all types from hosted API (primary/canonical types)
export type * from './hosted';
// Selectively re-export on-prem types that don't conflict with hosted
// The on-prem types module already prefixes conflicting types (e.g., ComposerBlueprint)
export type {
  // Custom on-prem API argument types
  ComposerCreateBlueprintApiArg,
  ComposerCreateBlueprintRequest,
  ComposerUpdateBlueprintApiArg,
  // Prefixed types to avoid conflicts with hosted
  ComposerBlueprint,
  ComposerComposeRequest,
  ComposerCustomizations,
  ComposerImageTypes,
  // On-prem specific types
  ComposerAwsUploadRequestOptions,
  ComposerComposesResponseItem,
  ComposerImageRequest,
  ComposerUploadTypes,
  // Worker config types (on-prem only)
  AWSUploadConfig,
  CloudProviderConfigState,
  UpdateUploadConfigApiArg,
  UploadConfigFile,
  UploadConfigRequest,
  UploadConfigResponse,
  // Registry auth types (on-prem only)
  RegistryAuthStatus,
  // Non-conflicting generated types
  Bootc,
  LocalUploadStatus,
} from './onprem';

export { useSecuritySummary } from './hooks';

export {
  categorizeEnvironments,
  useGetArchitectureEnvironmentsQuery,
  useGetDistributionEnvironmentsQuery,
  type ArchitectureEnvironmentsResult,
  type CategorizedEnvironments,
  type DistributionEnvironmentsResult,
} from './derived';
