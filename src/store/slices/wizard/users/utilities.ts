import { User } from './types';

import { ValidationIssue } from '../types';

export const isEmptyUser = (user: User) => {
  return (
    user.name === '' &&
    user.uid === '' &&
    user.password === '' &&
    user.ssh_key === '' &&
    user.groups.length === 0
  );
};

export const dropIssuePathFirstItem = (issue: ValidationIssue) => {
  if (!issue.path) return issue;
  const [_, ...path] = issue.path;
  return {
    ...issue,
    path,
  };
};
