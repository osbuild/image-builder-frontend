import {
  groupGidInputSchema,
  groupInputSchema,
  groupListSchema,
  groupListWarningsSchema,
  passwordSchema,
  uidWarningSchema,
  userGroupListSchema,
  userListSchema,
  userNameSchema,
  userSchema,
  usersSliceSchema,
  usersSliceWarningSchema,
  userUidSchema,
} from './schemas';
import type { Group, GroupInput, User, UsersSlice } from './types';
import { dropIssuePathFirstItem } from './utilities';

import type { ValidationIssue, ValidationResult } from '../types';
import { validateList, validateSchema } from '../validators';

export const validateUsername = (
  name: string,
  sliceErrors: ValidationIssue[] = [],
) => {
  const result = validateSchema(userNameSchema, name);

  return {
    data: result.data,
    errors: [
      ...result.issues,
      ...sliceErrors.filter((e) => e.path?.[0] === 'name'),
    ],
  };
};

export const validateUserUid = (
  uid?: string | undefined,
  sliceErrors: ValidationIssue[] = [],
) => {
  const result = validateSchema(userUidSchema, uid);
  const { issues: warnings } = validateSchema(uidWarningSchema, uid);

  return {
    data: result.data,
    warnings,
    errors: [
      ...result.issues,
      ...sliceErrors.filter((e) => e.path?.[0] === 'uid'),
    ],
  };
};

export const validatePassword = (password?: string | undefined) => {
  const result = validateSchema(passwordSchema, password);

  return {
    data: result.data,
    errors: result.issues,
  };
};

export const validateSshKey = (sshkey: string | undefined) => {
  const result = validateSchema(userSchema.shape.ssh_key, sshkey);

  return {
    data: result.data,
    errors: result.issues,
  };
};

export const validateUserGroups = (
  groups: string[],
  sliceErrors: ValidationIssue[] = [],
  sliceWarnings: ValidationIssue[] = [],
) => {
  const result = validateSchema(userGroupListSchema, groups);

  return {
    data: result.data,
    warnings: sliceWarnings.filter((e) => e.path?.[0] === 'groups'),
    errors: [
      ...result.issues,
      ...sliceErrors.filter((e) => e.path?.[0] === 'groups'),
    ],
  };
};

export const validateGroupGidInput = (
  gid?: string,
): ValidationResult<number> => {
  const result = validateSchema(groupGidInputSchema, gid);

  return {
    data: result.data,
    errors: result.issues,
  };
};

export const validateGroupInput = (
  group: GroupInput,
): ValidationResult<Group> => {
  const result = validateSchema(groupInputSchema, group);

  return {
    data: result.data,
    errors: result.issues,
  };
};

export const validateGroupList = (
  groups: Group[],
): ValidationResult<Group[]> => {
  const { data, issues: errors } = validateList(groupListSchema, groups);
  const { issues: warnings } = validateList(groupListWarningsSchema, groups);

  return {
    data,
    errors,
    warnings,
  };
};

export const validateUserInput = (user: User): ValidationResult<User> => {
  const result = validateSchema(userSchema, user);

  return {
    data: result.data,
    errors: result.issues,
  };
};

export const validateUserList = (
  users: User[],
  groups: Group[],
): ValidationResult<User[]> => {
  const { data, issues: errors } = validateList(userListSchema, users);
  const { issues: warnings } = validateSchema(usersSliceWarningSchema, {
    users,
    groups,
  });

  return {
    data,
    errors,
    warnings: warnings
      .filter((e) => e.path?.[0] === 'users')
      .map(dropIssuePathFirstItem),
  };
};

export const validateUsersSlice = (
  slice: UsersSlice,
  shouldHide: boolean = false,
): ValidationResult<UsersSlice> => {
  if (shouldHide) {
    return {
      errors: [],
    };
  }

  const { data, issues } = validateSchema(usersSliceSchema, slice);

  return {
    data,
    errors: issues,
  };
};
