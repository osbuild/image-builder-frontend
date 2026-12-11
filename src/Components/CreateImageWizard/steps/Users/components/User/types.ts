import { User, ValidationIssue } from '@/store/slices';

export type UserProps = {
  index: number;
  user: User;
  issues: {
    errors: ValidationIssue[];
    warnings: ValidationIssue[];
  };
};
