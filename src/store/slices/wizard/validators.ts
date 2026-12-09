import type z from 'zod';

import type { SchemaValidationResult, ValidationIssue } from './types';

export const validateSchema = <Output, Input = Output>(
  schema: z.ZodType<Output, Input>,
  item?: Input,
): SchemaValidationResult<Output> => {
  if (item === undefined) return { data: undefined, issues: [] };

  const result = schema.safeParse(item);
  if (result.success) return { data: result.data, issues: [] };

  return {
    issues: result.error.issues.map((i): ValidationIssue => {
      if (
        i.code === 'custom' &&
        (i.params?.type === 'duplicate' || i.params?.type === 'conflict')
      ) {
        return {
          message: i.message,
          kind: i.params.type,
          value: i.params.value,
          path: i.path,
        };
      }

      return {
        message: i.message,
        kind: 'format',
        value: String(item),
        path: i.path,
      };
    }),
  };
};

export const validateList = <T>(
  schema: z.ZodType<T[]>,
  items?: T[],
): SchemaValidationResult<T[]> => {
  if (items === undefined) return { data: undefined, issues: [] };

  const result = schema.safeParse(items);
  if (result.success) return { data: result.data, issues: [] };

  return {
    issues: result.error.issues.map((i): ValidationIssue => {
      if (
        i.code === 'custom' &&
        (i.params?.type === 'duplicate' || i.params?.type === 'conflict')
      ) {
        return {
          message: i.message,
          kind: i.params.type,
          value: i.params.value,
          path: i.path,
        };
      }

      const index = i.path[0];
      return {
        message: i.message,
        kind: 'format',
        ...(typeof index === 'number' ? { value: String(items[index]) } : {}),
        path: i.path,
      };
    }),
  };
};
