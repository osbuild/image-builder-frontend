import { ValidationIssue } from '../types';

export const dropIssuePathFirstItem = (issue: ValidationIssue) => {
  if (!issue.path) return issue;
  const [_, ...path] = issue.path;
  return {
    ...issue,
    path,
  };
};
